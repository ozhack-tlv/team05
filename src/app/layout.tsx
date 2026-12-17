import type { Metadata, Viewport } from "next";
import { Heebo } from "next/font/google";
import { AuthBootstrap } from "@/components/auth-bootstrap";
import "./globals.css";

const heebo = Heebo({
  variable: "--font-heebo",
  subsets: ["hebrew", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "PIVOT — Find Your Direction. Build Your Future.",
    template: "%s | PIVOT",
  },
  description:
    "PIVOT מסייעת לתלמידי תיכון להכיר תפקידים אפשריים בצה״ל, להבין מה עשוי להתאים להם ולבנות מסלול הכנה אישי. פלטפורמה עצמאית שאינה קשורה לצה״ל.",
};

export const viewport: Viewport = {
  themeColor: "#f6f5ee",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="he" dir="rtl" className={`${heebo.variable} h-full antialiased`}>
      <body className="app-glow min-h-full flex flex-col">
        <AuthBootstrap />
        {children}
      </body>
    </html>
  );
}
