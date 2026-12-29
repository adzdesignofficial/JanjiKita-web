import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Flower2, Heart } from "lucide-react";

/**
 * Animated opening screen shown when a guest opens an invitation.
 * Each template passes a `variant`; the exit motion differs per variant:
 *   classic    -> gentle fade        floral     -> slides up like a curtain
 *   minimalist -> slides left        nusantara  -> gentle fade
 *   islamic    -> soft scale fade    cinematic  -> dramatic rise & fade
 * The guest taps "Buka Undangan" to reveal the invitation.
 */

const VARIANTS = {
  classic: {
    exit: { opacity: 0 },
    transition: { duration: 0.65, ease: "easeInOut" },
    container: "bg-[#fdfaf3] text-[#4a3f28]",
    eyebrow: "text-[#b08d3f]",
    names: "font-serif text-[#3d2f14]",
    rule: "bg-[#b08d3f]",
    button: "border border-[#b08d3f] text-[#8a6d2f] hover:bg-[#b08d3f] hover:text-white",
  },
  floral: {
    exit: { y: "-100%" },
    transition: { duration: 0.75, ease: [0.76, 0, 0.24, 1] },
    container: "bg-gradient-to-b from-[#fff0f4] to-[#fde3ec] text-[#7c3049]",
    eyebrow: "text-pink-400",
    names: "font-serif italic text-[#7c3049]",
    rule: "bg-pink-300",
    button: "bg-pink-400 text-white shadow-lg shadow-pink-200 hover:bg-pink-500",
  },
  minimalist: {
    exit: { x: "-100%" },
    transition: { duration: 0.65, ease: [0.76, 0, 0.24, 1] },
    container: "bg-[#fbfaf7] text-[#1c1a15]",
    eyebrow: "text-[#a39a89]",
    names: "font-bold tracking-tight text-[#1c1a15]",
    rule: "bg-[#1c1a15]",
    button: "bg-[#1c1a15] text-white hover:bg-black",
  },
  nusantara: {
    exit: { opacity: 0 },
    transition: { duration: 0.65, ease: "easeInOut" },
    container: "bg-[#faf3e7] text-[#5b3a1e]",
    eyebrow: "text-[#b4662a]",
    names: "font-serif text-[#5b3a1e]",
    rule: "bg-[#b4662a]",
    button: "bg-[#b4662a] text-white hover:opacity-90",
  },
  islamic: {
    exit: { opacity: 0, scale: 1.05 },
    transition: { duration: 0.75, ease: "easeInOut" },
    container: "bg-[#0b3d2a] text-[#f5edd8]",
    eyebrow: "text-[#c9a24b]",
    names: "font-serif text-[#f5edd8]",
    rule: "bg-[#c9a24b]",
    button: "border border-[#c9a24b] text-[#e5cf96] hover:bg-[#c9a24b] hover:text-[#0b3d2a]",
  },
  cinematic: {
    exit: { y: "-55%", opacity: 0, scale: 1.04 },
    transition: { duration: 0.85, ease: [0.76, 0, 0.24, 1] },
    container: "bg-[#0e0f12] text-[#ece9e2]",
    eyebrow: "text-[#c8a15a]",
    names: "font-black uppercase tracking-tight text-white",
    rule: "bg-[#c8a15a]",
    button: "bg-[#c8a15a] text-black hover:bg-[#dcbd82]",
  },
};

function FloralPetals() {
  const petals = [
    { left: "12%", delay: 0, size: 18 },
    { left: "30%", delay: 1.6, size: 13 },
    { left: "66%", delay: 0.8, size: 16 },
    { left: "84%", delay: 2.4, size: 20 },
  ];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {petals.map((petal, i) => (
        <motion.span
          key={i}
          className="absolute rounded-tl-full rounded-br-full bg-pink-300/60"
          style={{ left: petal.left, width: petal.size, height: petal.size * 1.5 }}
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: ["-5vh", "105vh"], opacity: [0, 0.9, 0.9, 0], rotate: [0, 150] }}
          transition={{ duration: 9, delay: petal.delay, repeat: Infinity, ease: "linear" }}
        />
      ))}
    </div>
  );
}

function IslamicStars() {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
      <motion.svg
        viewBox="0 0 200 200"
        className="h-[420px] w-[420px] opacity-25"
        animate={{ rotate: 360 }}
        transition={{ duration: 140, repeat: Infinity, ease: "linear" }}
      >
        <g fill="none" stroke="#c9a24b" strokeWidth="1">
          <path d="M100 8 L118 82 L192 100 L118 118 L100 192 L82 118 L8 100 L82 82 Z" />
          <circle cx="100" cy="100" r="58" />
          <path d="M100 42 L112 88 L158 100 L112 112 L100 158 L88 112 L42 100 L88 88 Z" />
        </g>
      </motion.svg>
    </div>
  );
}

export default function OpeningScreen({ variant = "classic", bride, groom, dateLabel, eyebrow, guestName }) {
  const [opened, setOpened] = useState(false);
  const reduceMotion = useReducedMotion();
  const styles = VARIANTS[variant] || VARIANTS.classic;
  // Islamic invitations are traditionally titled "Walimatul Ursy";
  // any template may override this via the editor's cover-title field.
  const eyebrowText = eyebrow || (variant === "islamic" ? "Walimatul Ursy" : "Undangan Pernikahan");

  // Lock page scroll while the opening screen is showing.
  useEffect(() => {
    if (opened) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [opened]);

  return (
    <AnimatePresence>
      {!opened && (
        <motion.div
          className={`absolute inset-x-0 top-0 z-40 flex h-[100dvh] min-h-[480px] items-center justify-center overflow-hidden px-6 ${styles.container}`}
          exit={reduceMotion ? { opacity: 0 } : styles.exit}
          transition={reduceMotion ? { duration: 0.01 } : styles.transition}
          role="dialog"
          aria-label="Sampul undangan"
        >
          {variant === "floral" && !reduceMotion && <FloralPetals />}
          {variant === "islamic" && !reduceMotion && <IslamicStars />}
          {variant === "cinematic" && (
            <>
              <span className="absolute inset-x-0 top-0 h-14 bg-black/80" aria-hidden="true" />
              <span className="absolute inset-x-0 bottom-0 h-14 bg-black/80" aria-hidden="true" />
            </>
          )}
          {variant === "nusantara" && (
            <>
              <span className="absolute inset-x-0 top-0 h-3 bg-[#b4662a]" aria-hidden="true" />
              <span className="absolute inset-x-0 bottom-0 h-3 bg-[#b4662a]" aria-hidden="true" />
            </>
          )}

          <motion.div
            className="relative max-w-md text-center"
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            {variant === "floral" ? (
              <Flower2 className="mx-auto h-8 w-8 text-pink-400" aria-hidden />
            ) : (
              <Heart
                className={`mx-auto h-6 w-6 ${variant === "classic" ? "text-[#b08d3f]" : variant === "islamic" || variant === "cinematic" ? "text-[#c9a24b]" : variant === "nusantara" ? "text-[#b4662a]" : "text-[#1c1a15]"}`}
                fill="currentColor"
                aria-hidden
              />
            )}
            <p className={`mt-5 text-xs font-semibold tracking-[0.35em] uppercase ${styles.eyebrow}`}>
              {eyebrowText}
            </p>
            <p className={`mt-5 text-4xl leading-tight break-words sm:text-5xl ${styles.names}`}>
              {bride} <span className="mx-1 opacity-70">&amp;</span> {groom}
            </p>
            <span className={`mx-auto mt-6 block h-px w-16 ${styles.rule}`} aria-hidden="true" />
            {dateLabel && <p className="mt-5 text-sm tracking-widest opacity-80">{dateLabel}</p>}
            <p className="mt-8 text-sm opacity-70">
              {guestName ? (
                <>
                  Kepada Yth.
                  <br />
                  <span className="text-base font-semibold opacity-100">{guestName}</span>
                </>
              ) : (
                <>
                  Kepada Yth. Bapak/Ibu/Saudara/i
                  <br />
                  Tamu Undangan
                </>
              )}
            </p>
            <motion.button
              type="button"
              onClick={() => setOpened(true)}
              whileTap={reduceMotion ? undefined : { scale: 0.96 }}
              className={`mt-8 inline-flex items-center gap-2 rounded-full px-7 py-3 font-medium transition ${styles.button}`}
            >
              <Heart className="h-4 w-4" fill="currentColor" aria-hidden />
              Buka Undangan
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
