"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import {
  AnimatePresence,
  LazyMotion,
  MotionConfig,
  domAnimation,
  m,
  useReducedMotion,
} from "motion/react";

/**
 * Centralized motion tokens calibrated directly to the Glassy Dashboard V2 reference:
 * 4-beat progressive materialization (dissolve -> frosted shell cascade ->
 * domino 0-to-target rolling numbers -> sequential chart bar wave + -5px hover lift).
 */
export const MOTION_EASE = {
  /** Confident exponential ease-out for materialization & chart waves */
  out: [0.16, 1, 0.3, 1] as const,
  /** Fast, crisp exit dissolve when switching views */
  exit: [0.4, 0, 1, 1] as const,
};

export const MOTION_SPRING = {
  /** Shared-element sliding indicator (sidebar nav & filter pills) */
  pill: {
    type: "spring" as const,
    stiffness: 430,
    damping: 34,
    mass: 0.78,
  },
  /** Tactile card float on hover (whileHover y: -5) */
  hover: {
    type: "spring" as const,
    stiffness: 420,
    damping: 28,
    mass: 0.75,
  },
  /** Responsive dialog & modal spring */
  modal: {
    type: "spring" as const,
    stiffness: 390,
    damping: 32,
    mass: 0.85,
  },
  /** Snappy popover, dropdown & chart tooltip spring */
  popover: {
    type: "spring" as const,
    stiffness: 460,
    damping: 34,
    mass: 0.72,
  },
  /** Smooth off-canvas mobile navigation drawer */
  drawer: {
    type: "spring" as const,
    stiffness: 360,
    damping: 35,
    mass: 0.88,
  },
};

export const MOTION_DURATION = {
  fast: 0.14,
  viewEnter: 0.28,
  viewExit: 0.15,
  cardMaterialize: 0.48,
  section: 0.36,
  chartBar: 0.62,
};

export function AppMotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

interface OpticalViewProps {
  children: ReactNode;
  className?: string;
}

/**
 * Beat 0 -> Beat 1 View Transition:
 * Dissolves outgoing view softly (blur + micro scale down) and prepares
 * the incoming view for its diagonal frosted card materialization wave.
 */
export function OpticalView({ children, className }: OpticalViewProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <m.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: MOTION_DURATION.fast }}
        className={className}
      >
        {children}
      </m.div>
    );
  }

  return (
    <m.div
      initial={{ opacity: 0, scale: 0.99 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{
        opacity: 0,
        scale: 0.985,
        filter: "blur(6px)",
        transition: { duration: MOTION_DURATION.viewExit, ease: MOTION_EASE.exit },
      }}
      transition={{
        duration: MOTION_DURATION.viewEnter,
        ease: MOTION_EASE.out,
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}

interface MaterializeCardProps {
  children: ReactNode;
  index?: number;
  hoverLift?: boolean;
  veilTone?: "surface" | "dark";
  className?: string;
  onClick?: () => void;
  "data-tour"?: string;
  "aria-label"?: string;
}

/**
 * Signature Glassy Dashboard V2 Card Materialization:
 * 1. Enters in a diagonal left-to-right stagger (blur 8px -> 0, y 16 -> 0, scale 0.965 -> 1)
 * 2. Brief frosted veil overlay resolves smoothly into crisp card content
 * 3. Tactile whileHover y: -5 spring elevation matching the reference snippet
 */
export function MaterializeCard({
  children,
  index = 0,
  hoverLift = true,
  veilTone = "surface",
  className = "",
  onClick,
  "data-tour": dataTour,
  "aria-label": ariaLabel,
}: MaterializeCardProps) {
  const prefersReduced = useReducedMotion();
  const delay = Math.min(index * 0.075, 0.45);

  if (prefersReduced) {
    return (
      <div
        data-tour={dataTour}
        aria-label={ariaLabel}
        onClick={onClick}
        className={className}
      >
        {children}
      </div>
    );
  }

  return (
    <m.div
      data-tour={dataTour}
      aria-label={ariaLabel}
      onClick={onClick}
      initial={{ opacity: 0, y: 16, scale: 0.965, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      whileHover={hoverLift ? { y: -5 } : undefined}
      transition={{
        duration: MOTION_DURATION.cardMaterialize,
        delay,
        ease: MOTION_EASE.out,
        y: MOTION_SPRING.hover,
      }}
      className={`relative overflow-hidden ${className}`}
    >
      {children}
      <m.div
        aria-hidden="true"
        initial={{ opacity: 0.78 }}
        animate={{ opacity: 0 }}
        transition={{
          duration: 0.38,
          delay: delay + 0.08,
          ease: MOTION_EASE.out,
        }}
        className={`pointer-events-none absolute inset-0 rounded-[inherit] z-20 ${
          veilTone === "dark"
            ? "bg-gradient-to-br from-white/14 via-white/5 to-transparent backdrop-blur-[4px]"
            : "bg-gradient-to-br from-bg-surface/85 via-bg-subtle/60 to-bg-surface/35 backdrop-blur-[4px]"
        }`}
      />
    </m.div>
  );
}

interface StaggerSectionProps {
  children: ReactNode;
  index?: number;
  className?: string;
}

/**
 * Section container stagger wrapper for rows that contain multiple MaterializeCards.
 */
export function StaggerSection({
  children,
  index = 0,
  className,
}: StaggerSectionProps) {
  const prefersReduced = useReducedMotion();
  const delay = Math.min(index * 0.06, 0.24);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <m.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: MOTION_DURATION.section,
        delay,
        ease: MOTION_EASE.out,
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}

interface SlidingPillProps {
  layoutId: string;
  className: string;
}

/**
 * Shared-element active indicator pill for sidebar navigation and segmented filters.
 */
export function SlidingPill({ layoutId, className }: SlidingPillProps) {
  const prefersReduced = useReducedMotion();

  return (
    <m.span
      layoutId={layoutId}
      aria-hidden="true"
      transition={prefersReduced ? { duration: 0.01 } : MOTION_SPRING.pill}
      className={className}
    />
  );
}

interface AnimatedDisclosureProps {
  label: string;
  openLabel?: string;
  children: ReactNode;
  className?: string;
  triggerClassName?: string;
  contentClassName?: string;
  defaultOpen?: boolean;
}

/**
 * Smooth progressive-disclosure panel inspired by ibelick/motion-primitives.
 */
export function AnimatedDisclosure({
  label,
  openLabel,
  children,
  className,
  triggerClassName,
  contentClassName,
  defaultOpen = false,
}: AnimatedDisclosureProps) {
  const [open, setOpen] = useState(defaultOpen);
  const prefersReduced = useReducedMotion();

  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={
          triggerClassName ??
          "text-xs font-medium text-accent-primary-text hover:underline cursor-pointer inline-flex items-center gap-1"
        }
      >
        <span>{open && openLabel ? openLabel : label}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <m.div
            key="disclosure-panel"
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, height: 0, y: -4 }
            }
            animate={
              prefersReduced
                ? { opacity: 1 }
                : { opacity: 1, height: "auto", y: 0 }
            }
            exit={
              prefersReduced
                ? { opacity: 0, transition: { duration: 0.1 } }
                : {
                    opacity: 0,
                    height: 0,
                    y: -3,
                    transition: { duration: 0.16, ease: MOTION_EASE.exit },
                  }
            }
            transition={{
              duration: prefersReduced ? 0.12 : 0.22,
              ease: MOTION_EASE.out,
            }}
            className="overflow-hidden"
          >
            <div className={contentClassName}>{children}</div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
