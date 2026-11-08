import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DataDojo",
  description: "A data analyst learning platform for SQL, Excel, Python, dashboards, and practical practice.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <body className="min-h-full text-[color:var(--foreground)]">{children}</body>
    </html>
  );
}
