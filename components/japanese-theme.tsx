"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

type SakuraPetal = {
  id: number;
  left: number;
  duration: number;
  delay: number;
  size: number;
  drift: number;
};

type SakuraPetalStyle = CSSProperties & { "--drift": string };

export function Sakura({ count = 18 }: { count?: number }) {
  const [petals, setPetals] = useState<SakuraPetal[]>([]);
  const reducedMotion = useReducedMotion();
  const petalCount = Math.max(0, Math.min(18, count));

  useEffect(() => {
    if (reducedMotion) return;
    setPetals(Array.from({ length: petalCount }, (_, id) => ({
      id,
      left: Math.random() * 100,
      duration: 9 + Math.random() * 10,
      delay: -Math.random() * 18,
      size: 8 + Math.random() * 10,
      drift: -60 + Math.random() * 200,
    })));
  }, [petalCount, reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {petals.map((petal) => {
        const style: SakuraPetalStyle = {
          left: `${petal.left}%`,
          width: `clamp(8px, calc(${petal.size}px + 0.25vw), 22px)`,
          height: `clamp(6px, calc(${petal.size * 0.75}px + 0.2vw), 18px)`,
          animationDuration: `${petal.duration}s`,
          animationDelay: `${petal.delay}s`,
          "--drift": `${petal.drift / 14.4}vw`,
        };
        return <span key={petal.id} className="sakura-petal absolute top-0" style={style} />;
      })}
    </div>
  );
}

export function Enso({ delay = 0, opacity = 1, className = "" }: { delay?: number; opacity?: number; className?: string }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 200 200"
      fill="none"
      className={`pointer-events-none text-[color:var(--primary)] ${className}`}
      initial={reducedMotion ? false : { opacity: 0 }}
      whileInView={{ opacity }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: reducedMotion ? 0 : 2.2, delay: reducedMotion ? 0 : delay, ease: [0.65, 0, 0.35, 1] }}
    >
      <motion.path
        d="M 150 40 C 190 80, 180 160, 110 175 C 45 188, 15 120, 35 75 C 55 30, 115 18, 145 45"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
        initial={reducedMotion ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: reducedMotion ? 0 : 2.2, delay: reducedMotion ? 0 : delay, ease: [0.65, 0, 0.35, 1] }}
      />
    </motion.svg>
  );
}

export function KanjiScroll({ text = "道場", className = "" }: { text?: string; className?: string }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none select-none font-jp text-[9rem] leading-none text-[color:var(--primary)] opacity-[0.07] [writing-mode:vertical-rl] ${className}`}
      initial={reducedMotion ? false : { opacity: 0, y: -30 }}
      whileInView={{ opacity: 0.07, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: reducedMotion ? 0 : 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      {text}
    </motion.div>
  );
}

export function Hanko({ text = "修行", className = "", delay = 0.4, opacity = 1 }: { text?: string; className?: string; delay?: number; opacity?: number }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none flex h-14 w-14 items-center justify-center rounded-md border-2 border-[color:var(--vermilion)] font-jp text-sm font-bold text-[color:var(--vermilion)] [writing-mode:vertical-rl] ${className}`}
      initial={reducedMotion ? false : { scale: 2.2, rotate: -20, opacity: 0 }}
      whileInView={{ scale: 1, rotate: -8, opacity }}
      viewport={{ once: true, margin: "-80px" }}
      transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 14, delay }}
    >
      {text}
    </motion.div>
  );
}

export function Torii({ className = "" }: { className?: string }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 240 200"
      fill="currentColor"
      className={`pointer-events-none text-[color:var(--vermilion)] opacity-[0.15] ${className}`}
      initial={reducedMotion ? false : { y: 60, opacity: 0 }}
      whileInView={{ y: 0, opacity: 0.15 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: reducedMotion ? 0 : 1.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <path d="M0 22 Q120 0 240 22 L236 40 Q120 22 4 40 Z" />
      <rect x="20" y="58" width="200" height="12" />
      <rect x="112" y="40" width="16" height="22" />
      <rect x="48" y="36" width="18" height="164" />
      <rect x="174" y="36" width="18" height="164" />
    </motion.svg>
  );
}

export function DojoHall({ className = "" }: { className?: string }) {
  const reducedMotion = useReducedMotion();
  const strokeProps = {
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 3,
  };
  const pieces = [
    { d: "M28 66 Q200 -8 372 66", delay: 0 },
    { d: "M28 68 Q200 92 372 68", delay: 0.15 },
    { d: "M48 120 Q200 60 352 120", delay: 0.3 },
    { d: "M48 122 Q200 145 352 122", delay: 0.45 },
    { d: "M48 122 H352", delay: 0.6 },
    { d: "M80 122 V232 M140 122 V232 M200 122 V232 M260 122 V232 M320 122 V232", delay: 0.75 },
    { d: "M88 150 H132 M88 180 H132 M148 150 H192 M148 180 H192 M208 150 H252 M208 180 H252 M268 150 H312 M268 180 H312", delay: 1 },
    { d: "M52 232 H348 M36 248 H364", delay: 1.25 },
  ];

  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 400 260"
      className={`pointer-events-none text-[color:var(--primary)] ${className}`}
      initial={reducedMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      variants={{ hidden: {}, visible: {} }}
    >
      {pieces.map((piece) => (
        <motion.path
          key={piece.d}
          d={piece.d}
          {...strokeProps}
          initial={reducedMotion ? false : { pathLength: 0, opacity: 0.3 }}
          whileInView={{ pathLength: 1, opacity: 0.7 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: reducedMotion ? 0 : 1.6, delay: reducedMotion ? 0 : piece.delay }}
        />
      ))}
      <motion.circle
        cx="200"
        cy="37"
        r="5"
        fill="currentColor"
        initial={reducedMotion ? false : { scale: 0, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 14, delay: 1.45 }}
      />
    </motion.svg>
  );
}

export function Lantern({ delay = 0, kanji = "礼", className = "", opacity = 1 }: { delay?: number; kanji?: string; className?: string; opacity?: number }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none flex flex-col items-center ${className}`}
      initial={reducedMotion ? false : { opacity: 0, y: -12 }}
      whileInView={{ opacity, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: reducedMotion ? 0 : 0.8, delay: reducedMotion ? 0 : delay }}
    >
      <span className="h-10 w-px bg-[color:var(--primary)]" />
      <span className="h-2 w-8 rounded-t-full bg-[color:var(--primary)]" />
      <span className="relative flex h-20 w-14 items-center justify-center rounded-[45%] bg-[color:var(--vermilion)] text-2xl text-[color:var(--foreground)] shadow-[0_0_40px_color-mix(in_oklab,var(--vermilion)_70%,transparent)] animate-sway">
        <span className="absolute inset-x-1 top-5 h-px bg-white/20" />
        <span className="absolute inset-x-1 bottom-5 h-px bg-white/20" />
        <span className="font-jp">{kanji}</span>
      </span>
      <span className="h-2 w-8 rounded-b-full bg-[color:var(--primary)]" />
    </motion.div>
  );
}

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reducedMotion ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: reducedMotion ? 0 : 0.8, delay: reducedMotion ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function ShojiIntro() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setVisible(true);
    const timeout = window.setTimeout(() => setVisible(false), 2000);
    return () => window.clearTimeout(timeout);
  }, []);

  if (!visible) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center overflow-hidden">
      <motion.div
        className="shoji absolute inset-y-0 left-0 w-1/2 border-r-4 border-[color:var(--primary)] bg-[color:var(--plum-deep)]"
        initial={{ x: 0 }}
        animate={{ x: "-100%" }}
        transition={{ duration: 1.2, delay: 0.7, ease: [0.76, 0, 0.24, 1] }}
      >
        <motion.span
          className="absolute inset-0 grid place-items-center font-display text-4xl font-semibold tracking-[0.16em] text-[color:var(--primary)] sm:text-6xl md:text-8xl"
          initial={{ opacity: 1, scale: 1 }}
          animate={{ opacity: 0, scale: 1.4 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          DATA
        </motion.span>
      </motion.div>
      <motion.div
        className="shoji absolute inset-y-0 right-0 w-1/2 border-l-4 border-[color:var(--primary)] bg-[color:var(--plum-deep)]"
        initial={{ x: 0 }}
        animate={{ x: "100%" }}
        transition={{ duration: 1.2, delay: 0.7, ease: [0.76, 0, 0.24, 1] }}
      >
        <motion.span
          className="absolute inset-0 grid place-items-center font-display text-4xl font-semibold tracking-[0.16em] text-[color:var(--primary)] sm:text-6xl md:text-8xl"
          initial={{ opacity: 1, scale: 1 }}
          animate={{ opacity: 0, scale: 1.4 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          DOJO
        </motion.span>
      </motion.div>
    </div>
  );
}

export function HeroBackdrop({ fadeEdges = true }: { fadeEdges?: boolean }) {
  return (
    <div aria-hidden="true" className="hero-backdrop pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <div className="grain absolute inset-0 bg-gradient-hero" />
      <div className={`shoji absolute inset-0 opacity-30 ${fadeEdges ? "[mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]" : ""}`} />
      <div className="seigaiha absolute inset-x-0 bottom-0 h-20 opacity-50 [mask-image:linear-gradient(to_top,black,transparent)]" />
      <Sakura count={17} />
    </div>
  );
}

export function HeroOrnaments() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <KanjiScroll className="hero-kanji absolute hidden xl:block" />
      <Enso delay={0.2} opacity={0.25} className="hero-enso absolute hidden lg:block" />
      <Hanko text="入門" opacity={0.8} className="hero-hanko absolute hidden rotate-[-8deg] lg:flex" />
    </div>
  );
}

export function HeroDecorations() {
  return (
    <>
      <HeroBackdrop />
      <HeroOrnaments />
    </>
  );
}
