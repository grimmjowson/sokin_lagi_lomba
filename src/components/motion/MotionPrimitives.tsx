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
 * Centralized motion tokens derived from the CRM Dashboard V10 reference
 * and refined for Netto's Operate-mode financial dashboard (impeccable + unslop).
 */
export const MOTION_EASE = {
  /** Confident exponential ease-out for entrances and chart reveals */
  out: [0.16, 1, 0.3, 1] as const,
  /** Faster deceleration for exits so navigation never feels sluggish */
  exit: [0.4, 0, 1, 1] as const,
};

export const MOTION_SPRING = {
  /** Crisp shared-element sliding indicator (sidebar nav & filter pills) */
  pill: {
    type: "spring" as const,
    stiffness: 430,
    damping: 34,
    mass: 0.78,
  },
  /** Responsive dialog & modal spring (non-bouncy, interruptible) */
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
  viewEnter: 0.24,
  viewExit: 0.11,
  section: 0.26,
  chartBar: 0.42,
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
 * Signature "Editorial Optical Resolve" view transition:
 * Subtle upward glide + bounded 3px de-blur on enter, crisp fast fade on exit.
 * Preserves pure opacity transition when prefers-reduced-motion is active.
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
      initial={{ opacity: 0, y: 8, filter: "blur(3px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{
        opacity: 0,
        y: -4,
        filter: "blur(2px)",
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

interface StaggerSectionProps {
  children: ReactNode;
  index?: number;
  className?: string;
}

/**
 * Top-to-bottom dashboard block cascade with capped stagger (<= 180ms)
 * so Operate-mode dashboards stay snappy on repeated tab visits.
 */
export function StaggerSection({
  children,
  index = 0,
  className,
}: StaggerSectionProps) {
  const prefersReduced = useReducedMotion();
  const delay = Math.min(index * 0.045, 0.18);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <m.div
      initial={{ opacity: 0, y: 8 }}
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
      transition={
        prefersReduced
          ? { duration: 0.01 }
          : MOTION_SPRING.pill
      }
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
 * Interruptible height/opacity reveal with chevron rotation and reduced-motion support.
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
