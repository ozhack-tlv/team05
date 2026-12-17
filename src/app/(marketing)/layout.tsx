import Link from "next/link";
import { HeaderCta } from "@/components/landing-cta";
import { Logo, SiteFooter } from "@/components/shell";

const LINKS = [
  { href: "/", label: "בית" },
  { href: "/roles", label: "מאגר תפקידים" },
  { href: "/simulator", label: "סימולטור" },
  { href: "/#journey", label: "איך זה עובד" },
  { href: "/about", label: "אודות" },
];

export default function MarketingLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
          <nav aria-label="ניווט ראשי" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {LINKS.map((l, i) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${i === 0 ? "bg-surface-2 text-accent" : "text-muted hover:text-ink"}`}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <HeaderCta />
        </div>
      </header>
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
