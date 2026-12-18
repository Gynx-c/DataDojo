import type { Metadata } from "next";
import { ShojiIntro } from "@/components/japanese-theme";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SavedItemsProvider } from "@/components/saved-items-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "DataDojo",
  description: "Learn SQL, Excel, Python, and other data skills with quizzes, guides, and hands-on practice.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&family=Shippori+Mincho:wght@400;700&family=Work+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex min-h-screen flex-col text-[color:var(--foreground)]">
        <ShojiIntro />
        <SiteHeader />
        <SavedItemsProvider>
          <div className="flex-1">{children}</div>
        </SavedItemsProvider>
        <SiteFooter />
      </body>
    </html>
  );
}
