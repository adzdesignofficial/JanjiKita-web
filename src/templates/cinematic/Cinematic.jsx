import { useRef } from "react";
import { MapPin, MessageCircle } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import useCountdown from "../../hooks/useCountdown";
import { formatDateLong, mapsDirectionsUrl, whatsappUrl } from "../../utils/format";
import { GalleryTile, MonogramPhoto } from "../shared/PhotoPlaceholder";
import TemplateReveal from "../shared/Reveal";
import OpeningScreen from "../shared/OpeningScreen";
import TickNumber from "../shared/TickNumber";

const Fade = (props) => <TemplateReveal preset="dramatic-fade" {...props} />;

function Eyebrow({ children }) {
  return (
    <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.45em] text-[#c8a15a] uppercase">
      <span className="h-px w-10 bg-[#c8a15a]" aria-hidden="true" />
      {children}
    </p>
  );
}

export default function Cinematic({ data, guestName }) {
  const { couple, events, loveStory, gallery, closing, whatsapp } = data;
  const countdown = useCountdown(events[0].dateISO);

  // Cover parallax: background drifts slower than the title while scrolling.
  const reduceMotion = useReducedMotion();
  const headerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: headerRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const units = [
    [countdown.days, "Hari"],
    [countdown.hours, "Jam"],
    [countdown.minutes, "Menit"],
    [countdown.seconds, "Detik"],
  ];

  return (
    <div className="relative min-h-screen bg-[#0e0f12] text-[#ece9e2]">
      <OpeningScreen variant="cinematic" bride={couple.bride.nickname} groom={couple.groom.nickname} dateLabel={formatDateLong(events[0].dateISO)} eyebrow={data.invitationTitle || undefined} guestName={guestName} />
      {/* Cover — full-bleed "title card" */}
      <header ref={headerRef} className="relative flex min-h-svh items-end overflow-hidden">
        <motion.div
          className="absolute inset-x-0 -inset-y-16"
          style={{
            background: "linear-gradient(115deg,#1b202a 0%,#2c313d 45%,#57452a 100%)",
            y: reduceMotion ? undefined : bgY,
          }}
          aria-hidden="true"
        />
        <MonogramPhoto
          initials={`${couple.bride.initials}${couple.groom.initials}`}
          photoUrl={couple.coverPhotoUrl}
          gradient="linear-gradient(115deg,transparent,#00000055)"
          className="absolute inset-0 opacity-60"
          textClass="text-white/25 text-[10rem]"
        />
        <div className="absolute inset-x-0 top-0 h-16 bg-black/70" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-black/70" aria-hidden="true" />
        <motion.div
          className="relative mx-auto w-full max-w-5xl px-5 pt-32 pb-28 sm:px-8"
          style={{ opacity: reduceMotion ? undefined : contentOpacity }}
        >
          <Eyebrow>{data.invitationTitle || "Undangan Pernikahan"}</Eyebrow>
          <Fade className="mt-6">
            <h1 className="text-5xl leading-[0.95] font-black tracking-tight break-words uppercase sm:text-8xl">
              {couple.bride.nickname}{" "}
              <span className="mx-1 text-[#c8a15a] sm:mx-3">&amp;</span>{" "}
              {couple.groom.nickname}
            </h1>
          </Fade>
          <p className="mt-6 text-lg tracking-[0.25em] text-white/70 uppercase">
            {formatDateLong(events[0].dateISO)}
          </p>
          <p className="mt-8 max-w-xl text-lg leading-8 text-white/75">
            Sebuah kisah akan mencapai babak barunya. Kami mengundang Anda
            untuk hadir dan menjadi bagian dari setiap adegannya.
          </p>
        </motion.div>
      </header>

      {/* Couple — alternating "scenes" */}
      <section className="mx-auto max-w-5xl px-5 py-20 sm:px-8 sm:py-28">
        <Eyebrow>Para Mempelai</Eyebrow>
        <div className="mt-14 space-y-24">
          {[couple.bride, couple.groom].map((person, i) => (
            <Fade key={person.fullName}>
              <div className={`grid items-center gap-8 sm:grid-cols-2 ${i ? "sm:[direction:rtl]" : ""}`}>
                <div className="relative overflow-hidden sm:aspect-[4/3]" style={{ aspectRatio: i ? "" : undefined }}>
                  <div className="relative">
                    <span className="absolute top-0 left-0 z-10 bg-black/70 px-3 py-1 text-xs tracking-[0.3em] text-[#c8a15a] uppercase">
                      {i === 0 ? "Scene 01 — Mempelai Wanita" : "Scene 02 — Mempelai Pria"}
                    </span>
                    <MonogramPhoto
                      initials={person.initials}
                      photoUrl={person.photoUrl}
                      gradient={i ? "linear-gradient(135deg,#3a3f4c,#14161b)" : "linear-gradient(135deg,#57452a,#201a12)"}
                      className="aspect-[4/3] w-full sm:aspect-auto sm:h-72"
                      textClass="text-white/30 text-7xl"
                    />
                  </div>
                </div>
                <div className="[direction:ltr]">
                  <h2 className="text-3xl font-bold tracking-tight uppercase sm:text-4xl">{person.fullName}</h2>
                  <p className="mt-4 max-w-md leading-8 text-white/65">{person.parents}</p>
                </div>
              </div>
            </Fade>
          ))}
        </div>
      </section>

      {/* Countdown */}
      <Fade className="border-y border-white/10 bg-black/40 px-5 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-semibold tracking-[0.45em] text-[#c8a15a] uppercase">Countdown to the Premiere</p>
          <div className="mt-10 grid grid-cols-4 gap-2 sm:gap-4">
            {units.map(([value, label]) => (
              <div key={label} className="border border-white/15 py-6">
                <p className="text-4xl font-black sm:text-6xl"><TickNumber value={value} /></p>
                <p className="mt-2 text-[11px] tracking-[0.35em] text-white/50 uppercase">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </Fade>

      {/* Events — full-bleed blocks */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <Eyebrow>Waktu &amp; Tempat</Eyebrow>
          <h2 className="mt-4 text-4xl font-black tracking-tight uppercase sm:text-5xl">Dua Adegan, Satu Hari</h2>
        </div>
        <div className="mt-12 space-y-6">
          {events.map((event, i) => (
            <Fade key={event.id}>
              <article
                className="relative overflow-hidden"
                style={{
                  background: i
                    ? "linear-gradient(100deg,#14161b 0%,#2c313d 70%,#3a3f4c 100%)"
                    : "linear-gradient(100deg,#201a12 0%,#57452a 70%,#6e5836 100%)",
                }}
              >
                <div className="mx-auto grid max-w-5xl items-center gap-6 px-5 py-12 sm:grid-cols-[auto_1fr_auto] sm:px-8">
                  <p className="text-7xl font-black text-white/15 sm:text-8xl" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <div>
                    <p className="text-xs tracking-[0.4em] text-[#c8a15a] uppercase">
                      {event.timeLabel}
                    </p>
                    <h3 className="mt-2 text-3xl font-bold tracking-tight uppercase">{event.title}</h3>
                    <p className="mt-3 font-medium">{formatDateLong(event.dateISO)}</p>
                    <p className="mt-1 leading-7 text-white/70">
                      {event.venue} — {event.address}
                    </p>
                  </div>
                  <a
                    href={mapsDirectionsUrl(event)}
                    target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-2 border border-white/40 px-5 py-3 text-sm font-semibold tracking-widest uppercase transition hover:bg-white hover:text-black"
                  >
                    <MapPin className="h-4 w-4" aria-hidden /> Rute
                  </a>
                </div>
              </article>
            </Fade>
          ))}
        </div>
      </section>

      {/* Story */}
      <section className="mx-auto max-w-5xl px-5 pb-20 sm:px-8 sm:pb-28">
        <Eyebrow>Kilasan Kisah</Eyebrow>
        <div className="mt-12 space-y-0">
          {loveStory.map((item, i) => (
            <Fade key={item.year}>
              <div className={`grid gap-4 border-t border-white/10 py-10 sm:grid-cols-[160px_1fr] ${i === loveStory.length - 1 ? "border-b" : ""}`}>
                <p className="text-4xl font-black text-[#c8a15a]">{item.year}</p>
                <div>
                  <h3 className="text-2xl font-bold tracking-tight uppercase">{item.title}</h3>
                  <p className="mt-3 max-w-2xl leading-8 text-white/65">{item.text}</p>
                </div>
              </div>
            </Fade>
          ))}
        </div>
      </section>

      {/* Gallery — film strip */}
      <section className="pb-20 sm:pb-28">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <Eyebrow>Galeri</Eyebrow>
          <h2 className="mt-4 text-4xl font-black tracking-tight uppercase">Reel Kenangan</h2>
        </div>
        <div className="mt-10 overflow-x-auto bg-black py-5">
          <div className="flex w-max gap-3 px-5 sm:px-8">
            {gallery.map((item, i) => (
              <div key={item.caption} className="relative shrink-0">
                <span className="absolute -top-1 left-2 z-10 text-[10px] tracking-widest text-white/60" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}A
                </span>
                <GalleryTile item={item} className="h-56 w-72 sm:h-64 sm:w-96" iconClassName="text-white/50" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing */}
      <Fade className="border-t border-white/10 px-5 py-20 text-center sm:py-24">
        <p className="mx-auto max-w-xl leading-8 text-white/70">{closing}</p>
        <p className="mt-10 text-4xl font-black tracking-tight uppercase sm:text-5xl">
          {couple.bride.nickname} <span className="text-[#c8a15a]">&amp;</span> {couple.groom.nickname}
        </p>
        <p className="mt-3 text-xs tracking-[0.45em] text-white/40 uppercase">12 · 12 · 2027 — Jakarta</p>
        <a
          href={whatsappUrl(whatsapp)}
          target="_blank" rel="noreferrer"
          className="mt-10 inline-flex items-center gap-2 bg-[#c8a15a] px-7 py-3.5 font-semibold tracking-widest text-black uppercase transition hover:bg-[#dcbd82]"
        >
          <MessageCircle className="h-4 w-4" aria-hidden /> Hubungi via WhatsApp
        </a>
      </Fade>
    </div>
  );
}
