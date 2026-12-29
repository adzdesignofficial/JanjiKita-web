import { motion, useReducedMotion } from "motion/react";

/**
 * Countdown digit micro-animation: the number softly ticks in whenever
 * its value changes (most visibly each second). Inherits font styles
 * from the surrounding countdown box.
 */
export default function TickNumber({ value }) {
  const reduceMotion = useReducedMotion();
  const text = String(value).padStart(2, "0");

  if (reduceMotion) {
    return <span>{text}</span>;
  }

  return (
    <motion.span
      key={text}
      className="inline-block"
      initial={{ opacity: 0.3, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      {text}
    </motion.span>
  );
}
