import { json, readJson } from "@/lib/ai/guard";
import { MAX_CHOSEN_SLOTS, isSlot } from "@/lib/fitness/config";
import { addDays, dayOfDate, israelNow } from "@/lib/fitness/schedule";
import { isDate, requireUser, text } from "@/lib/server/fitness-api";
import * as db from "@/lib/server/fitness";
import { sql } from "@/lib/db";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: Request, { params }: Ctx) {
  const u = await requireUser(req, false);
  if (u instanceof Response) return u;
  const { id } = await params;
  const d = await db.groupDetail(u.id, id);
  if (!d) return json(404, { error: "not_found" });
  return json(200, d);
}

const slots = (v: unknown, max: number) => (Array.isArray(v) ? [...new Set(v.filter(isSlot))].slice(0, max) : []);

export async function POST(req: Request, { params }: Ctx) {
  const u = await requireUser(req, true);
  if (u instanceof Response) return u;
  const { id } = await params;
  const b = await readJson(req, 4_000);
  if (!b || typeof b.action !== "string") return json(400, { error: "invalid" });

  if (b.action === "join") {
    const p = await db.getProfile(u.id);
    if (!p) return json(403, { error: "not_registered", message: "קודם צריך להשלים הרשמה." });
    const r = await db.joinGroup(u.id, id, p);
    const msg: Record<string, [number, string]> = {
      not_found: [404, "הקבוצה לא נמצאה."], age: [403, "הגיל שלך מחוץ לטווח הגילאים של הקבוצה."],
      consent: [403, "נדרש אישור הורה או אפוטרופוס."], removed: [403, "לא ניתן להצטרף לקבוצה הזו."], already: [200, ""],
    };
    if (r !== "ok" && r !== "already") return json(msg[r][0], { error: r, message: msg[r][1] });
    return json(200, { ok: true });
  }

  const role = await db.memberRole(u.id, id);
  if (!role) return json(403, { error: "not_member" });
  const organizer = role === "organizer";
  const today = israelNow().date;

  switch (b.action) {
    case "leave":
      await db.leaveGroup(u.id, id);
      return json(200, { ok: true });
    case "availability": {
      const s = slots(b.slots, 70);
      if (!s.length) return json(400, { error: "invalid", message: "יש לסמן לפחות זמן אחד." });
      await db.setAvailability(u.id, id, s);
      return json(200, { ok: true });
    }
    case "vote":
      await db.setVotes(u.id, id, slots(b.slots, 6));
      return json(200, { ok: true });
    case "lock": {
      if (!organizer) return json(403, { error: "forbidden", message: "רק מארגן/ת הקבוצה יכול/ה לקבוע זמן." });
      const s = slots(b.slots, MAX_CHOSEN_SLOTS);
      if (!s.length) return json(400, { error: "invalid", message: "יש לבחור זמן אחד לפחות." });
      await db.lockSlots(id, s);
      return json(200, { ok: true });
    }
    case "rsvp":
    case "checkin": {
      if (!isDate(b.date)) return json(400, { error: "invalid" });
      const g = (await sql`select chosen_slots from fitness_groups where id = ${id}`)[0] as { chosen_slots: string[] } | undefined;
      const chosen = (g?.chosen_slots ?? []).map((x) => +x.split("-")[0]);
      if (!chosen.includes(dayOfDate(b.date))) return json(400, { error: "not_a_session", message: "אין אימון בתאריך הזה." });
      if (b.action === "rsvp") {
        if (b.date < today || b.date > addDays(today, 8) || (b.rsvp !== "yes" && b.rsvp !== "no")) return json(400, { error: "invalid" });
        await db.setRsvp(u.id, id, b.date, b.rsvp);
      } else {
        if (b.date > today || b.date < addDays(today, -7)) return json(400, { error: "invalid", message: "אפשר לסמן הגעה ביום האימון ובשבוע שאחריו." });
        await db.checkIn(u.id, id, b.date);
      }
      return json(200, { ok: true });
    }
    case "announce": {
      if (!organizer) return json(403, { error: "forbidden", message: "רק מארגן/ת הקבוצה יכול/ה לפרסם הודעה." });
      const body = text(b.body, 2, 500);
      if (!body) return json(400, { error: "invalid", message: "ההודעה צריכה להכיל 2–500 תווים." });
      await db.addAnnouncement(u.id, id, body);
      return json(200, { ok: true });
    }
    case "report": {
      const reason = text(b.reason, 5, 500);
      if (!reason) return json(400, { error: "invalid", message: "יש לתאר את הסיבה (5–500 תווים)." });
      const target = typeof b.target === "string" && b.target.length < 80 ? b.target : null;
      await db.addReport(u.id, id, target, reason);
      return json(200, { ok: true });
    }
    case "block": {
      if (typeof b.target !== "string" || b.target === u.id || b.target.length > 80) return json(400, { error: "invalid" });
      await db.blockUser(u.id, b.target);
      return json(200, { ok: true });
    }
    case "remove": {
      if (!organizer) return json(403, { error: "forbidden", message: "רק מארגן/ת הקבוצה יכול/ה להסיר משתתף." });
      if (typeof b.target !== "string" || b.target === u.id || !(await db.memberRole(b.target, id))) return json(400, { error: "invalid" });
      await db.removeMember(id, b.target);
      return json(200, { ok: true });
    }
    default:
      return json(400, { error: "unknown_action" });
  }
}
