"use client";
import type { ReactNode } from "react";
import { usePivotState } from "@/lib/storage/store";
import type { AppState, User } from "@/lib/types";
import { EmptyState, LinkButton, PageSkeleton } from "./ui";

/** Renders children only when a profile exists; otherwise invites the user to the questionnaire. */
export function RequireProfile({ children }: { children: (s: AppState & { user: User }) => ReactNode }) {
  const s = usePivotState();
  if (!s) return <PageSkeleton />;
  if (!s.user) {
    return (
      <EmptyState
        icon="user"
        title="עוד לא יצרנו פרופיל"
        text="כדי לקבל המלצות ומסלול אישי, נתחיל בשאלון קצר. ההתקדמות נשמרת תוך כדי."
        action={
          <LinkButton href="/onboarding" icon="sparkle">
            {s.draft ? "להמשיך בשאלון" : "מתחילים את המסלול שלי"}
          </LinkButton>
        }
      />
    );
  }
  return <>{children(s as AppState & { user: User })}</>;
}
