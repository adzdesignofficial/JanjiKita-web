import { MapPin, MessageCircle } from "lucide-react";
import useCountdown from "../../hooks/useCountdown";
import { formatDateLong, mapsDirectionsUrl, whatsappUrl } from "../../utils/format";
import { GalleryTile, MonogramPhoto } from "../shared/PhotoPlaceholder";
import TemplateReveal from "../shared/Reveal";
import OpeningScreen from "../shared/OpeningScreen";
import TickNumber from "../shared/TickNumber";

const gold = "#b08d3f";
const serif = { fontFamily: "Georgia, 'Times New Roman', serif" };

const Fade = (props) => <TemplateReveal preset="fade" {...props} />;

function Flourish() {
  return (
    <svg viewBox="0 0 220 24" className="mx-auto h-5 w-52" aria-hidden="true">
      <g fill="none" stroke={gold} strokeWidth="1.4">
        <path d="M4 12h72M144 12h72" />
        <path d="M110 3l7 9-7 9-7-9z" fill={gold} stroke="none" />
        <circle cx="88" cy="12" r="2.4" fill={gold} stroke="none" />
        <circle cx="132" cy="12" r="2.4" fill={gold} stroke="none" />
      </g>
    </svg>
  );
}

function SectionTitle({ eyebrow, title }) {
  return (
    <div className="text-center">
      <p className="text-xs tracking-[0.35em] uppercase" style={{ color: gold }}>{eyebrow}</p>
      <h2 className="mt-3 text-3xl text-[#3d2f14] sm:text-4xl" style={serif}>{title}</h2>
      <div className="mt-5"><Flourish /></div>
    </div>
  );
}

export default function ClassicLuxury({ data, guestName }) {
  const { couple, events, loveStory, gallery, closing, whatsapp } = data;
  const countdown = useCountdown(events[0].dateISO);
  const units = [
    [countdown.days, "Hari"],
    [countdown.hours, "Jam"],
    [countdown.minutes, "Menit"],
    [countdown.seconds, "Detik"],
  ];

  return (
    <div className="relative min-h-screen bg-[#fdfaf3] text-[#4a3f28]">
      <OpeningScreen variant="classic" bride={couple.bride.nickname} groom={couple.groom.nickname} dateLabel={formatDateLong(events[0].dateISO)} eyebrow={data.invitationTitle || undefined} guestName={guestName} />
      <div className="mx-auto max-w-3xl border-x px-5 py-4" style={{ borderColor: "#e7d9b8" }}>
        {/* Cover */}
        <header className="relative overflow-hidden border px-6 py-20 text-center sm:py-24" style={{ borderColor: gold }}>
          <div className="pointer-events-none absolute inset-2 border" style={{ borderColor: "#e7d9b8" }} aria-hidden="true" />
          <p className="text-xs tracking-[0.4em] uppercase" style={{ color: gold }}>{data.invitationTitle || "Undangan Pernikahan"}</p>
          <Fade className="mt-8">
            <p className="text-4xl leading-snug break-words sm:text-5xl" style={serif}>
              {couple.bride.nickname}{" "}
              <span className="mx-1" style={{ color: gold }}>&amp;</span>{" "}
              {couple.groom.nickname}
            </p>
          </Fade>
          <p className="mt-6 text-sm tracking-widest text-[#7a6a45]">{formatDateLong(events[0].dateISO)}</p>
          <div className="mt-10"><Flourish /></div>
          <p className="mx-auto mt-10 max-w-md text-sm leading-7 text-[#7a6a45]">
            Dengan memohon rahmat dan ridha Allah SWT, kami mengundang
            Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami.
          </p>
        </header>

        {/* Couple */}
        <section className="px-2 py-16 sm:py-20">
          <SectionTitle eyebrow="Mempelai" title="Dua Hati, Satu Janji" />
          <div className="mt-12 grid gap-10 sm:grid-cols-2">
            {[couple.bride, couple.groom].map((person) => (
              <Fade key={person.fullName} className="text-center">
                <div className="relative mx-auto w-44 border p-2" style={{ borderColor: gold }}>
                  <MonogramPhoto initials={person.initials} photoUrl={person.photoUrl} gradient="linear-gradient(160deg,#f3e7cf,#d9b27c)" className="aspect-[3/4] w-full" textClass="text-[#6b5320]" />
                </div>
                <h3 className="mt-6 text-2xl text-[#3d2f14]" style={serif}>{person.fullName}</h3>
                <p className="mx-auto mt-3 max-w-xs text-sm leading-6 text-[#7a6a45]">{person.parents}</p>
              </Fade>
            ))}
          </div>
        </section>

        {/* Countdown */}
        <Fade className="px-2 pb-16">
          <div className="border px-6 py-10 text-center" style={{ borderColor: "#e7d9b8" }}>
            <p className="text-xs tracking-[0.35em] uppercase" style={{ color: gold }}>Menuju Hari Bahagia</p>
            <div className="mt-7 grid grid-cols-4 gap-3">
              {units.map(([value, label]) => (
                <div key={label} className="border py-4" style={{ borderColor: gold }}>
                  <p className="text-3xl text-[#3d2f14] sm:text-4xl" style={serif}><TickNumber value={value} /></p>
                  <p className="mt-1 text-[11px] tracking-[0.25em] text-[#7a6a45] uppercase">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </Fade>

        {/* Events */}
        <section className="px-2 pb-16">
          <SectionTitle eyebrow="Waktu &amp; Tempat" title="Rangkaian Acara" />
          <div className="mt-12 space-y-8">
            {events.map((event) => (
              <Fade key={event.id}>
                <article className="relative border bg-white px-6 py-9 text-center" style={{ borderColor: gold }}>
                  <span className="absolute top-2 left-2 h-4 w-4 border-t border-l" style={{ borderColor: gold }} aria-hidden="true" />
                  <span className="absolute top-2 right-2 h-4 w-4 border-t border-r" style={{ borderColor: gold }} aria-hidden="true" />
                  <span className="absolute bottom-2 left-2 h-4 w-4 border-b border-l" style={{ borderColor: gold }} aria-hidden="true" />
                  <span className="absolute right-2 bottom-2 h-4 w-4 border-r border-b" style={{ borderColor: gold }} aria-hidden="true" />
                  <h3 className="text-2xl text-[#3d2f14]" style={serif}>{event.title}</h3>
                  <p className="mt-3 tracking-wide" style={{ color: gold }}>{formatDateLong(event.dateISO)}</p>
                  <p className="mt-1 text-sm text-[#7a6a45]">{event.timeLabel}</p>
                  <p className="mx-auto mt-5 max-w-sm leading-7">
                    <span className="font-semibold text-[#3d2f14]">{event.venue}</span>
                    <br />{event.address}
                  </p>
                  <p className="mx-auto mt-3 max-w-sm text-sm text-[#7a6a45]">{event.description}</p>
                  <a
                    href={mapsDirectionsUrl(event)}
                    target="_blank" rel="noreferrer"
                    className="mt-6 inline-flex items-center gap-2 border px-5 py-2.5 text-sm tracking-widest uppercase transition hover:bg-[#b08d3f] hover:text-white"
                    style={{ borderColor: gold, color: gold }}
                  >
                    <MapPin className="h-4 w-4" aria-hidden /> Petunjuk Arah
                  </a>
                </article>
              </Fade>
            ))}
          </div>
        </section>

        {/* Love story */}
        <section className="px-2 pb-16">
          <SectionTitle eyebrow="Kisah Kami" title="Perjalanan Cinta" />
          <div className="relative mx-auto mt-14 max-w-xl">
            <span className="absolute top-0 bottom-0 left-1/2 hidden w-px -translate-x-1/2 bg-[#e7d9b8] sm:block" aria-hidden="true" />
            <div className="space-y-12">
              {loveStory.map((item, i) => (
                <Fade key={item.year} className={`relative sm:w-1/2 ${i % 2 ? "sm:ml-auto sm:pl-10" : "sm:pr-10 sm:text-right"}`}>
                  <p className="text-xl tracking-widest" style={{ ...serif, color: gold }}>{item.year}</p>
                  <h3 className="mt-2 text-xl text-[#3d2f14]" style={serif}>{item.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-[#7a6a45]">{item.text}</p>
                </Fade>
              ))}
            </div>
          </div>
        </section>

        {/* Gallery */}
        <section className="px-2 pb-16">
          <SectionTitle eyebrow="Galeri" title="Kenangan Kami" />
          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {gallery.map((item) => (
              <div key={item.caption} className="border bg-white p-2" style={{ borderColor: "#e7d9b8" }}>
                <GalleryTile item={item} className="aspect-square w-full" />
              </div>
            ))}
          </div>
        </section>

        {/* Closing */}
        <Fade className="px-6 pb-20 text-center">
          <Flourish />
          <p className="mx-auto mt-8 max-w-lg leading-8 text-[#7a6a45]">{closing}</p>
          <p className="mt-8 text-2xl text-[#3d2f14]" style={serif}>
            {couple.bride.nickname} &amp; {couple.groom.nickname}
          </p>
          <a
            href={whatsappUrl(whatsapp)}
            target="_blank" rel="noreferrer"
            className="mt-8 inline-flex items-center gap-2 px-6 py-3 text-sm tracking-widest text-white uppercase transition hover:opacity-90"
            style={{ backgroundColor: gold }}
          >
            <MessageCircle className="h-4 w-4" aria-hidden /> Hubungi via WhatsApp
          </a>
        </Fade>
      </div>
    </div>
  );
}
