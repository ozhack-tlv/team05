"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AccountMenu } from "./account";
import { Icon, type IconName } from "./icons";

const NAV: { href: string; label: string; icon: IconName; desktopOnly?: boolean }[] = [
  { href: "/dashboard", label: "לוח בקרה", icon: "home" },
  { href: "/roles", label: "תפקידים", icon: "grid" },
  { href: "/quest", label: "המסע שלי", icon: "mountain" },
  { href: "/simulator", label: "סימולטור", icon: "branch" },
  { href: "/fitness", label: "כושר קרבי", icon: "users", desktopOnly: true },
  { href: "/profile", label: "פרופיל", icon: "user" },
];

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2 font-bold tracking-tight", className)} aria-label="PIVOT — דף הבית">
      <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-accent to-blue text-bg">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" aria-hidden="true">
          <path d="M7 20V5h6a4.5 4.5 0 010 9H7" />
        </svg>
      </span>
      <span dir="ltr" className="text-lg">
        PIVOT
      </span>
    </Link>
  );
}

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-bg">
        דילוג לתוכן
      </a>
      <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
          <nav aria-label="ניווט ראשי" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={isActive(pathname, n.href) ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                      isActive(pathname, n.href) ? "bg-surface-2 font-medium text-accent" : "text-muted hover:text-ink",
                    )}
                  >
                    <Icon name={n.icon} className="size-4" />
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <AccountMenu />
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-6 sm:px-6 sm:pt-10 md:pb-16">
        {children}
      </main>

      <SiteFooter compact />

      {/* Mobile bottom navigation */}
      <nav aria-label="ניווט ראשי (נייד)" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
        <ul className="grid grid-cols-5">
          {NAV.filter((n) => !n.desktopOnly).map((n) => {
            const active = isActive(pathname, n.href);
            return (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  className={cn("flex flex-col items-center gap-1 py-2.5 text-[11px]", active ? "text-accent" : "text-muted")}
                >
                  <Icon name={n.icon} className="size-5" />
                  {n.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

export function SiteFooter({ compact = false }: { compact?: boolean }) {
  return (
    <footer className={cn("border-t border-line/70", compact ? "mb-16 md:mb-0" : "")}>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {!compact && (
          <div className="mb-8 grid gap-8 sm:grid-cols-3">
            <div>
              <Logo />
              <p className="mt-3 text-sm text-muted" dir="ltr" style={{ textAlign: "right" }}>
                Find Your Direction. Build Your Future.
              </p>
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold">המוצר</h3>
              <ul className="space-y-2 text-sm text-muted">
                <li><Link className="hover:text-ink" href="/onboarding">שאלון התאמה</Link></li>
                <li><Link className="hover:text-ink" href="/roles">מאגר תפקידים</Link></li>
                <li><Link className="hover:text-ink" href="/simulator">סימולטור מסלולים</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold">אמון ושקיפות</h3>
              <ul className="space-y-2 text-sm text-muted">
                <li><Link className="hover:text-ink" href="/privacy">פרטיות</Link></li>
                <li><Link className="hover:text-ink" href="/about">אודות ומקורות מידע</Link></li>
                <li><Link className="hover:text-ink" href="/profile">מחיקת הנתונים שלי</Link></li>
              </ul>
            </div>
          </div>
        )}
        <div className="flex flex-col gap-2 text-xs text-faint sm:flex-row sm:items-center sm:justify-between">
          <p>
            PIVOT היא פלטפורמה עצמאית ואינה קשורה לצה״ל או מייצגת אותו. המידע מיועד להכוונה בלבד ואינו מבטיח זימון, קבלה או שיבוץ.
          </p>
          {compact && (
            <div className="flex gap-4">
              <Link className="hover:text-ink" href="/privacy">פרטיות</Link>
              <Link className="hover:text-ink" href="/about">אודות</Link>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
