import { MapPin, MessageCircle } from "lucide-react";
import useCountdown from "../../hooks/useCountdown";
import { formatDateLong, mapsDirectionsUrl, whatsappUrl } from "../../utils/format";
import { GalleryTile, MonogramPhoto } from "../shared/PhotoPlaceholder";
import TemplateReveal from "../shared/Reveal";
import OpeningScreen from "../shared/OpeningScreen";
import TickNumber from "../shared/TickNumber";

const gold = "#c9a24b";
const goldSoft = "#e5cf96";
const cream = "#f5edd8";

const Fade = (props) => <TemplateReveal preset="scale-fade" {...props} />;

/** Subtle eight-pointed star geometric pattern (original SVG). */
function StarPattern({ id }) {
  return (
    <svg className="absolute inset-0 h-full w-full opacity-[0.12]" aria-hidden="true">
      <defs>
        <pattern id={id} width="72" height="72" patternUnits="userSpaceOnUse">
          <g fill="none" stroke={goldSoft} strokeWidth="1.2">
            <path d="M36 6 L44 28 L66 36 L44 44 L36 66 L28 44 L6 36 L28 28 Z" />
            <circle cx="36" cy="36" r="7" />
            <path d="M0 0 L14 14 M72 0 L58 14 M0 72 L14 58 M72 72 L58 58" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

function StarDivider() {
  return (
    <svg viewBox="0 0 240 24" className="mx-auto h-6 w-60" aria-hidden="true">
      <g fill="none" stroke={gold} strokeWidth="1.3">
        <path d="M6 12h84M150 12h84" />
        <path d="M120 2 L124 8 L130 12 L124 16 L120 22 L116 16 L110 12 L116 8 Z" fill={gold} stroke="none" />
        <circle cx="100" cy="12" r="2" fill={gold} stroke="none" />
        <circle cx="140" cy="12" r="2" fill={gold} stroke="none" />
      </g>
    </svg>
  );
}

function ArchFrame({ children, className = "" }) {
  return (
    <div className={`relative ${className}`}>
      <div className="absolute -inset-2 rounded-t-[9rem] rounded-b-2xl border" style={{ borderColor: `${gold}88` }} aria-hidden="true" />
      <div className="relative overflow-hidden rounded-t-[9rem] rounded-b-2xl border-2" style={{ borderColor: gold }}>
        {children}
      </div>
    </div>
  );
}

export default function IslamicElegance({ data, guestName }) {
  const { couple, events, loveStory, gallery, quote, closing, whatsapp } = data;
  const countdown = useCountdown(events[0].dateISO);
  const units = [
    [countdown.days, "Hari"],
    [countdown.hours, "Jam"],
    [countdown.minutes, "Menit"],
    [countdown.seconds, "Detik"],
  ];

  return (
    <div className="relative min-h-screen bg-[#0b3d2a] text-[#f5edd8]">
      <OpeningScreen variant="islamic" bride={couple.bride.nickname} groom={couple.groom.nickname} dateLabel={formatDateLong(events[0].dateISO)} eyebrow={data.invitationTitle || undefined} guestName={guestName} />
      {/* Cover */}
      <header className="relative overflow-hidden px-5 py-20 text-center sm:py-24">
        <StarPattern id="islamic-cover" />
        <div className="relative mx-auto max-w-xl">
          <p className="text-2xl" style={{ color: goldSoft }} lang="ar" dir="rtl">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>
          <p className="mt-3 text-xs tracking-[0.4em] uppercase" style={{ color: gold }}>{data.invitationTitle || "Walimatul Ursy"}</p>
          <Fade className="mt-10">
            <ArchFrame className="mx-auto w-60">
              <MonogramPhoto initials={`${couple.bride.initials}${couple.groom.initials}`} photoUrl={couple.coverPhotoUrl} gradient="linear-gradient(170deg,#14543a,#0b3d2a)" className="aspect-[3/4] w-full" textClass="text-[#e5cf96]" />
            </ArchFrame>
          </Fade>
          <h1 className="mt-10 font-serif text-4xl leading-tight break-words sm:text-6xl">
            {couple.bride.nickname}{" "}
            <span className="mx-1 text-2xl align-middle sm:text-3xl" style={{ color: gold }}>&amp;</span>{" "}
            {couple.groom.nickname}
          </h1>
          <p className="mt-5 tracking-[0.3em]" style={{ color: goldSoft }}>{formatDateLong(events[0].dateISO)}</p>
        </div>
      </header>

      {/* Quote */}
      <Fade className="relative px-5 pb-4">
        <div className="mx-auto max-w-2xl border-y py-10 text-center" style={{ borderColor: `${gold}66` }}>
          <StarDivider />
          <p className="mx-auto mt-6 max-w-xl font-serif leading-9 italic" style={{ color: cream }}>{quote.text}</p>
          <p className="mt-4 text-sm tracking-widest" style={{ color: gold }}>{quote.source}</p>
          <div className="mt-6"><StarDivider /></div>
        </div>
      </Fade>

      {/* Couple */}
      <section className="relative px-5 py-16 sm:py-20">
        <StarPattern id="islamic-couple" />
        <div className="relative text-center">
          <p className="text-xs tracking-[0.4em] uppercase" style={{ color: gold }}>Mempelai</p>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl">Dua Nama, Satu Takdir</h2>
        </div>
        <div className="relative mx-auto mt-12 grid max-w-3xl gap-12 text-center sm:grid-cols-2">
          {[couple.bride, couple.groom].map((person) => (
            <Fade key={person.fullName}>
              <ArchFrame className="mx-auto w-48">
                <MonogramPhoto initials={person.initials} photoUrl={person.photoUrl} gradient="linear-gradient(170deg,#176a4e,#0d4a34)" className="aspect-[3/4] w-full" textClass="text-[#e5cf96]" />
              </ArchFrame>
              <h3 className="mt-7 font-serif text-2xl">{person.fullName}</h3>
              <p className="mx-auto mt-3 max-w-xs text-sm leading-6 text-[#cfe3d6]">{person.parents}</p>
            </Fade>
          ))}
        </div>
      </section>

      {/* Countdown */}
      <Fade className="px-5 pb-16">
        <div className="mx-auto grid max-w-2xl grid-cols-4 gap-3">
          {units.map(([value, label]) => (
            <div key={label} className="rounded-t-[2.5rem] rounded-b-xl border py-6 text-center" style={{ borderColor: gold, backgroundColor: "#0d4a34" }}>
              <p className="font-serif text-3xl sm:text-4xl" style={{ color: goldSoft }}><TickNumber value={value} /></p>
              <p className="mt-1 text-[11px] tracking-[0.3em] text-[#cfe3d6] uppercase">{label}</p>
            </div>
          ))}
        </div>
      </Fade>

      {/* Events */}
      <section className="relative px-5 pb-16 sm:pb-20">
        <div className="relative text-center">
          <p className="text-xs tracking-[0.4em] uppercase" style={{ color: gold }}>Waktu &amp; Tempat</p>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl">Rangkaian Acara</h2>
          <div className="mt-5"><StarDivider /></div>
        </div>
        <div className="relative mx-auto mt-12 grid max-w-4xl gap-6 sm:grid-cols-2">
          {events.map((event) => (
            <Fade key={event.id}>
              <article className="h-full rounded-t-[3rem] rounded-b-2xl border-2 bg-[#0d4a34]/70 p-8 text-center" style={{ borderColor: gold }}>
                <h3 className="font-serif text-2xl" style={{ color: goldSoft }}>{event.title}</h3>
                <p className="mt-3 tracking-widest" style={{ color: gold }}>{formatDateLong(event.dateISO)}</p>
                <p className="mt-1 text-sm text-[#cfe3d6]">{event.timeLabel}</p>
                <p className="mx-auto mt-5 max-w-xs leading-7">
                  <span className="font-semibold">{event.venue}</span>
                  <br /><span className="text-sm text-[#cfe3d6]">{event.address}</span>
                </p>
                <p className="mx-auto mt-3 max-w-xs text-sm text-[#cfe3d6]">{event.description}</p>
                <a
                  href={mapsDirectionsUrl(event)}
                  target="_blank" rel="noreferrer"
                  className="mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition hover:opacity-90"
                  style={{ backgroundColor: gold, color: "#0b3d2a" }}
                >
                  <MapPin className="h-4 w-4" aria-hidden /> Buka Peta
                </a>
              </article>
            </Fade>
          ))}
        </div>
      </section>

      {/* Story */}
      <section className="relative px-5 pb-16 sm:pb-20">
        <StarPattern id="islamic-story" />
        <div className="relative mx-auto max-w-2xl text-center">
          <p className="text-xs tracking-[0.4em] uppercase" style={{ color: gold }}>Kisah Kami</p>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl">Perjalanan Menuju Ridha-Nya</h2>
        </div>
        <div className="relative mx-auto mt-12 grid max-w-4xl gap-6 sm:grid-cols-3">
          {loveStory.map((item) => (
            <Fade key={item.year}>
              <article className="h-full rounded-2xl border p-6 text-center" style={{ borderColor: `${gold}77`, backgroundColor: "#0d4a34cc" }}>
                <svg viewBox="0 0 24 24" className="mx-auto h-6 w-6" aria-hidden="true">
                  <path d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z" fill={gold} />
                </svg>
                <p className="mt-4 tracking-widest" style={{ color: gold }}>{item.year}</p>
                <h3 className="mt-2 font-serif text-xl">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-[#cfe3d6]">{item.text}</p>
              </article>
            </Fade>
          ))}
        </div>
      </section>

      {/* Gallery */}
      <section className="px-5 pb-16 sm:pb-20">
        <div className="text-center">
          <p className="text-xs tracking-[0.4em] uppercase" style={{ color: gold }}>Galeri</p>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl">Kenangan Indah</h2>
        </div>
        <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-3">
          {gallery.map((item) => (
            <Fade key={item.caption}>
              <div className="overflow-hidden rounded-t-[3rem] rounded-b-xl border" style={{ borderColor: `${gold}88` }}>
                <GalleryTile item={item} className="aspect-[4/5] w-full" />
              </div>
            </Fade>
          ))}
        </div>
      </section>

      {/* Closing */}
      <Fade className="relative overflow-hidden px-5 pb-24 text-center">
        <StarPattern id="islamic-closing" />
        <div className="relative">
          <StarDivider />
          <p className="mx-auto mt-8 max-w-lg leading-8 text-[#cfe3d6]">{closing}</p>
          <p className="mt-8 font-serif text-2xl italic" style={{ color: goldSoft }}>
            Wassalamu'alaikum Warahmatullahi Wabarakatuh
          </p>
          <p className="mt-6 font-serif text-4xl">
            {couple.bride.nickname} <span style={{ color: gold }}>&amp;</span> {couple.groom.nickname}
          </p>
          <a
            href={whatsappUrl(whatsapp)}
            target="_blank" rel="noreferrer"
            className="mt-8 inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold transition hover:opacity-90"
            style={{ backgroundColor: gold, color: "#0b3d2a" }}
          >
            <MessageCircle className="h-4 w-4" aria-hidden /> Hubungi via WhatsApp
          </a>
        </div>
      </Fade>
    </div>
  );
}
