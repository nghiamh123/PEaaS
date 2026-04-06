"use client";

import { useRef, useEffect, type RefObject } from "react";
import { motion, useAnimate, useInView } from "framer-motion";

// ─── Text Reveal — animates each line's words up from behind a clip ───────────
interface TextRevealProps {
  text: string;         // Text to reveal
  tag?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
  delay?: number;       // Stagger delay in seconds
  duration?: number;
}

export function TextReveal({
  text,
  tag: Tag = "h1",
  className = "",
  delay = 0,
  duration = 0.9,
}: TextRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref as RefObject<Element>, { once: true, margin: "-10% 0px" });
  const words = text.split(" ");

  return (
    <Tag ref={ref as any} className={className} aria-label={text}>
      {words.map((word, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            overflow: "hidden",
            marginRight: "0.22em",
            verticalAlign: "bottom",
          }}
          aria-hidden="true"
        >
          <motion.span
            style={{ display: "inline-block" }}
            initial={{ y: "110%", opacity: 0, rotateZ: 3 }}
            animate={isInView ? { y: "0%", opacity: 1, rotateZ: 0 } : {}}
            transition={{
              duration,
              delay: delay + i * 0.06,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

// ─── Multi-line variant where each LINE is the unit ──────────────────────────
interface TextRevealLinesProps {
  lines: string[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  duration?: number;
}

export function TextRevealLines({
  lines,
  className = "",
  lineClassName = "",
  delay = 0,
  duration = 1,
}: TextRevealLinesProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref as RefObject<Element>, { once: true, margin: "-5% 0px" });

  return (
    <div ref={ref} className={className} aria-label={lines.join(" ")}>
      {lines.map((line, i) => (
        <div
          key={i}
          className="hero__headline-line"
          aria-hidden="true"
          style={{ overflow: "hidden" }}
        >
          <motion.span
            className={lineClassName}
            style={{ display: "block" }}
            initial={{ y: "105%", skewY: 2 }}
            animate={isInView ? { y: "0%", skewY: 0 } : {}}
            transition={{
              duration,
              delay: delay + i * 0.12,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {line}
          </motion.span>
        </div>
      ))}
    </div>
  );
}

// ─── Fade-up — generic utility ────────────────────────────────────────────────
interface FadeUpProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  duration?: number;
  distance?: number;
}

export function FadeUp({ children, delay = 0, className = "", duration = 0.7, distance = 24 }: FadeUpProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref as RefObject<Element>, { once: true, margin: "-5% 0px" });

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ y: distance, opacity: 0 }}
      animate={isInView ? { y: 0, opacity: 1 } : {}}
      transition={{ duration, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
