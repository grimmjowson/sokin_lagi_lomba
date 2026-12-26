"use client";

import NumberFlow from "@number-flow/react";

const FLOW_TRANSFORM_TIMING: EffectTiming = {
  duration: 460,
  easing: "cubic-bezier(0.16, 1, 0.3, 1)",
};

const FLOW_SPIN_TIMING: EffectTiming = {
  duration: 460,
  easing: "cubic-bezier(0.16, 1, 0.3, 1)",
};

const FLOW_OPACITY_TIMING: EffectTiming = {
  duration: 220,
  easing: "ease-out",
};

interface RollingCompactJutaProps {
  value: number;
  withPlus?: boolean;
  className?: string;
}

/**
 * Fintech rolling-digit display powered by @number-flow/react (barvian/number-flow).
 * Formats >= 1 Jt as "Rp8,01 Jt" and < 1 Jt as "Rp600.000", with native id-ID locale
 * and automatic prefers-reduced-motion respect.
 */
export function RollingCompactJuta({
  value,
  withPlus = false,
  className,
}: RollingCompactJutaProps) {
  const abs = Math.abs(value);
  const isNegative = value < 0;
  const signPrefix = isNegative ? "-Rp" : withPlus && value > 0 ? "+Rp" : "Rp";

  if (abs >= 1_000_000) {
    const jutaan = Number((abs / 1_000_000).toFixed(2));
    return (
      <NumberFlow
        value={jutaan}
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
      value={Math.round(abs)}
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
  className?: string;
}

export function RollingPercent({
  value,
  prefix = "+",
  className,
}: RollingPercentProps) {
  return (
    <NumberFlow
      value={Number(value.toFixed(1))}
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
