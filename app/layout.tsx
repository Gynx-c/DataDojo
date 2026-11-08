import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DataDojo",
  description: "Learn SQL, Excel, Python, and other data skills with quizzes, guides, and hands-on practice.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <body className="min-h-full text-[color:var(--foreground)]">{children}</body>
    </html>
  );
}
