import { motion, useReducedMotion } from "motion/react";

/**
 * Shared scroll-reveal for invitation templates (Phase 6 animation system).
 *
 * Each template passes its preset here; the registry's `animationPreset`
 * metadata uses the same keys. All presets respect reduced-motion.
 */
const PRESETS = {
  fade: {
    initial: { opacity: 0, y: 24 },
    duration: 0.65,
  },
  petals: {
    initial: { opacity: 0, y: 24 },
    duration: 0.65,
  },
  slide: {
    initial: { opacity: 0, x: -28 },
    duration: 0.55,
  },
  "scale-fade": {
    initial: { opacity: 0, scale: 0.96, y: 12 },
    duration: 0.7,
  },
  "dramatic-fade": {
    initial: { opacity: 0, y: 44, scale: 1.015 },
    duration: 0.85,
  },
};

export default function TemplateReveal({ children, className, preset = "fade", delay = 0 }) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const config = PRESETS[preset] || PRESETS.fade;

  return (
    <motion.div
      className={className}
      initial={config.initial}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: config.duration, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
