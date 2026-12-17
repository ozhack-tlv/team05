"use client";
import Link from "next/link";
import { useState } from "react";
import { ROLES, getRole } from "@/lib/data/roles";
import { LABELS } from "@/lib/data/taxonomy";
import { matchRole, similarRoles } from "@/lib/matching/engine";
import { usePivotState } from "@/lib/storage/store";
import type { MatchFactor, MilitaryRole, ProfileData, SkillId } from "@/lib/types";
import { CombatFitnessCard } from "./combat-fitness";
import { Icon } from "./icons";
import { CategoryIcon, FactorBreakdown, RoleCard, ScorePill, SetTargetButton } from "./roles";
import { profileSummary } from "@/lib/ai/summary";
import { AIUnavailableNote, ScoreDisclaimer, UnverifiedBlock, VerificationBadge, useAIStatus } from "./trust";
import { Badge, Button, Card, LinkButton, PageSkeleton, inputClass } from "./ui";

const RELEVANCE = ["", "מועילה", "חשובה", "מרכזית"];

async function postAI(path: string, body: unknown): Promise<string> {
  const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (res.status === 429) throw new Error("יותר מדי בקשות. נסו שוב בעוד דקה.");
  if (!res.ok) throw new Error("לא הצלחנו לקבל תשובה מה-AI כרגע. נסו שוב מאוחר יותר.");
  const data = (await res.json()) as { text?: string };
  if (!data.text) throw new Error("התקבלה תשובה ריקה.");
  return data.text;
}

function AIExplain({ role, profile, factors }: { role: MilitaryRole; profile: ProfileData; factors: MatchFactor[] }) {
  const ai = useAIStatus();
  const [text, setText] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (ai.loading) return null;
  if (!ai.available) return <AIUnavailableNote what="הסבר התאמה מותאם אישית" />;
  const run = async () => {
    setBusy(true);
    setErr(null);
    try {
      setText(await postAI("/api/ai/explain", { roleId: role.id, profileSummary: profileSummary(profile), factors: factors.map((f) => `${f.label}: ${f.detail}`) }));
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="rounded-xl border border-accent/25 bg-accent/5 p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold"><Icon name="sparkle" className="size-4 text-accent" />הסבר אישי בעזרת AI</h3>
        <Badge tone="accent">{ai.provider}</Badge>
      </div>
      {text ? (
        <p className="whitespace-pre-line text-sm leading-relaxed">{text}</p>
      ) : (
        <Button size="sm" variant="secondary" onClick={run} disabled={busy} icon="sparkle">{busy ? "מנסח הסבר…" : "יצירת הסבר אישי"}</Button>
      )}
      {err && <p className="mt-2 text-sm text-danger" role="alert">{err}</p>}
      <p className="mt-3 text-xs text-faint">נוצר על ידי מודל AI על בסיס המידע במאגר בלבד. עשוי לכלול אי-דיוקים.</p>
    </div>
  );
}

function AIAsk({ role }: { role: MilitaryRole }) {
  const ai = useAIStatus();
  const [q, setQ] = useState("");
  const [history, setHistory] = useState<{ q: string; a: string }[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const question = q.trim();
    if (!question || busy) return;
    setBusy(true);
    setErr(null);
    try {
      const a = await postAI("/api/ai/ask", { roleId: role.id, question });
      setHistory((h) => [...h, { q: question, a }]);
      setQ("");
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card>
      <h2 className="flex items-center gap-2 text-lg font-semibold"><Icon name="chat" className="size-5 text-accent" />שאלות על התפקיד</h2>
      {ai.loading ? null : !ai.available ? (
        <div className="mt-3">
          <AIUnavailableNote what="מענה לשאלות" />
          <p className="mt-3 text-sm text-muted">
            בינתיים, לשאלות על תנאי סף ותהליכי מיון מומלץ לפנות ל
            <a href={role.sources[0]?.url} target="_blank" rel="noreferrer" className="text-accent hover:underline">{role.sources[0]?.name}</a> או ליועץ/ת בית הספר.
          </p>
        </div>
      ) : (
        <>
          <p className="mt-1 text-sm text-muted">התשובות מבוססות על המידע במאגר בלבד. על שאלות לגבי תנאי סף — תקבלו הפניה למקור רשמי.</p>
          <div className="mt-4 space-y-3" aria-live="polite">
            {history.map((h, i) => (
              <div key={i} className="space-y-2">
                <p className="ms-auto w-fit max-w-[85%] rounded-2xl rounded-se-sm bg-surface-2 px-3.5 py-2 text-sm">{h.q}</p>
                <p className="w-fit max-w-[90%] whitespace-pre-line rounded-2xl rounded-ss-sm border border-accent/20 bg-accent/5 px-3.5 py-2 text-sm leading-relaxed">{h.a}</p>
              </div>
            ))}
          </div>
          <form onSubmit={submit} className="mt-4 flex gap-2">
            <input value={q} onChange={(e) => setQ(e.target.value)} maxLength={500} placeholder="למשל: מה כדאי לי ללמוד כבר עכשיו?" aria-label="שאלה על התפקיד" className={inputClass} />
            <Button type="submit" disabled={busy || !q.trim()}>{busy ? "…" : "שליחה"}</Button>
          </form>
          {err && <p className="mt-2 text-sm text-danger" role="alert">{err}</p>}
        </>
      )}
    </Card>
  );
}

export function RoleDetail({ id }: { id: string }) {
  const s = usePivotState();
  const role = getRole(id);
  if (!role) return null;
  if (!s) return <PageSkeleton />;

  const profile = s.user?.profile_data;
  const match = profile ? matchRole(profile, role) : null;
  const similar = similarRoles(role, ROLES);
  const isTarget = s.targetRoleId === role.id;

  return (
    <div className="space-y-6">
      <Link href="/roles" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <Icon name="arrowRight" className="size-4" /> חזרה למאגר התפקידים
      </Link>

      <Card className="sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <CategoryIcon category={role.category} className="size-14" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{LABELS.category[role.category]}</Badge>
              <VerificationBadge role={role} />
              {isTarget && <Badge tone="accent" icon="target">תפקיד היעד שלך</Badge>}
            </div>
            <h1 className="mt-3 text-2xl font-bold sm:text-3xl">{role.title}</h1>
            <p className="mt-3 leading-relaxed text-muted">{role.description}</p>
          </div>
          {match && <ScorePill score={match.match_score} band={match.band} />}
        </div>
        <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-6">
          {!s.user ? (
            <LinkButton href="/onboarding" icon="sparkle">לבדיקת התאמה אישית</LinkButton>
          ) : isTarget ? (
            <LinkButton href="/quest" icon="route">למסע ההכנה שלי</LinkButton>
          ) : (
            <SetTargetButton roleId={role.id} size="md" label={s.targetRoleId ? "החלפה לתפקיד היעד והתחלת המסע" : "בחירה כתפקיד יעד והתחלת המסע"} />
          )}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card>
            <h2 className="text-lg font-semibold">תחומי אחריות</h2>
            <ul className="mt-3 space-y-2">
              {role.responsibilities.map((r) => (
                <li key={r} className="flex gap-2 text-muted"><Icon name="check" className="mt-1 size-4 shrink-0 text-accent" />{r}</li>
              ))}
            </ul>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold">מיומנויות ומקצועות רלוונטיים</h2>
            <p className="mt-1 text-xs text-faint">הערכה כללית של PIVOT לגבי מה שעשוי לסייע בתפקיד — לא דרישה רשמית.</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {(Object.entries(role.required_skills) as [SkillId, 1 | 2 | 3][])
                .sort((a, b) => b[1] - a[1])
                .map(([sk, w]) => (
                  <li key={sk} className="flex items-center justify-between rounded-lg bg-surface-2/50 px-3 py-2 text-sm">
                    <span>{LABELS.skill[sk]}</span>
                    <span className="flex items-center gap-1 text-xs text-faint">
                      {[1, 2, 3].map((n) => <span key={n} className={`size-1.5 rounded-full ${n <= w ? "bg-accent" : "bg-line"}`} />)}
                      <span className="ms-1">{RELEVANCE[w]}</span>
                    </span>
                  </li>
                ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {role.relevant_subjects.map((x) => <Badge key={x} tone="blue">{LABELS.subject[x]}</Badge>)}
              {role.interests.map((x) => <Badge key={x}>{LABELS.interest[x]}</Badge>)}
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold">המלצות הכנה כלליות</h2>
            <p className="mt-1 text-xs text-faint">הצעות לפיתוח אישי — אינן דרישה רשמית ואינן מבטיחות קבלה.</p>
            <ul className="mt-3 space-y-2">
              {role.prepTips.map((t) => (
                <li key={t} className="flex gap-2 text-muted"><Icon name="sparkle" className="mt-1 size-4 shrink-0 text-accent" /><span>{t}</span></li>
              ))}
            </ul>
          </Card>

          {role.category === "combat" && <CombatFitnessCard />}

          <Card className="space-y-5">
            <UnverifiedBlock info={role.eligibility_information} title="תנאי סף רשמיים" />
            <UnverifiedBlock info={role.selection_process} title="תהליך מיון" />
          </Card>

          <AIAsk role={role} />
        </div>

        <aside className="space-y-6">
          <Card>
            <h2 className="text-lg font-semibold">ההתאמה שלך</h2>
            {match && profile ? (
              <div className="mt-3 space-y-4">
                <p className="text-sm leading-relaxed">{match.explanation}</p>
                <FactorBreakdown rec={{ ...match, id: role.id, user_id: "", created_at: "" }} />
                <AIExplain role={role} profile={profile} factors={match.factors} />
                <ScoreDisclaimer />
              </div>
            ) : (
              <p className="mt-2 text-sm text-muted">
                <Link href="/onboarding" className="text-accent hover:underline">השלימו את השאלון</Link> כדי לראות הסבר התאמה אישי לתפקיד זה.
              </p>
            )}
          </Card>

          <Card>
            <h2 className="text-lg font-semibold">מקורות ואימות</h2>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex justify-between gap-2"><dt className="text-faint">סטטוס</dt><dd><VerificationBadge role={role} /></dd></div>
              <div className="flex justify-between gap-2"><dt className="text-faint">רמת ביטחון במידע</dt><dd>{role.confidence === "high" ? "גבוהה" : role.confidence === "medium" ? "בינונית" : "נמוכה"}</dd></div>
              <div className="flex justify-between gap-2"><dt className="text-faint">בדיקה אחרונה</dt><dd>{role.last_verified_at ?? "טרם נבדק"}</dd></div>
            </dl>
            <ul className="mt-4 space-y-2">
              {role.sources.map((src) => (
                <li key={src.url}>
                  <a href={src.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-accent hover:underline">
                    <Icon name="external" className="size-4" />{src.name}
                  </a>
                  <p className="mt-0.5 text-xs text-faint">
                    {src.kind === "official_reference" ? "מקור רשמי לבדיקה עצמאית. המידע בעמוד זה לא אומת מולו." : "מקור שממנו אומת המידע."}
                  </p>
                </li>
              ))}
            </ul>
          </Card>

          <div>
            <h2 className="mb-3 font-semibold">תפקידים דומים</h2>
            <div className="space-y-3">
              {similar.map((r) => <RoleCard key={r.id} role={r} />)}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
