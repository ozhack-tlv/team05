"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { logOut, useAuth } from "@/lib/auth/client";
import { usePivotState } from "@/lib/storage/store";
import { Icon } from "./icons";
import { Card, LinkButton, buttonClass } from "./ui";

/** Login/logout control for the app header. */
export function AccountMenu() {
  const auth = useAuth();
  const router = useRouter();
  if (auth.status === "loading") return <span className="h-9 w-20" aria-hidden="true" />;
  if (auth.status === "guest") {
    return (
      <Link href="/login" className={buttonClass("secondary", "sm")}>
        <Icon name="user" className="size-4" /> התחברות
      </Link>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <span className="hidden max-w-40 truncate text-xs text-muted lg:inline" dir="ltr" title={auth.email}>{auth.email}</span>
      <button
        type="button"
        className={buttonClass("ghost", "sm")}
        onClick={async () => {
          await logOut();
          router.push("/");
        }}
      >
        התנתקות
      </button>
    </div>
  );
}

/** Nudge shown to guests who already have progress worth keeping. */
export function SaveProgressPrompt() {
  const auth = useAuth();
  const s = usePivotState();
  if (auth.status !== "guest" || !s?.user) return null;
  return (
    <Card className="flex flex-col gap-4 border-accent/30 bg-accent/5 sm:flex-row sm:items-center">
      <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
        <Icon name="lock" />
      </div>
      <div className="flex-1">
        <h2 className="font-semibold">שמרו את ההתקדמות שלכם</h2>
        <p className="mt-0.5 text-sm text-muted">כרגע הנתונים נשמרים רק במכשיר הזה. צרו חשבון כדי לא לאבד אותם ולהמשיך מכל מכשיר.</p>
      </div>
      <div className="flex gap-2">
        <LinkButton href="/signup" size="sm">יצירת חשבון</LinkButton>
        <LinkButton href="/login" size="sm" variant="secondary">התחברות</LinkButton>
      </div>
    </Card>
  );
}
