"use client";
import { useEffect, useState } from "react";
import type { MilitaryRole, VerifiedInfo } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { Badge } from "./ui";
import { Icon } from "./icons";

export function VerificationBadge({ role }: { role: MilitaryRole }) {
  if (role.verification_status === "verified") return <Badge tone="ok" icon="check">מידע מאומת</Badge>;
  if (role.verification_status === "partially_verified") return <Badge tone="warn" icon="info">אומת חלקית</Badge>;
  return (
    <Badge tone="warn" icon="info">
      נתוני דוגמה · לא אומת
    </Badge>
  );
}

export function UnverifiedBlock({ info, title }: { info: VerifiedInfo; title: string }) {
  if (info.status === "verified" && info.items.length) {
    return (
      <div>
        <h3 className="mb-2 flex items-center gap-2 font-semibold">
          {title} <Badge tone="ok" icon="check">אומת {formatDate(info.checkedAt)}</Badge>
        </h3>
        <ul className="list-disc space-y-1 ps-5 text-muted">
          {info.items.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      </div>
    );
  }
  return (
    <div>
      <h3 className="mb-2 font-semibold">{title}</h3>
      <div className="flex items-start gap-2.5 rounded-xl border border-warn/25 bg-warn/5 p-3.5 text-sm">
        <Icon name="info" className="mt-0.5 size-4 shrink-0 text-warn" />
        <p>
          <strong className="text-warn">המידע טרם אומת.</strong>{" "}
          <span className="text-muted">PIVOT אינה מציגה {title.includes("מיון") ? "שלבי מיון" : "תנאי סף"} שלא נבדקו מול מקור רשמי. יש לבדוק באתר הרשמי ומול גורם מוסמך.</span>
        </p>
      </div>
    </div>
  );
}

export function ScoreDisclaimer() {
  return (
    <p className="flex items-start gap-2 text-xs text-faint">
      <Icon name="info" className="mt-0.5 size-3.5 shrink-0" />
      ציון ההתאמה מבטא מידת התאמה בין הפרופיל שלך למאפייני התפקיד בלבד. הוא אינו הסתברות לקבלה, זימון או שיבוץ בצה״ל.
    </p>
  );
}

export interface AIStatus {
  loading: boolean;
  available: boolean;
  provider: string | null;
}

let statusPromise: Promise<{ available: boolean; provider: string | null }> | null = null;

export function useAIStatus(): AIStatus {
  const [s, setS] = useState<AIStatus>({ loading: true, available: false, provider: null });
  useEffect(() => {
    statusPromise ??= fetch("/api/ai/status")
      .then((r) => (r.ok ? r.json() : { available: false, provider: null }))
      .catch(() => ({ available: false, provider: null }));
    let alive = true;
    statusPromise.then((d) => alive && setS({ loading: false, available: !!d.available, provider: d.provider ?? null }));
    return () => {
      alive = false;
    };
  }, []);
  return s;
}

export function AIUnavailableNote({ what = "הסברים מותאמים" }: { what?: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-line bg-surface-2/50 p-3.5 text-sm text-muted">
      <Icon name="sparkle" className="mt-0.5 size-4 shrink-0 text-faint" />
      <p>
        יכולות ה-AI המתקדמות ({what}) אינן זמינות כרגע. התוכן המוצג נוצר על ידי מנוע התאמה מבוסס חוקים — לא בוצעה קריאה למודל AI.
      </p>
    </div>
  );
}
