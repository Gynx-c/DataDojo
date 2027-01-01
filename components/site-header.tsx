"use client";

import Link from "next/link";
import Image from "next/image";
import { loginHref } from "@/lib/auth-redirect";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { ContentSearchField } from "@/components/content-search-field";
import { isGuestMode, setGuestMode } from "@/lib/guest";
import { signOut, supabase } from "@/lib/supabase";

const standaloneNavigation = [
  { href: "/", label: "Home", icon: "home" },
];

type NavigationItem = {
  href: string;
  label: string;
  icon: string;
  download?: boolean;
};

type NavigationGroup = { id: string; label: string; items: NavigationItem[] };

const navigationGroups: NavigationGroup[] = [
  {
    id: "learn",
    label: "Learn",
    items: [
      { href: "/quizzes", label: "Quizzes", icon: "quiz" },
      { href: "/search", label: "Search", icon: "search" },
      { href: "/roadmaps", label: "My Progress", icon: "progress" },
      { href: "/learning-roadmap", label: "Learning Roadmap", icon: "roadmap" },
      { href: "/datadojo-overview.txt", label: "Download site guide", icon: "guide", download: true },
    ],
  },
  {
    id: "practice",
    label: "Practice",
    items: [
      { href: "/playground", label: "Playground", icon: "code" },
      { href: "/datasets", label: "Datasets", icon: "data" },
      { href: "/tools", label: "Tools", icon: "tools" },
      { href: "/tasks", label: "Tasks", icon: "tasks" },
      { href: "/challenges", label: "Challenges", icon: "challenge" },
    ],
  },
];

type SiteHeaderProps = {
  variant?: "app" | "public";
};

export function SiteHeader({ variant }: SiteHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [authError, setAuthError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const desktopNavRef = useRef<HTMLElement>(null);
  const activeDropdownTriggerRef = useRef<HTMLButtonElement>(null);
  const activeVariant = variant ?? (pathname === "/" && isLoggedIn !== true ? "public" : "app");

  useEffect(() => {
    if (isGuestMode()) {
      setIsLoggedIn(true);
      return;
    }

    if (!supabase) {
      setIsLoggedIn(false);
      return;
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(Boolean(session));
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!openDropdown) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!desktopNavRef.current?.contains(event.target as Node)) setOpenDropdown(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenDropdown(null);
        activeDropdownTriggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [openDropdown]);

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 24);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  const handleSignOut = async () => {
    setLoggingOut(true);
    setAuthError("");
    try {
      if (isGuestMode()) {
        setGuestMode(false);
        setMenuOpen(false);
        router.replace("/");
        return;
      }

      await signOut();
      setMenuOpen(false);
      router.replace("/");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "We couldn’t sign out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const menuGroups: NavigationGroup[] = [
    ...navigationGroups,
    {
      id: "account",
      label: "Account",
      items: [
        { href: "/dashboard", label: "Profile", icon: "profile" },
        { href: "/settings", label: "Account settings", icon: "settings" },
        { href: "/settings#confirmations-heading", label: "Pending confirmations", icon: "confirmations" },
      ],
    },
  ];
  const standaloneItems = [...standaloneNavigation];

  const handleNavigation = () => {
    setMenuOpen(false);
    setOpenDropdown(null);
  };

  return (
    <header data-scrolled={isScrolled} className="site-header sticky top-0 z-50 border-b border-white/60 bg-white/55 shadow-[0_8px_32px_rgba(36,20,52,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-stone-950/45">
      <div className="flex w-full items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" aria-label="DataDojo home" className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-3">
          <Image
            src="/datadojo-logo.png"
            alt=""
            width={512}
            height={512}
            priority
            className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-stone-300/60 dark:ring-white/15 sm:h-11 sm:w-11"
          />
          <div className="min-w-0">
            <div className="truncate text-base font-black tracking-tight text-stone-900 dark:text-stone-50 sm:text-lg">
              DataDojo
            </div>
            <div className="hidden text-[10px] uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400 sm:block">
              Learn. Practice. Grow.
            </div>
          </div>
        </Link>

        <div className="mx-3 hidden min-w-0 max-w-[16rem] flex-1 xl:block">
          <ContentSearchField variant="header" query={searchQuery} onQueryChange={setSearchQuery} />
        </div>

        {activeVariant === "app" || activeVariant === "public" ? (
          <nav ref={desktopNavRef} className="hidden items-center gap-1 xl:flex">
            {standaloneItems.map((item) => (
              <NavigationLink key={item.href} item={item} pathname={pathname} onNavigate={handleNavigation} />
            ))}
            {menuGroups.map((group) => {
              const isOpen = openDropdown === group.id;
              return (
                <div key={group.id} className="relative">
                  <button
                    id={`desktop-${group.id}-trigger`}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`desktop-${group.id}-menu`}
                    onClick={(event) => {
                      activeDropdownTriggerRef.current = event.currentTarget;
                      setOpenDropdown(isOpen ? null : group.id);
                    }}
                    className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800"
                  >
                    <NavIcon name={group.id} />
                    {group.label}
                    <NavIcon name="chevron" className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  {isOpen ? (
                    <div
                      id={`desktop-${group.id}-menu`}
                      aria-labelledby={`desktop-${group.id}-trigger`}
                      className={`absolute top-full z-50 mt-2 w-64 rounded-2xl border border-stone-200 bg-white/95 p-3 shadow-[0_20px_60px_rgba(17,17,17,0.16)] backdrop-blur-xl dark:border-stone-700 dark:bg-stone-900/95 ${group.id === "account" ? "right-0" : "left-0"}`}
                    >
                      <NavigationLinks groups={[group]} pathname={pathname} onNavigate={handleNavigation} dropdown />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </nav>
        ) : null}

        <div className="hidden items-center gap-3 xl:flex">
          <ThemeToggle />
          {activeVariant === "public" ? (
            <>
              <Link href={loginHref(pathname)} className="text-sm font-semibold text-stone-700 transition hover:text-stone-900 dark:text-stone-200 dark:hover:text-white">
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-stone-50 transition hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white"
              >
                Sign up
              </Link>
            </>
          ) : null}
          {activeVariant === "app" && isLoggedIn === false ? (
            <>
              <Link href={loginHref(pathname)} className="text-sm font-semibold text-stone-700 transition hover:text-stone-900 dark:text-stone-200 dark:hover:text-white">
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-stone-50 transition hover:bg-stone-700"
              >
                Create account
              </Link>
            </>
          ) : null}
          {activeVariant === "app" && isLoggedIn ? (
            <button
              type="button"
              onClick={() => void handleSignOut()}
              disabled={loggingOut}
              className="rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-stone-500 disabled:opacity-50 dark:border-stone-700 dark:text-stone-200"
            >
              {loggingOut ? "Signing out..." : "Sign out"}
            </button>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-2 xl:hidden sm:gap-3">
          <ThemeToggle compact />
          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation-menu"
            onClick={() => setMenuOpen((value) => !value)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-stone-300 text-lg text-stone-700 transition hover:border-stone-500 dark:border-stone-700 dark:text-stone-200"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav id="mobile-navigation-menu" className="max-h-[calc(100vh-5rem)] overflow-y-auto overscroll-y-contain border-t border-stone-200 bg-[#f8f5f1] px-4 py-4 dark:border-stone-800 dark:bg-stone-950 xl:hidden">
          <div className="flex flex-col gap-5">
            <NavigationLinks standaloneItems={standaloneItems} groups={menuGroups} pathname={pathname} onNavigate={handleNavigation} />
            {activeVariant === "public" ? (
              <>
                <Link href={loginHref(pathname)} onClick={handleNavigation} className="rounded-xl px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800">
                  Log in
                </Link>
                <Link href="/signup" onClick={handleNavigation} className="rounded-xl bg-stone-900 px-3 py-2 text-sm font-semibold text-stone-50 dark:bg-stone-100 dark:text-stone-900">
                  Sign up
                </Link>
              </>
            ) : null}
            {activeVariant === "app" && isLoggedIn === false ? (
              <>
                <Link href={loginHref(pathname)} onClick={handleNavigation} className="rounded-xl px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800">
                  Log in
                </Link>
                <Link href="/signup" onClick={handleNavigation} className="rounded-xl bg-stone-900 px-3 py-2 text-sm font-semibold text-stone-50">
                  Create account
                </Link>
              </>
            ) : null}
            {activeVariant === "app" && isLoggedIn ? (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                disabled={loggingOut}
                className="rounded-xl border border-stone-300 px-3 py-2 text-left text-sm font-semibold text-stone-700 transition hover:border-stone-500 disabled:opacity-50 dark:border-stone-700 dark:text-stone-200"
              >
                {loggingOut ? "Signing out..." : "Sign out"}
              </button>
            ) : null}
            {authError ? <p className="px-3 text-sm text-rose-700 dark:text-rose-300" role="alert">{authError}</p> : null}
          </div>
        </nav>
      ) : null}
    </header>
  );
}

function NavigationLinks({ standaloneItems = [], groups, pathname, onNavigate, dropdown = false }: { standaloneItems?: NavigationItem[]; groups: NavigationGroup[]; pathname: string; onNavigate: () => void; dropdown?: boolean }) {
  return (
    <div className={dropdown ? "grid gap-5" : "grid gap-5 sm:grid-cols-2 lg:grid-cols-3"}>
      {standaloneItems.length ? (
        <section aria-label="Main navigation">
          <ul className="space-y-1">
            {standaloneItems.map((item) => (
              <li key={item.href}>
                <NavigationLink item={item} pathname={pathname} onNavigate={onNavigate} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {groups.map((group) => (
        <section key={group.label} aria-label={group.label}>
          <h2 className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400">{group.label}</h2>
          <ul className="space-y-1">
            {group.items.map((item) => (
              <li key={item.href}>
                <NavigationLink item={item} pathname={pathname} onNavigate={onNavigate} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function NavigationLink({ item, pathname, onNavigate }: { item: NavigationItem; pathname: string; onNavigate: () => void }) {
  const isActive = item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`);
  const className = `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
    isActive
      ? "bg-emerald-100 text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-100"
      : "text-stone-700 hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800"
  }`;
  const content = (
    <>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/70 text-stone-600 dark:bg-stone-950/70 dark:text-stone-300">
        <NavIcon name={item.icon} />
      </span>
      {item.label}
    </>
  );

  return item.download ? (
    <a href={item.href} download onClick={onNavigate} className={className}>
      {content}
    </a>
  ) : (
    <Link href={item.href} onClick={onNavigate} aria-current={isActive ? "page" : undefined} className={className}>
      {content}
    </Link>
  );
}

function NavIcon({ name, className = "" }: { name: string; className?: string }) {
  const sharedProps = {
    "aria-hidden": true as const,
    className: `h-4 w-4 ${className}`,
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.8,
    viewBox: "0 0 24 24",
  };

  switch (name) {
    case "home":
      return <svg {...sharedProps}><path d="m3 10 9-7 9 7" /><path d="M5 9v12h14V9M9 21v-7h6v7" /></svg>;
    case "quiz":
      return <svg {...sharedProps}><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h3m-3 4 2 2 4-4" /></svg>;
    case "search":
      return <svg {...sharedProps}><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>;
    case "progress":
      return <svg {...sharedProps}><path d="M4 19V5m0 14h17" /><path d="m7 15 4-4 3 2 6-7" /></svg>;
    case "roadmap":
      return <svg {...sharedProps}><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z" /><path d="M9 3v15m6-12v15" /></svg>;
    case "guide":
      return <svg {...sharedProps}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z" /><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8m-8 4h6" /></svg>;
    case "code":
      return <svg {...sharedProps}><path d="m8 8-4 4 4 4m8-8 4 4-4 4m-3-11-2 14" /></svg>;
    case "data":
      return <svg {...sharedProps}><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></svg>;
    case "tools":
      return <svg {...sharedProps}><path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4L14 13l-3-3z" /><path d="m15 5 4-2 3 3-2 4" /></svg>;
    case "tasks":
      return <svg {...sharedProps}><path d="m4 6 2 2 3-3m3 2h8M4 13l2 2 3-3m3 2h8m-8 5h8" /></svg>;
    case "challenge":
      return <svg {...sharedProps}><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 1v4m-4 3h8m-6-3h4" /></svg>;
    case "profile":
      return <svg {...sharedProps}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>;
    case "settings":
      return <svg {...sharedProps}><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z" /></svg>;
    case "learn":
      return <svg {...sharedProps}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z" /><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8m-8 4h8" /></svg>;
    case "practice":
      return <svg {...sharedProps}><path d="M9 3h6m-5 0v6l-5.5 9.2A1.8 1.8 0 0 0 6 21h12a1.8 1.8 0 0 0 1.5-2.8L14 9V3" /><path d="M8 15h8" /></svg>;
    case "account":
      return <svg {...sharedProps}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>;
    case "confirmations":
      return <svg {...sharedProps}><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></svg>;
    case "chevron":
      return <svg {...sharedProps}><path d="m6 9 6 6 6-6" /></svg>;
    default:
      return null;
  }
}
