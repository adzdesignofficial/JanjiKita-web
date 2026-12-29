import { useEffect, useState } from "react";

/**
 * Shared countdown hook (native JavaScript, no library needed).
 * Returns the remaining time until `targetISO`, clamped at zero.
 */
export default function useCountdown(targetISO) {
  const calculate = () => {
    const diff = Math.max(0, new Date(targetISO).getTime() - Date.now());
    return {
      days: Math.floor(diff / 86_400_000),
      hours: Math.floor(diff / 3_600_000) % 24,
      minutes: Math.floor(diff / 60_000) % 60,
      seconds: Math.floor(diff / 1_000) % 60,
    };
  };

  const [timeLeft, setTimeLeft] = useState(calculate);

  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(calculate()), 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetISO]);

  return timeLeft;
}
