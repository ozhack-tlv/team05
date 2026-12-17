"use client";
import { useAuth } from "@/lib/auth/client";
import { usePivotState } from "@/lib/storage/store";
import { LinkButton } from "./ui";

/** Header CTA — signed-in users and users with a profile go straight to their dashboard. */
export function HeaderCta() {
  const s = usePivotState();
  const auth = useAuth();
  const hasProfile = !!s?.user;
  return (
    <div className="flex items-center gap-2">
      {auth.status === "guest" && (
        <LinkButton href="/login" variant="ghost" size="sm">
          התחברות
        </LinkButton>
      )}
      {hasProfile || auth.status === "user" ? (
        <LinkButton href="/dashboard" size="sm">
          ללוח הבקרה שלי
        </LinkButton>
      ) : (
        <LinkButton href={s?.draft ? "/onboarding" : "/signup"} size="sm">
          {s?.draft ? "להמשיך בשאלון" : "הרשמה"}
        </LinkButton>
      )}
    </div>
  );
}

export function HeroCta() {
  const s = usePivotState();
  if (s?.user) {
    return (
      <div className="flex flex-wrap gap-3">
        <LinkButton href="/dashboard" size="lg" icon="arrowLeft" className="flex-row-reverse">
          ללוח הבקרה שלי
        </LinkButton>
        <LinkButton href="/roles" size="lg" variant="secondary">
          לגלות תפקידים
        </LinkButton>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap gap-3">
      <LinkButton href="/onboarding" size="lg" icon="arrowLeft" className="flex-row-reverse">
        {s?.draft ? "להמשיך מאיפה שעצרתי" : "מתחילים את המסלול שלי"}
      </LinkButton>
      <LinkButton href="/roles" size="lg" variant="secondary">
        לעיין בתפקידים
      </LinkButton>
    </div>
  );
}
