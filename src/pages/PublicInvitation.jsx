import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Heart, Music, Pause, Play } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import TemplateRenderer from "../templates/TemplateRenderer";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

/** Floating background-music toggle for published invitations. */
function MusicButton({ src }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const reduceMotion = useReducedMotion();

  if (!src) return null;

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      try {
        await audio.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    }
  };

  return (
    <>
      <audio ref={audioRef} src={src} loop preload="none" onEnded={() => setPlaying(false)} />
      <motion.button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Jeda musik latar" : "Putar musik latar"}
        whileTap={reduceMotion ? undefined : { scale: 0.92 }}
        className="fixed right-4 bottom-4 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-pine-700 text-white shadow-lg shadow-black/30 transition hover:bg-pine-800"
      >
        {playing ? (
          <Pause className="h-5 w-5" aria-hidden />
        ) : (
          <Play className="ml-0.5 h-5 w-5" aria-hidden />
        )}
        {playing && !reduceMotion && (
          <motion.span
            className="absolute inset-0 rounded-full border-2 border-pine-700"
            initial={{ opacity: 0.7, scale: 1 }}
            animate={{ opacity: 0, scale: 1.45 }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
            aria-hidden="true"
          />
        )}
      </motion.button>
    </>
  );
}

const formInputCls =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-stone-400 focus:border-pine-600 focus:ring-2 focus:ring-pine-600/25 focus:outline-none";

/** RSVP form + guestbook shown after the invitation on the public page. */
function PublicForms({ invitationId, data, guestName }) {
  const settings = data?.settings || {};
  const showRsvp = settings.rsvpEnabled !== false;
  const showWishes = settings.guestbookEnabled !== false;

  const [rsvpName, setRsvpName] = useState(guestName || "");
  const [attendance, setAttendance] = useState("attending");
  const [guestCount, setGuestCount] = useState(1);
  const [rsvpMessage, setRsvpMessage] = useState("");
  const [rsvpStatus, setRsvpStatus] = useState("idle");

  const [wishes, setWishes] = useState([]);
  const [wishName, setWishName] = useState(guestName || "");
  const [wishMessage, setWishMessage] = useState("");
  const [wishStatus, setWishStatus] = useState("idle");

  useEffect(() => {
    if (!showWishes) return undefined;
    let cancelled = false;
    supabase
      .from("wishes")
      .select("*")
      .eq("invitation_id", invitationId)
      .order("created_at", { ascending: false })
      .limit(50)
      .then(({ data: rows }) => {
        if (!cancelled) setWishes(rows || []);
      });
    return () => {
      cancelled = true;
    };
  }, [invitationId, showWishes]);

  const submitRsvp = async (event) => {
    event.preventDefault();
    setRsvpStatus("sending");
    const { error } = await supabase.from("rsvps").insert({
      invitation_id: invitationId,
      guest_name: rsvpName.trim(),
      attendance,
      guest_count: Math.max(1, Number(guestCount) || 1),
      message: rsvpMessage.trim() || null,
    });
    setRsvpStatus(error ? "error" : "done");
  };

  const submitWish = async (event) => {
    event.preventDefault();
    setWishStatus("sending");
    const { data: inserted, error } = await supabase
      .from("wishes")
      .insert({ invitation_id: invitationId, guest_name: wishName.trim(), message: wishMessage.trim() })
      .select("*")
      .single();
    if (error) {
      setWishStatus("error");
    } else {
      setWishes((prev) => [inserted, ...prev]);
      setWishMessage("");
      setWishStatus("done");
    }
  };

  if (!showRsvp && !showWishes) return null;

  return (
    <div className="bg-paper px-5 py-14">
      <div className="mx-auto max-w-xl space-y-8">
        {showRsvp && (
          <section className="rounded-[1.75rem] border border-line bg-white p-6 shadow-[0_16px_40px_-24px_rgba(12,68,51,0.3)] sm:p-8" style={{ fontFamily: "inherit" }}>
            <h2 className="text-center text-2xl font-bold text-ink">Konfirmasi Kehadiran</h2>
            <p className="mt-2 text-center text-sm text-ink-soft">Kehadiran Anda sangat berarti bagi kami.</p>
            {rsvpStatus === "done" ? (
              <p className="mt-6 rounded-2xl bg-mint-100 px-4 py-4 text-center font-medium text-pine-800" role="status">
                Terima kasih! Konfirmasi Anda sudah kami terima.
              </p>
            ) : (
              <form onSubmit={submitRsvp} className="mt-6 space-y-4">
                <input required className={formInputCls} placeholder="Nama Anda" value={rsvpName} onChange={(e) => setRsvpName(e.target.value)} aria-label="Nama untuk RSVP" />
                <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Konfirmasi kehadiran">
                  <button
                    type="button" role="radio" aria-checked={attendance === "attending"}
                    onClick={() => setAttendance("attending")}
                    className={`rounded-xl px-4 py-3 text-sm font-semibold transition ${attendance === "attending" ? "bg-pine-700 text-white" : "bg-mist text-ink hover:bg-mint-100"}`}
                  >
                    Hadir
                  </button>
                  <button
                    type="button" role="radio" aria-checked={attendance === "not_attending"}
                    onClick={() => setAttendance("not_attending")}
                    className={`rounded-xl px-4 py-3 text-sm font-semibold transition ${attendance === "not_attending" ? "bg-pine-700 text-white" : "bg-mist text-ink hover:bg-mint-100"}`}
                  >
                    Belum Bisa Hadir
                  </button>
                </div>
                {attendance === "attending" && (
                  <label className="flex items-center justify-between text-sm text-ink-soft">
                    Jumlah orang (termasuk Anda)
                    <input type="number" min="1" max="10" className={`${formInputCls} w-24`} value={guestCount} onChange={(e) => setGuestCount(e.target.value)} aria-label="Jumlah orang" />
                  </label>
                )}
                <textarea className={formInputCls} rows={3} placeholder="Ucapan atau catatan (opsional)" value={rsvpMessage} onChange={(e) => setRsvpMessage(e.target.value)} aria-label="Pesan untuk mempelai" />
                {rsvpStatus === "error" && (
                  <p className="text-sm font-medium text-red-600" role="alert">Gagal mengirim. Periksa isian lalu coba lagi.</p>
                )}
                <button type="submit" disabled={rsvpStatus === "sending" || !rsvpName.trim()} className="w-full rounded-2xl bg-pine-700 px-5 py-3.5 font-medium text-white transition hover:bg-pine-800 disabled:opacity-50">
                  {rsvpStatus === "sending" ? "Mengirim…" : "Kirim Konfirmasi"}
                </button>
              </form>
            )}
          </section>
        )}

        {showWishes && (
          <section className="rounded-[1.75rem] border border-line bg-white p-6 shadow-[0_16px_40px_-24px_rgba(12,68,51,0.3)] sm:p-8">
            <h2 className="text-center text-2xl font-bold text-ink">Buku Ucapan</h2>
            <p className="mt-2 text-center text-sm text-ink-soft">Tuliskan doa dan ucapan terbaik Anda untuk kedua mempelai.</p>
            <form onSubmit={submitWish} className="mt-6 space-y-4">
              <input required className={formInputCls} placeholder="Nama Anda" value={wishName} onChange={(e) => setWishName(e.target.value)} aria-label="Nama untuk ucapan" />
              <textarea required className={formInputCls} rows={3} placeholder="Ucapan / doa untuk mempelai…" value={wishMessage} onChange={(e) => setWishMessage(e.target.value)} aria-label="Isi ucapan" />
              {wishStatus === "error" && (
                <p className="text-sm font-medium text-red-600" role="alert">Gagal mengirim ucapan. Coba lagi sebentar.</p>
              )}
              {wishStatus === "done" && (
                <p className="text-sm font-medium text-pine-700" role="status">Ucapan Anda sudah tampil di bawah. Terima kasih!</p>
              )}
              <button type="submit" disabled={wishStatus === "sending" || !wishName.trim() || !wishMessage.trim()} className="w-full rounded-2xl bg-pine-700 px-5 py-3.5 font-medium text-white transition hover:bg-pine-800 disabled:opacity-50">
                {wishStatus === "sending" ? "Mengirim…" : "Kirim Ucapan"}
              </button>
            </form>

            {wishes.length > 0 && (
              <ul className="mt-8 space-y-4">
                {wishes.map((wish) => (
                  <li key={wish.id} className="rounded-2xl bg-mist px-4 py-3.5">
                    <p className="font-semibold text-ink">{wish.guest_name}</p>
                    <p className="mt-1 text-sm leading-6 text-ink-soft">{wish.message}</p>
                    <p className="mt-1.5 text-xs text-ink-soft/70">
                      {new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(wish.created_at))}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

function CenteredMessage({ title, children }) {
  return (
    <main className="flex min-h-svh items-center justify-center bg-paper px-5">
      <div className="max-w-md text-center">
        <Heart className="mx-auto h-8 w-8 text-pine-700" fill="currentColor" aria-hidden />
        <h1 className="mt-5 text-2xl font-bold text-ink">{title}</h1>
        <div className="mt-3 leading-7 text-ink-soft">{children}</div>
        <Link
          to="/"
          className="mt-7 inline-block rounded-2xl bg-pine-700 px-5 py-3 font-medium text-white transition hover:bg-pine-800"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </main>
  );
}

/**
 * Public invitation page: /undangan/<slug>
 * Loads the published invitation from Supabase by slug (RLS only
 * allows published rows to be read this way) and renders its template.
 * A personal greeting can be added with ?tamu=Nama+Tamu.
 */
export default function PublicInvitation() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const guestName = searchParams.get("tamu") || undefined;
  const [state, setState] = useState({ status: "loading" });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!isSupabaseConfigured) {
        if (!cancelled) setState({ status: "unconfigured" });
        return;
      }
      const { data, error } = await supabase
        .from("invitations")
        .select("id, data, template_id, slug")
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();
      if (cancelled) return;
      if (error || !data) {
        setState({ status: "not-found" });
      } else {
        setState({ status: "ready", invitation: data });
        const bride = data.data?.couple?.bride?.nickname;
        const groom = data.data?.couple?.groom?.nickname;
        if (bride && groom) document.title = `${bride} & ${groom} — JanjiKita`;
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (state.status === "loading") {
    return (
      <main className="flex min-h-svh items-center justify-center bg-paper px-5">
        <p className="flex items-center gap-2 text-ink-soft">
          <Music className="h-5 w-5 animate-pulse text-pine-700" aria-hidden />
          Memuat undangan…
        </p>
      </main>
    );
  }

  if (state.status === "unconfigured") {
    return (
      <CenteredMessage title="Undangan belum bisa dibuka">
        <p>Server undangan belum terhubung. Silakan kembali lagi nanti.</p>
      </CenteredMessage>
    );
  }

  if (state.status === "not-found") {
    return (
      <CenteredMessage title="Undangan tidak ditemukan">
        <p>
          Tautan <span className="font-semibold text-ink">/undangan/{slug}</span> tidak
          ditemukan atau undangannya belum diterbitkan oleh pemiliknya.
        </p>
      </CenteredMessage>
    );
  }

  const { invitation } = state;
  return (
    <>
      <TemplateRenderer
        templateId={invitation.template_id}
        data={invitation.data}
        guestName={guestName}
      />
      <MusicButton src={invitation.data?.music?.src} />
      <PublicForms invitationId={invitation.id} data={invitation.data} guestName={guestName} />
    </>
  );
}
