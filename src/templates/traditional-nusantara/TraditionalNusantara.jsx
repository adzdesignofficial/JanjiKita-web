import { MapPin, MessageCircle } from "lucide-react";
import useCountdown from "../../hooks/useCountdown";
import { formatDateLong, mapsDirectionsUrl, whatsappUrl } from "../../utils/format";
import { GalleryTile, MonogramPhoto } from "../shared/PhotoPlaceholder";
import TemplateReveal from "../shared/Reveal";
import OpeningScreen from "../shared/OpeningScreen";
import TickNumber from "../shared/TickNumber";

const brown = "#5b3a1e";
const terra = "#b4662a";
const muted = "#8a6a44";

const Fade = (props) => <TemplateReveal preset="fade" {...props} />;

/** Batik-inspired kawung pattern band (original SVG pattern). */
function BatikBand({ id, dark = false }) {
  return (
    <svg viewBox="0 0 1200 56" preserveAspectRatio="none" className="block h-12 w-full" aria-hidden="true">
      <defs>
        <pattern id={id} width="56" height="56" patternUnits="userSpaceOnUse">
          <g fill="none" stroke={dark ? "#e8cfa3" : "#b4662a"} strokeWidth="2">
            <circle cx="28" cy="0" r="20" />
            <circle cx="28" cy="56" r="20" />
            <circle cx="0" cy="28" r="20" />
            <circle cx="56" cy="28" r="20" />
            <circle cx="28" cy="28" r="9" fill={dark ? "#e8cfa3" : "#b4662a"} stroke="none" opacity="0.55" />
          </g>
        </pattern>
      </defs>
      <rect width="1200" height="56" fill={dark ? "#4a2d15" : "#f3e3c8"} />
      <rect width="1200" height="56" fill={`url(#${id})`} />
    </svg>
  );
}

function DiamondDivider() {
  return (
    <div className="flex items-center justify-center gap-2" aria-hidden="true">
      <span className="h-px w-16 bg-[#b4662a]/50" />
      <span className="h-2.5 w-2.5 rotate-45" style={{ backgroundColor: terra }} />
      <span className="h-2.5 w-2.5 rotate-45 border" style={{ borderColor: terra }} />
      <span className="h-2.5 w-2.5 rotate-45" style={{ backgroundColor: terra }} />
      <span className="h-px w-16 bg-[#b4662a]/50" />
    </div>
  );
}

function Title({ eyebrow, text }) {
  return (
    <div className="text-center">
      <p className="text-xs font-semibold tracking-[0.4em] uppercase" style={{ color: terra }}>{eyebrow}</p>
      <h2 className="mt-3 font-serif text-3xl sm:text-4xl" style={{ color: brown }}>{text}</h2>
      <div className="mt-5"><DiamondDivider /></div>
    </div>
  );
}

export default function TraditionalNusantara({ data, guestName }) {
  const { couple, events, loveStory, gallery, closing, whatsapp } = data;
  const countdown = useCountdown(events[0].dateISO);
  const units = [
    [countdown.days, "Hari"],
    [countdown.hours, "Jam"],
    [countdown.minutes, "Menit"],
    [countdown.seconds, "Detik"],
  ];

  return (
    <div className="relative min-h-screen bg-[#faf3e7] text-[#5b3a1e]">
      <OpeningScreen variant="nusantara" bride={couple.bride.nickname} groom={couple.groom.nickname} dateLabel={formatDateLong(events[0].dateISO)} eyebrow={data.invitationTitle || undefined} guestName={guestName} />
      <BatikBand id="kawung-top" dark />

      {/* Cover */}
      <header className="px-5 py-16 text-center sm:py-20">
        <p className="text-xs font-semibold tracking-[0.4em] uppercase" style={{ color: terra }}>{data.invitationTitle || "Undangan Pernikahan"}</p>
        <Fade className="mt-8">
          <h1 className="font-serif text-4xl leading-tight break-words sm:text-6xl" style={{ color: brown }}>
            {couple.bride.nickname}{" "}
            <span className="mx-1 text-2xl align-middle sm:text-3xl" style={{ color: terra }}>&amp;</span>{" "}
            {couple.groom.nickname}
          </h1>
        </Fade>
        <div className="mx-auto mt-8 max-w-sm overflow-hidden rounded-t-[8rem] rounded-b-2xl border-4 border-[#e8cfa3] shadow-lg">
          <MonogramPhoto initials={`${couple.bride.initials}${couple.groom.initials}`} photoUrl={couple.coverPhotoUrl} gradient="linear-gradient(160deg,#f3e3c8,#d9a05f)" className="aspect-[3/4] w-full" textClass="text-[#5b3a1e]" />
        </div>
        <p className="mt-8 font-semibold tracking-widest" style={{ color: terra }}>{formatDateLong(events[0].dateISO)}</p>
        <p className="mx-auto mt-4 max-w-md leading-8" style={{ color: muted }}>
          Dengan segala kerendahan hati, kami mengundang Bapak/Ibu/Saudara/i
          untuk hadir dalam acara pernikahan kami.
        </p>
      </header>

      <BatikBand id="kawung-mid" />

      {/* Couple */}
      <section className="px-5 py-16 sm:py-20">
        <Title eyebrow="Mempelai" text="Dua Insan, Satu Ikatan" />
        <div className="mx-auto mt-12 grid max-w-3xl gap-12 text-center sm:grid-cols-2">
          {[couple.bride, couple.groom].map((person) => (
            <Fade key={person.fullName}>
              <div className="relative mx-auto w-44 overflow-hidden rounded-t-[6rem] rounded-b-xl border-4 border-[#e8cfa3]">
                <MonogramPhoto initials={person.initials} photoUrl={person.photoUrl} gradient="linear-gradient(160deg,#f7ead9,#e0b47e)" className="aspect-[3/4] w-full" textClass="text-[#5b3a1e]" />
              </div>
              <h3 className="mt-6 font-serif text-2xl" style={{ color: brown }}>{person.fullName}</h3>
              <p className="mx-auto mt-3 max-w-xs text-sm leading-6" style={{ color: muted }}>{person.parents}</p>
            </Fade>
          ))}
        </div>
      </section>

      {/* Countdown */}
      <Fade className="px-5 pb-16">
        <div className="mx-auto max-w-2xl rounded-2xl px-6 py-10 text-center shadow-lg" style={{ backgroundColor: "#4a2d15" }}>
          <p className="text-xs font-semibold tracking-[0.4em] text-[#e8cfa3] uppercase">Menuju Hari Bahagia</p>
          <div className="mt-7 grid grid-cols-4 gap-3">
            {units.map(([value, label]) => (
              <div key={label} className="rounded-xl border border-[#e8cfa3]/40 py-4">
                <p className="font-serif text-3xl text-[#f7ead9] sm:text-4xl"><TickNumber value={value} /></p>
                <p className="mt-1 text-[11px] tracking-[0.25em] text-[#e8cfa3] uppercase">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </Fade>

      {/* Events */}
      <section className="px-5 pb-16 sm:pb-20">
        <Title eyebrow="Waktu &amp; Tempat" text="Rangkaian Acara" />
        <div className="mx-auto mt-12 grid max-w-4xl gap-6 sm:grid-cols-2">
          {events.map((event) => (
            <Fade key={event.id}>
              <article className="relative h-full overflow-hidden rounded-2xl border-2 border-[#e8cfa3] bg-white/70 p-8 text-center">
                <span className="absolute top-0 left-0 h-10 w-10 border-b-4 border-l-4 rounded-br-2xl" style={{ borderColor: terra }} aria-hidden="true" />
                <span className="absolute right-0 bottom-0 h-10 w-10 border-t-4 border-r-4 rounded-tl-2xl" style={{ borderColor: terra }} aria-hidden="true" />
                <h3 className="font-serif text-2xl" style={{ color: brown }}>{event.title}</h3>
                <p className="mt-3 font-semibold" style={{ color: terra }}>{formatDateLong(event.dateISO)}</p>
                <p className="mt-1 text-sm" style={{ color: muted }}>{event.timeLabel}</p>
                <p className="mx-auto mt-5 max-w-xs leading-7">
                  <span className="font-semibold">{event.venue}</span>
                  <br /><span style={{ color: muted }}>{event.address}</span>
                </p>
                <a
                  href={mapsDirectionsUrl(event)}
                  target="_blank" rel="noreferrer"
                  className="mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
                  style={{ backgroundColor: terra }}
                >
                  <MapPin className="h-4 w-4" aria-hidden /> Buka Peta
                </a>
              </article>
            </Fade>
          ))}
        </div>
      </section>

      <BatikBand id="kawung-mid2" />

      {/* Story */}
      <section className="px-5 py-16 sm:py-20">
        <Title eyebrow="Kisah Kami" text="Perjalanan yang Menyatukan" />
        <div className="mx-auto mt-14 max-w-2xl space-y-2">
          {loveStory.map((item, i) => (
            <Fade key={item.year}>
              <div className={`flex gap-5 ${i % 2 ? "sm:flex-row-reverse sm:text-right" : ""}`}>
                <div className="flex flex-col items-center">
                  <span className="flex h-12 w-12 shrink-0 rotate-45 items-center justify-center rounded-md text-white" style={{ backgroundColor: terra }}>
                    <span className="-rotate-45 text-[10px] font-bold">{item.year.slice(2)}</span>
                  </span>
                  {i < loveStory.length - 1 && <span className="mt-2 w-px flex-1 bg-[#b4662a]/40" aria-hidden="true" />}
                </div>
                <div className="pb-10">
                  <p className="text-sm font-semibold tracking-widest" style={{ color: terra }}>{item.year}</p>
                  <h3 className="mt-1 font-serif text-xl" style={{ color: brown }}>{item.title}</h3>
                  <p className="mt-2 leading-7" style={{ color: muted }}>{item.text}</p>
                </div>
              </div>
            </Fade>
          ))}
        </div>
      </section>

      {/* Gallery */}
      <section className="px-5 pb-16 sm:pb-20">
        <Title eyebrow="Galeri" text="Kenangan Bersama" />
        <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-3">
          {gallery.map((item) => (
            <Fade key={item.caption}>
              <div className="rounded-xl border-4 border-[#e8cfa3] bg-white p-1.5">
                <GalleryTile item={item} className="aspect-square w-full rounded-lg" />
              </div>
            </Fade>
          ))}
        </div>
      </section>

      {/* Closing */}
      <Fade className="px-5 pb-16 text-center">
        <DiamondDivider />
        <p className="mx-auto mt-8 max-w-lg leading-8" style={{ color: muted }}>{closing}</p>
        <p className="mt-8 font-serif text-3xl" style={{ color: brown }}>
          {couple.bride.nickname} &amp; {couple.groom.nickname}
        </p>
        <a
          href={whatsappUrl(whatsapp)}
          target="_blank" rel="noreferrer"
          className="mt-8 inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold text-white shadow transition hover:opacity-90"
          style={{ backgroundColor: terra }}
        >
          <MessageCircle className="h-4 w-4" aria-hidden /> Hubungi via WhatsApp
        </a>
      </Fade>

      <BatikBand id="kawung-bottom" dark />
    </div>
  );
}
