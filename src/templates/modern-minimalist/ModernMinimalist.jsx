import { ArrowUpRight, MapPin } from "lucide-react";
import useCountdown from "../../hooks/useCountdown";
import { formatDateLong, formatTime, mapsDirectionsUrl } from "../../utils/format";
import { GalleryTile, MonogramPhoto } from "../shared/PhotoPlaceholder";
import TemplateReveal from "../shared/Reveal";
import OpeningScreen from "../shared/OpeningScreen";
import TickNumber from "../shared/TickNumber";

const muted = "#8a8378";

const Fade = (props) => <TemplateReveal preset="slide" {...props} />;

function Label({ children }) {
  return <p className="text-xs font-semibold tracking-[0.3em] text-[#a39a89] uppercase">{children}</p>;
}

export default function ModernMinimalist({ data, guestName }) {
  const { couple, events, loveStory, gallery, closing } = data;
  const countdown = useCountdown(events[0].dateISO);
  const units = [
    [countdown.days, "Hari"],
    [countdown.hours, "Jam"],
    [countdown.minutes, "Menit"],
    [countdown.seconds, "Detik"],
  ];

  return (
    <div className="relative min-h-screen bg-[#fbfaf7] text-[#1c1a15]">
      <OpeningScreen variant="minimalist" bride={couple.bride.nickname} groom={couple.groom.nickname} dateLabel={formatDateLong(events[0].dateISO)} eyebrow={data.invitationTitle || undefined} guestName={guestName} />
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        {/* Cover */}
        <header className="border-b border-[#e8e2d5] pt-16 pb-12 sm:pt-24">
          <div className="flex items-center justify-between">
            <Label>{data.invitationTitle || "Undangan Pernikahan"}</Label>
            <Label>12 · 12 · 2027</Label>
          </div>
          <Fade className="mt-10">
            <h1 className="text-6xl leading-[0.95] font-bold tracking-tight sm:text-8xl">
              {couple.bride.nickname}
              <span className="text-[#c9bfa8]"> &amp; </span>
              {couple.groom.nickname}
            </h1>
          </Fade>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 sm:items-end">
            <p className="max-w-md text-lg leading-8" style={{ color: muted }}>
              Kami mengundang Anda untuk hadir dan menyaksikan awal babak
              baru kami — sederhana, hangat, dan penuh makna.
            </p>
            <p className="text-2xl font-medium sm:text-right">{formatDateLong(events[0].dateISO)}</p>
          </div>
        </header>

        {/* Countdown strip */}
        <Fade className="grid grid-cols-4 border-b border-[#e8e2d5]">
          {units.map(([value, label], i) => (
            <div key={label} className={`py-8 text-center ${i > 0 ? "border-l border-[#e8e2d5]" : ""}`}>
              <p className="text-4xl font-bold tracking-tight sm:text-5xl"><TickNumber value={value} /></p>
              <p className="mt-2 text-xs tracking-[0.25em] uppercase" style={{ color: muted }}>{label}</p>
            </div>
          ))}
        </Fade>

        {/* Couple — editorial rows */}
        <section className="border-b border-[#e8e2d5] py-16 sm:py-20">
          <Label>Mempelai</Label>
          {[couple.bride, couple.groom].map((person, i) => (
            <Fade key={person.fullName}>
              <div className={`mt-10 grid items-center gap-8 sm:grid-cols-[1fr_220px] ${i ? "sm:[direction:rtl]" : ""}`}>
                <div className="[direction:ltr]">
                  <p className="text-sm tracking-[0.25em] uppercase" style={{ color: muted }}>
                    {i === 0 ? "Mempelai Wanita" : "Mempelai Pria"}
                  </p>
                  <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{person.fullName}</h2>
                  <p className="mt-4 max-w-md leading-7" style={{ color: muted }}>{person.parents}</p>
                </div>
                <MonogramPhoto
                  initials={person.initials}
                  photoUrl={person.photoUrl}
                  gradient={i ? "linear-gradient(160deg,#e8e2d5,#c9bfa8)" : "linear-gradient(160deg,#f3efe6,#ddd3bd)"}
                  className="aspect-[4/5] w-full"
                  textClass="text-[#6f6450]"
                />
              </div>
            </Fade>
          ))}
        </section>

        {/* Events — table rows */}
        <section className="border-b border-[#e8e2d5] py-16 sm:py-20">
          <Label>Waktu &amp; Tempat</Label>
          <div className="mt-8">
            {events.map((event, i) => (
              <Fade key={event.id}>
                <article className={`grid gap-4 py-8 sm:grid-cols-[140px_1fr_auto] sm:items-start ${i ? "border-t border-[#e8e2d5]" : ""}`}>
                  <div>
                    <p className="text-3xl font-bold">{new Intl.DateTimeFormat("id-ID", { day: "2-digit" }).format(new Date(event.dateISO))}</p>
                    <p className="mt-1 text-sm uppercase" style={{ color: muted }}>
                      {new Intl.DateTimeFormat("id-ID", { month: "short" }).format(new Date(event.dateISO))}{" "}
                      {new Intl.DateTimeFormat("id-ID", { year: "numeric" }).format(new Date(event.dateISO))}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold tracking-tight">{event.title}</h3>
                    <p className="mt-2 text-sm" style={{ color: muted }}>{formatTime(event.dateISO)} · {event.timeLabel}</p>
                    <p className="mt-3 leading-7">
                      <span className="font-semibold">{event.venue}</span>
                      <br /><span style={{ color: muted }}>{event.address}</span>
                    </p>
                  </div>
                  <a
                    href={mapsDirectionsUrl(event)}
                    target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-1.5 self-center rounded-full border border-[#1c1a15] px-4 py-2 text-sm font-medium transition hover:bg-[#1c1a15] hover:text-white"
                  >
                    <MapPin className="h-4 w-4" aria-hidden /> Rute
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </a>
                </article>
              </Fade>
            ))}
          </div>
        </section>

        {/* Story */}
        <section className="grid gap-10 border-b border-[#e8e2d5] py-16 sm:grid-cols-[220px_1fr] sm:py-20">
          <Label>Kisah Kami</Label>
          <div className="space-y-10">
            {loveStory.map((item) => (
              <Fade key={item.year}>
                <div className="grid gap-2 sm:grid-cols-[80px_1fr]">
                  <p className="text-xl font-bold text-[#b3a888]">{item.year}</p>
                  <div>
                    <h3 className="text-xl font-bold tracking-tight">{item.title}</h3>
                    <p className="mt-2 max-w-xl leading-7" style={{ color: muted }}>{item.text}</p>
                  </div>
                </div>
              </Fade>
            ))}
          </div>
        </section>

        {/* Gallery — asymmetric editorial grid */}
        <section className="border-b border-[#e8e2d5] py-16 sm:py-20">
          <Label>Galeri</Label>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {gallery.map((item, i) => (
              <Fade key={item.caption} className={i % 4 === 1 ? "sm:mt-10" : i % 4 === 3 ? "sm:mt-6" : ""}>
                <GalleryTile item={item} className={`w-full ${i % 4 === 0 ? "aspect-[3/4]" : "aspect-square"}`} iconClassName="text-white/60" />
              </Fade>
            ))}
          </div>
        </section>

        {/* Closing */}
        <Fade className="py-20">
          <p className="max-w-2xl text-2xl leading-snug font-medium tracking-tight sm:text-3xl">{closing}</p>
          <div className="mt-12 flex flex-wrap items-end justify-between gap-6">
            <p className="text-4xl font-bold tracking-tight sm:text-5xl">
              {couple.bride.nickname} <span className="text-[#c9bfa8]">&amp;</span> {couple.groom.nickname}
            </p>
            <Label>Sampai jumpa di hari bahagia</Label>
          </div>
        </Fade>
      </div>
    </div>
  );
}
