"use client";

import { useEffect, useState } from "react";
import NumberFlow from "@number-flow/react";
import { useReducedMotion } from "motion/react";

const FLOW_TRANSFORM_TIMING: EffectTiming = {
  duration: 680,
  easing: "cubic-bezier(0.16, 1, 0.3, 1)",
};

const FLOW_SPIN_TIMING: EffectTiming = {
  duration: 680,
  easing: "cubic-bezier(0.16, 1, 0.3, 1)",
};

const FLOW_OPACITY_TIMING: EffectTiming = {
  duration: 240,
  easing: "ease-out",
};

/**
 * Delays transitioning from 0 -> target value on mount so every view entry
 * produces the signature domino left-to-right count-up wave.
 */
function useStaggeredCountTarget(
  target: number,
  delayMs: number,
  countFromZero: boolean
): number {
  const prefersReduced = useReducedMotion();
  const shouldRollFromZero = countFromZero && !prefersReduced;
  const [released, setReleased] = useState(!shouldRollFromZero);

  useEffect(() => {
    if (!shouldRollFromZero || released) return;
    const timer = window.setTimeout(() => {
      setReleased(true);
    }, Math.max(20, delayMs));
    return () => window.clearTimeout(timer);
  }, [shouldRollFromZero, released, delayMs]);

  return released ? target : 0;
}

interface RollingCompactJutaProps {
  value: number;
  withPlus?: boolean;
  delayMs?: number;
  countFromZero?: boolean;
  className?: string;
}

/**
 * Fintech rolling-digit display powered by @number-flow/react (barvian/number-flow).
 * Counts up from 0 on mount with domino stagger, then rolls smoothly on every live update.
 */
export function RollingCompactJuta({
  value,
  withPlus = false,
  delayMs = 160,
  countFromZero = true,
  className,
}: RollingCompactJutaProps) {
  const abs = Math.abs(value);
  const isNegative = value < 0;
  const signPrefix = isNegative ? "-Rp" : withPlus && value > 0 ? "+Rp" : "Rp";
  const isMillions = abs >= 1_000_000;
  const targetNumeric = isMillions
    ? Number((abs / 1_000_000).toFixed(2))
    : Math.round(abs);
  const activeValue = useStaggeredCountTarget(
    targetNumeric,
    delayMs,
    countFromZero
  );

  if (isMillions) {
    return (
      <NumberFlow
        value={activeValue}
        locales="id-ID"
        prefix={signPrefix}
        suffix=" Jt"
        format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
        transformTiming={FLOW_TRANSFORM_TIMING}
        spinTiming={FLOW_SPIN_TIMING}
        opacityTiming={FLOW_OPACITY_TIMING}
        respectMotionPreference
        className={className}
      />
    );
  }

  return (
    <NumberFlow
      value={activeValue}
      locales="id-ID"
      prefix={signPrefix}
      format={{ maximumFractionDigits: 0 }}
      transformTiming={FLOW_TRANSFORM_TIMING}
      spinTiming={FLOW_SPIN_TIMING}
      opacityTiming={FLOW_OPACITY_TIMING}
      respectMotionPreference
      className={className}
    />
  );
}

interface RollingRupiahProps {
  value: number;
  withPlus?: boolean;
  delayMs?: number;
  countFromZero?: boolean;
  className?: string;
}

export function RollingRupiah({
  value,
  withPlus = false,
  delayMs = 200,
  countFromZero = true,
  className,
}: RollingRupiahProps) {
  const abs = Math.round(Math.abs(value));
  const isNegative = value < 0;
  const signPrefix = isNegative ? "-Rp" : withPlus && value > 0 ? "+Rp" : "Rp";
  const activeValue = useStaggeredCountTarget(abs, delayMs, countFromZero);

  return (
    <NumberFlow
      value={activeValue}
      locales="id-ID"
      prefix={signPrefix}
      format={{ maximumFractionDigits: 0 }}
      transformTiming={FLOW_TRANSFORM_TIMING}
      spinTiming={FLOW_SPIN_TIMING}
      opacityTiming={FLOW_OPACITY_TIMING}
      respectMotionPreference
      className={className}
    />
  );
}

interface RollingPercentProps {
  value: number;
  prefix?: string;
  delayMs?: number;
  countFromZero?: boolean;
  className?: string;
}

export function RollingPercent({
  value,
  prefix = "+",
  delayMs = 280,
  countFromZero = true,
  className,
}: RollingPercentProps) {
  const targetNumeric = Number(value.toFixed(1));
  const activeValue = useStaggeredCountTarget(
    targetNumeric,
    delayMs,
    countFromZero
  );

  return (
    <NumberFlow
      value={activeValue}
      locales="id-ID"
      prefix={prefix}
      suffix="%"
      format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
      transformTiming={FLOW_TRANSFORM_TIMING}
      spinTiming={FLOW_SPIN_TIMING}
      opacityTiming={FLOW_OPACITY_TIMING}
      respectMotionPreference
      className={className}
    />
  );
}
