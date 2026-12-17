import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/shell";

export const metadata: Metadata = { title: "שאלון התאמה" };

export default function OnboardingLayout({ children }: LayoutProps<"/onboarding">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <Link href="/" className="text-sm text-muted hover:text-ink">
            שמירה ויציאה
          </Link>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
        {children}
      </main>
      <p className="px-4 pb-6 text-center text-xs text-faint">
        ההתקדמות נשמרת אוטומטית במכשיר שלך. PIVOT אינה קשורה לצה״ל.
      </p>
    </div>
  );
}
