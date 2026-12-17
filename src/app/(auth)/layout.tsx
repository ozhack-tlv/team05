import Link from "next/link";
import { Logo } from "@/components/shell";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <Link href="/" className="text-sm text-muted hover:text-ink">
            חזרה לדף הבית
          </Link>
        </div>
      </header>
      <main id="main" className="mx-auto grid w-full max-w-md flex-1 content-center px-4 py-10">
        {children}
      </main>
      <p className="px-4 pb-6 text-center text-xs text-faint">PIVOT היא פלטפורמה עצמאית ואינה קשורה לצה״ל.</p>
    </div>
  );
}
