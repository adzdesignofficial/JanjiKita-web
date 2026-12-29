import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import Reveal from "../common/Reveal";

/**
 * Invitation mockup illustration for the hero.
 * Layered mint/green shapes with a gold sun echo the reference composition,
 * redrawn as an invitation-themed artwork (no copied assets).
 */
function InvitationArtwork() {
  return (
    <div
      className="relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-mint-200 via-[#e7f0e2] to-mint-100 shadow-[0_24px_60px_-24px_rgba(12,68,51,0.35)]"
      role="img"
      aria-label="Ilustrasi contoh undangan pernikahan dengan dua nama mempelai"
    >
      <svg viewBox="0 0 640 520" className="block h-auto w-full" aria-hidden="true">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cfe7d8" />
            <stop offset="100%" stopColor="#eef3e3" />
          </linearGradient>
        </defs>
        <rect width="640" height="520" fill="url(#sky)" />
        <circle cx="500" cy="105" r="52" fill="#e9a13b" />
        <path d="M0 330 L150 235 L265 320 L395 205 L520 305 L640 240 L640 520 L0 520 Z" fill="#7fb49c" />
        <path d="M0 405 L130 320 L250 400 L380 305 L510 405 L640 340 L640 520 L0 520 Z" fill="#176a4e" />
      </svg>

      <div className="absolute inset-0 flex items-center justify-center p-6">
        <div className="w-64 rounded-t-[7rem] rounded-b-3xl border border-gold/60 bg-white/95 px-6 py-10 text-center shadow-xl sm:w-72">
          <Heart className="mx-auto h-5 w-5 text-pine-700" fill="currentColor" aria-hidden />
          <p className="mt-4 text-[11px] font-semibold tracking-[0.25em] text-pine-700 uppercase">
            Undangan Pernikahan
          </p>
          <p className="mt-5 font-serif text-3xl leading-tight text-ink">
            Aisyah
            <span className="mx-1 text-gold">&amp;</span>
            Ahmad
          </p>
          <p className="mt-4 text-xs tracking-wide text-ink-soft">
            Minggu, 12 · 12 · 2027
          </p>
          <span className="mx-auto mt-6 block h-px w-16 bg-gold" aria-hidden="true" />
          <p className="mt-5 text-[11px] text-ink-soft italic">
            Contoh tampilan undangan
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section id="atas" className="scroll-mt-20">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:py-24">
        <Reveal>
          <div>
            <p className="inline-flex rounded-full bg-mint-100 px-3.5 py-1.5 text-xs font-semibold text-pine-800">
              Baru · Undangan Digital Gratis
            </p>
            <h1 className="mt-6 text-4xl leading-[1.08] font-bold tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Buat Setiap Momen Tak Terlupakan
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-ink-soft">
              JanjiKita membantu Anda membuat undangan pernikahan yang
              indah dalam satu tempat — foto, musik, lokasi, dan ucapan
              tamu menjadi satu tautan yang mudah dibagikan.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/template"
                className="rounded-2xl bg-pine-700 px-6 py-3.5 font-medium text-white shadow-sm transition hover:bg-pine-800"
              >
                Jelajahi Template
              </Link>
              <a
                href="#fitur"
                className="rounded-2xl bg-mist px-6 py-3.5 font-medium text-ink transition hover:bg-mint-100"
              >
                Lihat Cara Kerja
              </a>
            </div>
            <p className="mt-5 text-sm text-ink-soft">
              Gratis untuk memulai. Tanpa kartu kredit.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.12}>
          <InvitationArtwork />
        </Reveal>
      </div>
    </section>
  );
}
