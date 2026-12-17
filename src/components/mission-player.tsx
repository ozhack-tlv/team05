"use client";
import { useState } from "react";
import { requestFeedback } from "@/lib/quest/client";
import { quizScore, stars } from "@/lib/quest/quest";
import { actions } from "@/lib/storage/store";
import type { Mission } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Icon } from "./icons";
import { Badge, Button, Card } from "./ui";

const MIN_OPEN = 40;
const MAX_OPEN = 2000;

export function Stars({ score }: { score: number }) {
  const n = stars(score);
  return (
    <span className="inline-flex" role="img" aria-label={`${n} מתוך 3 כוכבים`}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={cn("text-base leading-none", i <= n ? "text-warn" : "text-line-strong")} aria-hidden>
          ★
        </span>
      ))}
    </span>
  );
}

function QuizPlayer({ roleId, level, mission, onClose }: PlayerProps) {
  const qs = mission.questions ?? [];
  const done = mission.status === "done";
  const [picked, setPicked] = useState<(number | undefined)[]>(() => qs.map((_, i) => mission.result?.answers?.[i]));
  const complete = picked.every((p) => p !== undefined);
  const answers = picked.map((p) => p ?? -1);
  const score = done ? (mission.result?.score ?? 0) : quizScore(qs, answers);

  return (
    <div className="space-y-5">
      {qs.map((q, qi) => (
        <fieldset key={q.id} className="rounded-2xl border border-line bg-surface p-4 sm:p-5" disabled={done}>
          <legend className="sr-only">שאלה {qi + 1}</legend>
          <p className="font-medium">
            <span className="text-faint">{qi + 1}. </span>
            {q.text}
          </p>
          <div className="mt-3 space-y-2">
            {q.options.map((o, oi) => {
              const selected = picked[qi] === oi;
              const right = done && oi === q.correctIndex;
              const wrong = done && selected && oi !== q.correctIndex;
              return (
                <label
                  key={oi}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 text-sm transition-colors",
                    right ? "border-ok/50 bg-ok/10" : wrong ? "border-danger/50 bg-danger/10" : selected ? "border-accent/60 bg-accent/10" : "border-line bg-surface-2/50 hover:border-line-strong",
                    done && "cursor-default",
                  )}
                >
                  <input type="radio" name={q.id} className="mt-1 accent-[#3f5a24]" checked={selected} onChange={() => setPicked((p) => p.map((x, i) => (i === qi ? oi : x)))} />
                  <span className="flex-1">{o}</span>
                  {right && <Icon name="check" className="size-4 shrink-0 text-ok" />}
                  {wrong && <Icon name="x" className="size-4 shrink-0 text-danger" />}
                </label>
              );
            })}
          </div>
          {done && <p className="mt-3 rounded-lg bg-surface-2 p-3 text-sm text-muted">{q.explanation}</p>}
        </fieldset>
      ))}

      {done ? (
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-muted">התוצאה שלך</p>
            <p className="text-2xl font-bold">{score}%</p>
          </div>
          <Stars score={score} />
          <Button onClick={onClose} icon="route">
            חזרה למפה
          </Button>
        </Card>
      ) : (
        <Button size="lg" className="w-full" disabled={!complete} onClick={() => actions.completeMission(roleId, level, mission.id, { answers })}>
          {complete ? "סיום וצפייה בתוצאות" : `נותרו ${picked.filter((p) => p === undefined).length} שאלות`}
        </Button>
      )}
    </div>
  );
}

function OpenPlayer({ roleId, level, mission, aiAvailable, onClose }: PlayerProps & { aiAvailable: boolean }) {
  const done = mission.status === "done";
  const [text, setText] = useState(mission.result?.text ?? "");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const ok = text.trim().length >= MIN_OPEN;

  const submit = async () => {
    if (!ok || busy) return;
    setBusy(true);
    const answer = text.trim();
    const feedback = aiAvailable ? await requestFeedback(roleId, mission.title, mission.prompt ?? "", answer) : null;
    if (aiAvailable && !feedback) setNote("לא הצלחנו לקבל משוב מה-AI כרגע, אבל המשימה נשמרה כהושלמה.");
    actions.completeMission(roleId, level, mission.id, { text: answer, feedback: feedback ?? undefined });
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      <Card>
        <p className="text-sm font-medium text-accent">המשימה</p>
        <p className="mt-1.5 leading-relaxed">{mission.prompt}</p>
      </Card>
      <div>
        <label htmlFor="open-answer" className="mb-1.5 block text-sm font-medium">
          התשובה שלך
        </label>
        <textarea
          id="open-answer"
          className="min-h-40 w-full rounded-xl border border-line bg-surface px-3.5 py-3 text-[15px] leading-relaxed outline-none focus:border-accent"
          value={text}
          readOnly={done}
          maxLength={MAX_OPEN}
          onChange={(e) => setText(e.target.value)}
          placeholder="כתבו כאן במילים שלכם…"
        />
        {!done && (
          <p className="mt-1 text-xs text-faint">
            {text.trim().length < MIN_OPEN ? `עוד ${MIN_OPEN - text.trim().length} תווים לפחות` : `${text.length}/${MAX_OPEN}`}
          </p>
        )}
      </div>

      {done && mission.result?.feedback && (
        <Card>
          <div className="flex items-center gap-2 text-sm font-medium text-accent">
            <Icon name="sparkle" className="size-4" /> משוב AI
          </div>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{mission.result.feedback}</p>
        </Card>
      )}
      {done && mission.selfCheck && mission.selfCheck.length > 0 && (
        <Card>
          <div className="flex items-center gap-2 text-sm font-medium text-accent">
            <Icon name="check" className="size-4" /> בדיקה עצמית
          </div>
          <ul className="mt-2 list-disc space-y-1 ps-5 text-sm leading-relaxed text-muted">
            {mission.selfCheck.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
        </Card>
      )}
      {note && <p className="text-sm text-warn">{note}</p>}

      {done ? (
        <Button onClick={onClose} icon="route">
          חזרה למפה
        </Button>
      ) : (
        <>
          {!aiAvailable && <p className="text-xs text-muted">משוב AI אינו זמין כרגע. אחרי השמירה תקבלו שאלות לבדיקה עצמית.</p>}
          <Button size="lg" className="w-full" disabled={!ok || busy} onClick={submit}>
            {busy ? "בודק את התשובה…" : aiAvailable ? "שליחה וקבלת משוב" : "שמירה וסיום"}
          </Button>
        </>
      )}
    </div>
  );
}

interface PlayerProps {
  roleId: string;
  level: number;
  mission: Mission;
  onClose: () => void;
}

export function MissionPlayer(props: PlayerProps & { aiAvailable: boolean; source?: "ai" | "curated" }) {
  const { mission, level, onClose, source } = props;
  const curated = source === "curated";
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <button type="button" onClick={onClose} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <Icon name="route" className="size-4" /> חזרה למפה
      </button>
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">רמה {level}</Badge>
          <Badge icon="clock">{mission.minutes} דק׳</Badge>
          <Badge icon={curated ? "puzzle" : "sparkle"} tone="blue">{curated ? "משימה מובנית" : "נוצר ב-AI"}</Badge>
        </div>
        <h1 className="mt-3 text-2xl font-bold">{mission.title}</h1>
        <p className="mt-1.5 text-sm font-medium text-accent">{mission.goal}</p>
        <p className="mt-3 leading-relaxed text-muted">{mission.intro}</p>
        {mission.tips && mission.tips.length > 0 && (
          <ul className="mt-3 list-disc space-y-1 ps-5 text-sm text-muted">
            {mission.tips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        )}
      </div>
      {mission.kind === "quiz" ? <QuizPlayer {...props} /> : <OpenPlayer {...props} />}
      <p className="text-xs text-faint">
        {curated ? "המשימה נכתבה מראש על ידי צוות PIVOT ואינה נוצרה ב-AI." : "התוכן נוצר אוטומטית על ידי AI ועלול להכיל טעויות."} אין זה מבחן רשמי ואינו מנבא קבלה לתפקיד.
      </p>
    </div>
  );
}
