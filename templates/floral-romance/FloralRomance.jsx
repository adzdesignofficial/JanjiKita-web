import { Flower2, MapPin, MessageCircle } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import useCountdown from "../../hooks/useCountdown";
import { formatDateLong, mapsDirectionsUrl, whatsappUrl } from "../../utils/format";
import { GalleryTile, MonogramPhoto } from "../shared/PhotoPlaceholder";
import TemplateReveal from "../shared/Reveal";
import OpeningScreen from "../shared/OpeningScreen";
import TickNumber from "../shared/TickNumber";

const ink = "#7c3049";

const Fade = (props) => <TemplateReveal preset="petals" {...props} />;

/** Gentle drifting petals — disabled for reduced-motion visitors. */
function Petals() {
  const reduce = useReducedMotion();
  if (reduce) return null;
  const petals = [
    { left: "8%", delay: 0, size: 22 },
    { left: "18%", delay: 2.2, size: 15 },
    { left: "72%", delay: 1.1, size: 18 },
    { left: "86%", delay: 3, size: 24 },
    { left: "55%", delay: 4, size: 13 },
  ];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {petals.map((petal, i) => (
        <motion.span
          key={i}
          className="absolute rounded-tl-full rounded-br-full bg-pink-300/50"
          style={{ left: petal.left, width: petal.size, height: petal.size * 1.5 }}
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: ["-5vh", "105vh"], opacity: [0, 0.9, 0.9, 0], rotate: [0, 160] }}
          transition={{ duration: 11, delay: petal.delay, repeat: Infinity, ease: "linear" }}
        />
      ))}
    </div>
  );
}

function Wave({ flip = false }) {
  return (
    <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className={`block h-10 w-full ${flip ? "rotate-180" : ""}`} aria-hidden="true">
      <path d="M0 30 C240 60 480 0 720 30 C960 60 1200 0 1440 30 L1440 60 L0 60 Z" fill="#fff7f9" />
    </svg>
  );
}

export default function FloralRomance({ data, guestName }) {
  const { couple, events, loveStory, gallery, closing, whatsapp } = data;
  const countdown = useCountdown(events[0].dateISO);
  const units = [
    [countdown.days, "Hari"],
    [countdown.hours, "Jam"],
    [countdown.minutes, "Menit"],
    [countdown.seconds, "Detik"],
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-[#fff5f7] via-[#fdf0f3] to-[#fff9fb] text-[#7c3049]">
      <OpeningScreen variant="floral" bride={couple.bride.nickname} groom={couple.groom.nickname} dateLabel={formatDateLong(events[0].dateISO)} eyebrow={data.invitationTitle || undefined} guestName={guestName} />
      {/* Cover */}
      <header className="relative px-5 pt-24 pb-10 text-center sm:pt-28">
        <Petals />
        <div className="relative mx-auto max-w-xl">
          <Flower2 className="mx-auto h-8 w-8 text-pink-400" aria-hidden />
          <p className="mt-4 text-xs font-semibold tracking-[0.35em] text-pink-400 uppercase">{data.invitationTitle || "Undangan Pernikahan"}</p>
          <h1 className="mt-6 font-serif text-4xl leading-tight break-words italic sm:text-6xl" style={{ color: ink }}>
            {couple.bride.nickname}{" "}
            <span className="mx-1 text-pink-300 not-italic">&amp;</span>{" "}
            {couple.groom.nickname}
          </h1>
          <p className="mt-5 tracking-widest text-[#a55c74]">{formatDateLong(events[0].dateISO)}</p>
          <div className="relative mx-auto mt-10 w-56 overflow-hidden rounded-t-[7rem] rounded-b-[2rem] border-4 border-white shadow-xl">
            <MonogramPhoto initials={`${couple.bride.initials}${couple.groom.initials}`} photoUrl={couple.coverPhotoUrl} gradient="linear-gradient(160deg,#f9d3de,#efa9bd)" className="aspect-[3/4] w-full" />
          </div>
          <p className="mx-auto mt-8 max-w-md leading-8 text-[#a55c74]">
            Dengan penuh cinta, kami mengundang Anda untuk merayakan hari
            istimewa bersama kami.
          </p>
        </div>
      </header>
      <Wave />

      {/* Couple */}
      <section className="bg-[#fff7f9] px-5 py-16 sm:py-20">
        <Fade className="text-center">
          <h2 className="font-serif text-3xl italic sm:text-4xl" style={{ color: ink }}>Mempelai Wanita &amp; Pria</h2>
        </Fade>
        <div className="mx-auto mt-12 grid max-w-3xl gap-12 text-center sm:grid-cols-2">
          {[couple.bride, couple.groom].map((person, i) => (
            <Fade key={person.fullName} className={i ? "sm:translate-y-8" : ""}>
              <div className="relative mx-auto w-40">
                <span className="absolute -inset-3 rounded-full border-2 border-dashed border-pink-200" aria-hidden="true" />
                <MonogramPhoto initials={person.initials} photoUrl={person.photoUrl} gradient={i ? "linear-gradient(160deg,#f9d3de,#efa9bd)" : "linear-gradient(160deg,#fde8ee,#f7c3d2)"} className="aspect-square w-full rounded-full border-4 border-white shadow-lg" />
                <Flower2 className="absolute -right-2 -bottom-2 h-7 w-7 rounded-full bg-white p-1 text-pink-400 shadow" aria-hidden />
              </div>
              <h3 className="mt-6 font-serif text-2xl italic" style={{ color: ink }}>{person.fullName}</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-[#a55c74]">{person.parents}</p>
            </Fade>
          ))}
        </div>
      </section>

      {/* Countdown */}
      <section className="relative bg-[#fff7f9] px-5 pb-20">
        <Fade className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.35em] text-pink-400 uppercase">
            Menghitung Hari Bahagia
          </p>
          <div className="mt-8 grid grid-cols-4 gap-3">
            {units.map(([value, label], i) => (
              <div
                key={label}
                className="rounded-[1.75rem] bg-white py-5 shadow-md shadow-pink-100"
                style={{ transform: `rotate(${i % 2 ? 2 : -2}deg)` }}
              >
                <p className="font-serif text-3xl italic sm:text-4xl" style={{ color: ink }}><TickNumber value={value} /></p>
                <p className="mt-1 text-[11px] tracking-[0.25em] text-pink-400 uppercase">{label}</p>
              </div>
            ))}
          </div>
        </Fade>
      </section>
      <div className="bg-[#fff7f9]"><Wave flip /></div>

      {/* Events */}
      <section className="px-5 py-16 sm:py-20">
        <Fade className="text-center">
          <h2 className="font-serif text-3xl italic sm:text-4xl" style={{ color: ink }}>Save the Date</h2>
          <p className="mt-3 text-[#a55c74]">Dua momen indah untuk dirayakan bersama</p>
        </Fade>
        <div className="mx-auto mt-12 grid max-w-4xl gap-6 sm:grid-cols-2">
          {events.map((event, i) => (
            <Fade key={event.id} className={i ? "sm:translate-y-6" : ""}>
              <article className="h-full rounded-[2rem] border border-pink-100 bg-white p-8 text-center shadow-lg shadow-pink-100/70">
                <Flower2 className="mx-auto h-6 w-6 text-pink-300" aria-hidden />
                <h3 className="mt-4 font-serif text-2xl italic" style={{ color: ink }}>{event.title}</h3>
                <p className="mt-3 font-semibold text-pink-500">{formatDateLong(event.dateISO)}</p>
                <p className="mt-1 text-sm text-[#a55c74]">{event.timeLabel}</p>
                <p className="mx-auto mt-5 max-w-xs leading-7">
                  <span className="font-semibold">{event.venue}</span>
                  <br /><span className="text-sm text-[#a55c74]">{event.address}</span>
                </p>
                <a
                  href={mapsDirectionsUrl(event)}
                  target="_blank" rel="noreferrer"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-pink-400 px-5 py-2.5 text-sm font-medium text-white shadow transition hover:bg-pink-500"
                >
                  <MapPin className="h-4 w-4" aria-hidden /> Buka Peta
                </a>
              </article>
            </Fade>
          ))}
        </div>
      </section>

      {/* Story + gallery */}
      <section className="px-5 py-16 sm:py-20">
        <Fade className="text-center">
          <h2 className="font-serif text-3xl italic sm:text-4xl" style={{ color: ink }}>Kisah Cinta Kami</h2>
        </Fade>
        <div className="mx-auto mt-14 grid max-w-4xl gap-10 sm:grid-cols-3">
          {loveStory.map((item, i) => (
            <Fade key={item.year} className={i === 1 ? "sm:translate-y-8" : ""}>
              <article className="rounded-[1.75rem] bg-white p-6 shadow-md shadow-pink-100" style={{ transform: `rotate(${i % 2 ? 1.5 : -1.5}deg)` }}>
                <p className="font-serif text-lg text-pink-400 italic">{item.year}</p>
                <h3 className="mt-2 font-serif text-xl italic" style={{ color: ink }}>{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-[#a55c74]">{item.text}</p>
              </article>
            </Fade>
          ))}
        </div>

        <div className="mx-auto mt-24 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-3">
          {gallery.map((item, i) => (
            <Fade key={item.caption} className={i % 3 === 1 ? "sm:translate-y-4" : ""}>
              <div className="rounded-2xl bg-white p-2 pb-3 shadow-md shadow-pink-100" style={{ transform: `rotate(${i % 2 ? 2 : -2}deg)` }}>
                <GalleryTile item={item} className="aspect-square w-full rounded-xl" iconClassName="text-white/70" />
              </div>
            </Fade>
          ))}
        </div>
      </section>

      {/* Closing */}
      <Fade className="px-5 pb-24 text-center">
        <Flower2 className="mx-auto h-8 w-8 text-pink-300" aria-hidden />
        <p className="mx-auto mt-6 max-w-lg leading-8 text-[#a55c74]">{closing}</p>
        <p className="mt-8 font-serif text-4xl italic" style={{ color: ink }}>
          {couple.bride.nickname} &amp; {couple.groom.nickname}
        </p>
        <a
          href={whatsappUrl(whatsapp)}
          target="_blank" rel="noreferrer"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-pink-400 px-6 py-3 font-medium text-white shadow transition hover:bg-pink-500"
        >
          <MessageCircle className="h-4 w-4" aria-hidden /> Sapa Kami via WhatsApp
        </a>
      </Fade>
    </div>
  );
}
