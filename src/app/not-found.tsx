import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 text-center">
      <div>
        <p className="font-mono text-sm text-accent" dir="ltr">404</p>
        <h1 className="mt-2 text-2xl font-bold">העמוד לא נמצא</h1>
        <p className="mt-2 text-muted">ייתכן שהקישור שגוי או שהעמוד הוסר.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/" className="rounded-xl bg-accent px-5 py-2.5 font-medium text-bg">לדף הבית</Link>
          <Link href="/roles" className="rounded-xl border border-line px-5 py-2.5">למאגר התפקידים</Link>
        </div>
      </div>
    </main>
  );
}
