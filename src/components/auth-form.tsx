"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AUTH_ERRORS, logIn, signUp, useAuth } from "@/lib/auth/client";
import { Icon } from "./icons";
import { Button, Card, Field, LinkButton, inputClass } from "./ui";

/** Only same-site relative paths are allowed as redirect targets. */
function safeNext(): string {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const auth = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isSignup = mode === "signup";

  if (auth.status === "user") {
    return (
      <Card className="text-center">
        <Icon name="check" className="mx-auto size-8 text-ok" />
        <h1 className="mt-3 text-xl font-bold">את/ה מחובר/ת</h1>
        <p className="mt-1 text-sm text-muted" dir="ltr">{auth.email}</p>
        <div className="mt-6 flex justify-center">
          <LinkButton href="/dashboard">ללוח הבקרה שלי</LinkButton>
        </div>
      </Card>
    );
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (isSignup && password.length < 8) return setError(AUTH_ERRORS.invalid_password);
    setBusy(true);
    setError(null);
    const res = await (isSignup ? signUp : logIn)(email, password);
    if (res.ok) router.push(safeNext());
    else {
      setError(AUTH_ERRORS[res.error]);
      setBusy(false);
    }
  };

  return (
    <Card className="sm:p-8">
      <h1 className="text-2xl font-bold">{isSignup ? "יצירת חשבון" : "התחברות"}</h1>
      <p className="mt-1.5 text-sm text-muted">
        {isSignup
          ? "החשבון שומר את הפרופיל, ההמלצות והמסלול שלך, כך שאפשר להמשיך מכל מכשיר. התקדמות שכבר עשית כאורח תישמר בחשבון."
          : "התחברו כדי להמשיך מאיפה שעצרתם."}
      </p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
        <Field label="אימייל" htmlFor="email">
          <input
            id="email"
            type="email"
            dir="ltr"
            autoComplete="email"
            inputMode="email"
            required
            className={`${inputClass} text-start`}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
          />
        </Field>
        <Field label="סיסמה" htmlFor="password" hint={isSignup ? "לפחות 8 תווים" : undefined}>
          <div className="relative">
            <input
              id="password"
              type={show ? "text" : "password"}
              dir="ltr"
              autoComplete={isSignup ? "new-password" : "current-password"}
              required
              minLength={isSignup ? 8 : undefined}
              maxLength={128}
              className={`${inputClass} pe-16 text-start`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="absolute end-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs text-muted hover:text-ink"
              aria-pressed={show}
            >
              {show ? "הסתרה" : "הצגה"}
            </button>
          </div>
        </Field>

        {error && (
          <p className="flex items-start gap-1.5 text-sm text-danger" role="alert">
            <Icon name="alert" className="mt-0.5 size-4 shrink-0" /> {error}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={busy || !email || !password}>
          {busy ? "רגע…" : isSignup ? "יצירת חשבון" : "התחברות"}
        </Button>
      </form>

      {isSignup && (
        <p className="mt-4 text-xs leading-relaxed text-faint">
          האימייל משמש להתחברות בלבד. איננו מבקשים פרטים נוספים. ניתן למחוק את החשבון וכל הנתונים בכל רגע. <Link href="/privacy" className="text-accent hover:underline">הודעת פרטיות</Link>
        </p>
      )}

      <p className="mt-6 border-t border-line pt-5 text-center text-sm text-muted">
        {isSignup ? (
          <>כבר יש חשבון? <Link href="/login" className="font-medium text-accent hover:underline">להתחברות</Link></>
        ) : (
          <>אין עדיין חשבון? <Link href="/signup" className="font-medium text-accent hover:underline">יצירת חשבון</Link></>
        )}
      </p>
    </Card>
  );
}
