"use client";

import { m, useReducedMotion } from "motion/react";
import { MOTION_SPRING } from "./MotionPrimitives";

interface AnimatedIconProps {
  active?: boolean;
  hovered?: boolean;
  className?: string;
}

/**
 * Restrained Lucide-matched animated icons inspired by pqoqubbw/icons.
 * Exact 24x24 viewBox & 1.75 strokeWeight; GPU-only micro-motion on hover/active.
 */
export function AnimatedGridIcon({ active, hovered, className }: AnimatedIconProps) {
  const prefersReduced = useReducedMotion();
  const engaged = !prefersReduced && Boolean(hovered || active);

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <m.rect
        width="7"
        height="7"
        x="3"
        y="3"
        rx="1"
        animate={engaged ? { scale: 1.04 } : { scale: 1 }}
        transition={MOTION_SPRING.popover}
        style={{ transformOrigin: "6.5px 6.5px" }}
      />
      <m.rect
        width="7"
        height="7"
        x="14"
        y="3"
        rx="1"
        animate={engaged ? { scale: 0.94 } : { scale: 1 }}
        transition={{ ...MOTION_SPRING.popover, delay: 0.03 }}
        style={{ transformOrigin: "17.5px 6.5px" }}
      />
      <m.rect
        width="7"
        height="7"
        x="14"
        y="14"
        rx="1"
        animate={engaged ? { scale: 1.04 } : { scale: 1 }}
        transition={{ ...MOTION_SPRING.popover, delay: 0.05 }}
        style={{ transformOrigin: "17.5px 17.5px" }}
      />
      <m.rect
        width="7"
        height="7"
        x="3"
        y="14"
        rx="1"
        animate={engaged ? { scale: 0.94 } : { scale: 1 }}
        transition={{ ...MOTION_SPRING.popover, delay: 0.02 }}
        style={{ transformOrigin: "6.5px 17.5px" }}
      />
    </svg>
  );
}

export function AnimatedPackageIcon({ active, hovered, className }: AnimatedIconProps) {
  const prefersReduced = useReducedMotion();
  const engaged = !prefersReduced && Boolean(hovered || active);

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <m.g
        animate={engaged ? { y: -1 } : { y: 0 }}
        transition={MOTION_SPRING.popover}
      >
        <path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" />
        <path d="M12 22V12" />
        <polyline points="3.29 7 12 12 20.71 7" />
        <path d="m7.5 4.27 9 5.15" />
      </m.g>
    </svg>
  );
}

export function AnimatedLandmarkIcon({ active, hovered, className }: AnimatedIconProps) {
  const prefersReduced = useReducedMotion();
  const engaged = !prefersReduced && Boolean(hovered || active);

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <line x1="3" x2="21" y1="22" y2="22" />
      <line x1="6" x2="6" y1="18" y2="11" />
      <line x1="10" x2="10" y1="18" y2="11" />
      <line x1="14" x2="14" y1="18" y2="11" />
      <line x1="18" x2="18" y1="18" y2="11" />
      <m.polygon
        points="12 2 20 7 4 7"
        animate={engaged ? { y: -1 } : { y: 0 }}
        transition={MOTION_SPRING.popover}
      />
    </svg>
  );
}

export function AnimatedHistoryIcon({ active, hovered, className }: AnimatedIconProps) {
  const prefersReduced = useReducedMotion();
  const engaged = !prefersReduced && Boolean(hovered || active);

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M16 22h2a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <circle cx="8" cy="16" r="6" />
      <m.path
        d="M9.5 17.5 8 16.25V14"
        animate={engaged ? { rotate: 24 } : { rotate: 0 }}
        transition={MOTION_SPRING.popover}
        style={{ transformOrigin: "8px 16px" }}
      />
    </svg>
  );
}

export function AnimatedBellIcon({ hovered, className }: AnimatedIconProps) {
  const prefersReduced = useReducedMotion();

  return (
    <m.svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      animate={
        !prefersReduced && hovered
          ? { rotate: [0, -10, 8, -4, 0] }
          : { rotate: 0 }
      }
      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
      style={{ transformOrigin: "12px 4px" }}
    >
      <path d="M10.268 21a2 2 0 0 0 3.464 0" />
      <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
    </m.svg>
  );
}

export function AnimatedDownloadIcon({ hovered, className }: AnimatedIconProps) {
  const prefersReduced = useReducedMotion();

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <m.g
        animate={!prefersReduced && hovered ? { y: 1.8 } : { y: 0 }}
        transition={MOTION_SPRING.popover}
      >
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" x2="12" y1="15" y2="3" />
      </m.g>
    </svg>
  );
}
