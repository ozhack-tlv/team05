import "server-only";
/**
 * Data layer for PIVOT Combat Fitness (tables from db/003_fitness_groups.sql).
 * Privacy: only display name, birth year+month, general area and training preferences are stored.
 * Other members only ever see display names; availability is exposed only as per-slot counts.
 */
import { randomUUID } from "node:crypto";
import { sql } from "@/lib/db";
import { FITNESS_MAX_AGE, FITNESS_MIN_AGE, MAX_CHOSEN_SLOTS, ageEligible, ageFrom, isMinor, type FitLevel } from "@/lib/fitness/config";
import { addDays, bestSlots, israelNow, matchGroup, type MatchProfile } from "@/lib/fitness/schedule";

export interface FitProfile {
  display_name: string; birth_year: number; birth_month: number; area: string; level: FitLevel;
  availability: string[]; guardian_consent: boolean; verification: string;
}
type Row = Record<string, unknown>;
const arr = (v: unknown): string[] => (Array.isArray(v) ? (v as string[]) : []);
const j = (v: unknown) => JSON.stringify(v);

export async function getProfile(userId: string): Promise<(FitProfile & { age: number }) | null> {
  const r = (await sql`select display_name, birth_year, birth_month, area, level, availability, guardian_consent, verification from fitness_profiles where user_id = ${userId}`)[0] as Row | undefined;
  if (!r) return null;
  const p = { ...r, availability: arr(r.availability) } as unknown as FitProfile;
  return { ...p, age: ageFrom(p.birth_year, p.birth_month) };
}

export async function saveProfile(userId: string, p: FitProfile) {
  await sql`
    insert into fitness_profiles (user_id, display_name, birth_year, birth_month, area, level, availability, guardian_consent, verification)
    values (${userId}, ${p.display_name}, ${p.birth_year}, ${p.birth_month}, ${p.area}, ${p.level}, ${j(p.availability)}::jsonb, ${p.guardian_consent}, ${p.verification})
    on conflict (user_id) do update set display_name = excluded.display_name, birth_year = excluded.birth_year, birth_month = excluded.birth_month,
      area = excluded.area, level = excluded.level, availability = excluded.availability, guardian_consent = excluded.guardian_consent, updated_at = now()`;
}

// ---------- Groups ----------

export interface GroupSummary {
  id: string; name: string; area: string; level: FitLevel; minAge: number; maxAge: number; description: string;
  memberCount: number; chosenSlots: string[]; topSlots: { slot: string; count: number }[];
  isMember: boolean; match: { eligible: boolean; score: number; reasons: string[] } | null;
}

export async function listGroups(userId: string, profile: (FitProfile & { age: number }) | null): Promise<GroupSummary[]> {
  const groups = (await sql`select id, name, area, level, min_age, max_age, description, chosen_slots from fitness_groups order by created_at desc limit 100`) as Row[];
  const members = (await sql`select group_id, user_id, availability from fitness_members where status = 'active'`) as Row[];
  const blocked = new Set(((await sql`select blocked_id from fitness_blocks where blocker_id = ${userId}`) as Row[]).map((r) => r.blocked_id as string));
  const out = groups.map((g): GroupSummary => {
    const ms = members.filter((m) => m.group_id === g.id);
    const mine = ms.some((m) => m.user_id === userId);
    const level = g.level as FitLevel;
    const chosen = arr(g.chosen_slots);
    const avail = ms.filter((m) => !blocked.has(m.user_id as string)).map((m) => arr(m.availability));
    const mp: MatchProfile | null = profile ? { age: profile.age, area: profile.area, level: profile.level, availability: profile.availability } : null;
    return {
      id: g.id as string, name: g.name as string, area: g.area as string, level, minAge: g.min_age as number, maxAge: g.max_age as number,
      description: g.description as string, memberCount: ms.length, chosenSlots: chosen, topSlots: bestSlots(avail, 3), isMember: mine,
      match: mp ? matchGroup(mp, { minAge: g.min_age as number, maxAge: g.max_age as number, area: g.area as string, level, chosenSlots: chosen, memberAvailability: avail }) : null,
    };
  });
  return out.sort((a, b) => (b.match?.score ?? -1) - (a.match?.score ?? -1) || b.memberCount - a.memberCount);
}

export async function createGroup(userId: string, p: FitProfile & { age: number }, g: { name: string; area: string; level: FitLevel; minAge: number; maxAge: number; description: string }) {
  const id = randomUUID();
  await sql`insert into fitness_groups (id, name, area, level, min_age, max_age, description, created_by) values (${id}, ${g.name}, ${g.area}, ${g.level}, ${g.minAge}, ${g.maxAge}, ${g.description}, ${userId})`;
  await sql`insert into fitness_members (group_id, user_id, role, availability) values (${id}, ${userId}, 'organizer', ${j(p.availability)}::jsonb)`;
  return id;
}

export type JoinResult = "ok" | "already" | "age" | "removed" | "consent" | "not_found";

export async function joinGroup(userId: string, groupId: string, p: FitProfile & { age: number }): Promise<JoinResult> {
  const g = (await sql`select min_age, max_age from fitness_groups where id = ${groupId}`)[0] as Row | undefined;
  if (!g) return "not_found";
  if (p.age < (g.min_age as number) || p.age > (g.max_age as number) || !ageEligible(p.age)) return "age";
  if (isMinor(p.age) && !p.guardian_consent) return "consent";
  const m = (await sql`select status from fitness_members where group_id = ${groupId} and user_id = ${userId}`)[0] as Row | undefined;
  if (m?.status === "active") return "already";
  if (m?.status === "removed") return "removed";
  await sql`insert into fitness_members (group_id, user_id, availability) values (${groupId}, ${userId}, ${j(p.availability)}::jsonb)`;
  return "ok";
}

export async function memberRole(userId: string, groupId: string): Promise<"organizer" | "member" | null> {
  const m = (await sql`select role from fitness_members where group_id = ${groupId} and user_id = ${userId} and status = 'active'`)[0] as Row | undefined;
  return m ? (m.role as "organizer" | "member") : null;
}

export async function leaveGroup(userId: string, groupId: string) {
  await sql`delete from fitness_members where group_id = ${groupId} and user_id = ${userId}`;
  await sql`delete from fitness_votes where group_id = ${groupId} and user_id = ${userId}`;
  const rest = (await sql`select user_id, role from fitness_members where group_id = ${groupId} and status = 'active' order by joined_at`) as Row[];
  if (rest.length === 0) {
    await sql`delete from fitness_groups where id = ${groupId}`;
  } else if (!rest.some((r) => r.role === "organizer")) {
    await sql`update fitness_members set role = 'organizer' where group_id = ${groupId} and user_id = ${rest[0].user_id as string}`;
  }
}

export async function setAvailability(userId: string, groupId: string, slots: string[]) {
  await sql`update fitness_members set availability = ${j(slots)}::jsonb where group_id = ${groupId} and user_id = ${userId}`;
}

export async function setVotes(userId: string, groupId: string, slots: string[]) {
  await sql`delete from fitness_votes where group_id = ${groupId} and user_id = ${userId}`;
  for (const s of slots) await sql`insert into fitness_votes (group_id, user_id, slot) values (${groupId}, ${userId}, ${s})`;
}

export async function lockSlots(groupId: string, slots: string[]) {
  await sql`update fitness_groups set chosen_slots = ${j(slots.slice(0, MAX_CHOSEN_SLOTS))}::jsonb, locked_at = now() where id = ${groupId}`;
}

export async function setRsvp(userId: string, groupId: string, date: string, rsvp: "yes" | "no") {
  await sql`insert into fitness_attendance (group_id, user_id, session_date, rsvp) values (${groupId}, ${userId}, ${date}, ${rsvp})
    on conflict (group_id, user_id, session_date) do update set rsvp = excluded.rsvp`;
}
export async function checkIn(userId: string, groupId: string, date: string) {
  await sql`insert into fitness_attendance (group_id, user_id, session_date, attended) values (${groupId}, ${userId}, ${date}, true)
    on conflict (group_id, user_id, session_date) do update set attended = true`;
}

export async function addAnnouncement(userId: string, groupId: string, body: string) {
  await sql`insert into fitness_announcements (id, group_id, author_id, body) values (${randomUUID()}, ${groupId}, ${userId}, ${body})`;
}
export async function addReport(userId: string, groupId: string, target: string | null, reason: string) {
  await sql`insert into fitness_reports (id, group_id, reporter_id, target_user_id, reason) values (${randomUUID()}, ${groupId}, ${userId}, ${target}, ${reason})`;
}
export async function blockUser(userId: string, target: string) {
  await sql`insert into fitness_blocks (blocker_id, blocked_id) values (${userId}, ${target}) on conflict do nothing`;
}
export async function removeMember(groupId: string, target: string) {
  await sql`update fitness_members set status = 'removed', role = 'member' where group_id = ${groupId} and user_id = ${target}`;
  await sql`delete from fitness_votes where group_id = ${groupId} and user_id = ${target}`;
}

// ---------- Group dashboard (members only) ----------

export async function groupDetail(userId: string, groupId: string) {
  const g = (await sql`select id, name, area, level, min_age, max_age, description, chosen_slots, locked_at from fitness_groups where id = ${groupId}`)[0] as Row | undefined;
  if (!g) return null;
  const members = (await sql`
    select m.user_id, m.role, m.availability, p.display_name, p.level
    from fitness_members m join fitness_profiles p on p.user_id = m.user_id
    where m.group_id = ${groupId} and m.status = 'active' order by m.joined_at`) as Row[];
  const me = members.find((m) => m.user_id === userId);
  if (!me) return null;
  const blocked = new Set(((await sql`select blocked_id from fitness_blocks where blocker_id = ${userId}`) as Row[]).map((r) => r.blocked_id as string));
  const visible = members.filter((m) => !blocked.has(m.user_id as string));
  const votes = (await sql`select user_id, slot from fitness_votes where group_id = ${groupId}`) as Row[];
  const voteCounts: Record<string, number> = {};
  for (const v of votes) if (visible.some((m) => m.user_id === v.user_id)) voteCounts[v.slot as string] = (voteCounts[v.slot as string] ?? 0) + 1;
  const today = israelNow().date;
  const att = (await sql`
    select user_id, session_date::text as d, rsvp, attended from fitness_attendance
    where group_id = ${groupId} and session_date >= ${addDays(today, -60)}::date`) as Row[];
  const ann = (await sql`
    select a.id, a.body, a.created_at, p.display_name from fitness_announcements a join fitness_profiles p on p.user_id = a.author_id
    where a.group_id = ${groupId} order by a.created_at desc limit 20`) as Row[];
  const slotCounts: Record<string, number> = {};
  for (const m of visible) for (const s of new Set(arr(m.availability))) slotCounts[s] = (slotCounts[s] ?? 0) + 1;
  const attendedByUser = new Map<string, number>();
  const heldDates = new Set<string>();
  for (const a of att) if (a.attended) { attendedByUser.set(a.user_id as string, (attendedByUser.get(a.user_id as string) ?? 0) + 1); heldDates.add(a.d as string); }
  return {
    group: { id: g.id as string, name: g.name as string, area: g.area as string, level: g.level as FitLevel, minAge: g.min_age as number, maxAge: g.max_age as number, description: g.description as string, chosenSlots: arr(g.chosen_slots), lockedAt: g.locked_at as string | null },
    me: { role: me.role as "organizer" | "member", availability: arr(me.availability), votes: votes.filter((v) => v.user_id === userId).map((v) => v.slot as string) },
    members: visible.map((m) => ({ id: m.user_id as string, name: m.display_name as string, level: m.level as FitLevel, role: m.role as string, isMe: m.user_id === userId, attended: attendedByUser.get(m.user_id as string) ?? 0 })),
    memberCount: visible.length,
    slotCounts, voteCounts, suggestions: bestSlots(visible.map((m) => arr(m.availability)), 3),
    attendance: att.filter((a) => visible.some((m) => m.user_id === a.user_id)).map((a) => ({ date: a.d as string, userId: a.user_id as string, rsvp: a.rsvp as string | null, attended: a.attended as boolean })),
    sessionsHeld: heldDates.size,
    announcements: ann.map((a) => ({ id: a.id as string, body: a.body as string, at: a.created_at as string, by: a.display_name as string })),
  };
}

export { FITNESS_MAX_AGE, FITNESS_MIN_AGE };
