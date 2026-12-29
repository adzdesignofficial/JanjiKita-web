import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  CloudUpload,
  Eye,
  ImagePlus,
  Link2,
  MessageCircle,
  Music,
  Pause,
  Play,
  Plus,
  Rocket,
  Save,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import TemplateRenderer from "../templates/TemplateRenderer";
import {
  getChosenTemplateId,
  getTemplate,
  listTemplates,
  rememberChosenTemplate,
} from "../templates/registry";
import {
  loadDraft,
  normalizeInvitation,
  saveDraft,
  validateInvitation,
} from "../templates/invitationSchema";
import { demoInvitation } from "../templates/demoData";
import { compressImageFile } from "../utils/image";
import { useAuth } from "../contexts/AuthContext";
import {
  fetchInvitationById,
  publishInvitation,
  saveInvitationToCloud,
  unpublishInvitation,
} from "../services/invitations";

const inputCls =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-stone-400 focus:border-pine-600 focus:ring-2 focus:ring-pine-600/25 focus:outline-none";
const labelCls = "mb-1.5 block text-xs font-semibold tracking-wide text-ink-soft uppercase";

function Section({ title, children }) {
  return (
    <section className="rounded-[1.5rem] border border-line bg-white p-5 shadow-[0_10px_30px_-20px_rgba(12,68,51,0.35)]">
      <h2 className="mb-4 text-base font-bold text-ink">{title}</h2>
      {children}
    </section>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {children}
    </div>
  );
}

function resolveTemplateId(id) {
  return getTemplate(id) ? id : "classic-luxury";
}

export default function Editor() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const audioRef = useRef(null);

  const [data, setData] = useState(() => {
    const draft = loadDraft();
    const base = normalizeInvitation(draft ?? demoInvitation);
    const templateId = resolveTemplateId(
      searchParams.get("template") || getChosenTemplateId() || base.templateId,
    );
    return { ...base, templateId };
  });
  const [notice, setNotice] = useState("");
  const [savedAt, setSavedAt] = useState(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [mobileTab, setMobileTab] = useState("edit");
  const { user, isConfigured } = useAuth();
  const [cloudBusy, setCloudBusy] = useState(false);
  const [musicFile, setMusicFile] = useState(null);
  const [publishBusy, setPublishBusy] = useState(false);
  const [musicUrl, setMusicUrl] = useState("");
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(80);

  const cloudId = searchParams.get("id");

  // Load a specific cloud invitation when opened from the Dashboard (/editor?id=...).
  useEffect(() => {
    if (!cloudId || !user) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const row = await fetchInvitationById(cloudId, user.id);
        if (cancelled) return;
        if (!row) {
          setNotice("Undangan tidak ditemukan di akun Anda.");
          return;
        }
        const loaded = normalizeInvitation({
          ...row.data,
          dbId: row.id,
          slug: row.slug,
          templateId: resolveTemplateId(row.template_id),
          status: row.status,
          invitationTitle: row.invitation_title || row.data?.invitationTitle || "",
        });
        setData(loaded);
        if (loaded.music?.src && !loaded.music.src.startsWith("blob:")) {
          setMusicUrl(loaded.music.src);
        }
        setNotice(`Memuat undangan “${row.slug}” dari server.`);
      } catch (error) {
        if (!cancelled) setNotice(`Gagal memuat undangan: ${error.message}`);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [cloudId, user]);

  // Autosave the draft to this browser; click "Simpan ke Cloud" to persist on Supabase.
  useEffect(() => {
    const timer = setTimeout(() => {
      const ok = saveDraft(data);
      setSaveFailed(!ok);
      if (ok) setSavedAt(new Date());
    }, 700);
    return () => clearTimeout(timer);
  }, [data]);

  const errors = validateInvitation(normalizeInvitation(data));
  const slug = data.slug || "";
  const slugInvalid = slug !== "" && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug);

  const setPerson = (key, field, value) =>
    setData((prev) => ({ ...prev, couple: { ...prev.couple, [key]: { ...prev.couple[key], [field]: value } } }));

  const handlePhoto = async (apply, file) => {
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      apply(compressed);
      setNotice("Foto berhasil dimuat.");
    } catch (error) {
      setNotice(error.message);
    }
  };

  const handleGallery = async (files) => {
    const list = [...files];
    if (!list.length) return;
    try {
      const items = [];
      for (const file of list) {
        const src = await compressImageFile(file, 1000);
        items.push({ src, gradient: "linear-gradient(150deg,#dcefe4,#176a4e)", caption: file.name.replace(/\.[^.]+$/, "") });
      }
      setData((prev) => ({ ...prev, gallery: [...prev.gallery, ...items].slice(0, 12) }));
      setNotice(`${items.length} foto galeri berhasil dimuat.`);
    } catch (error) {
      setNotice(error.message);
    }
  };

  const handleMusic = (file) => {
    if (!file) return;
    if (!file.type.startsWith("audio/")) {
      setNotice("File yang dipilih bukan musik. Pilih file MP3 atau WAV.");
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setNotice("Ukuran file musik terlalu besar (maksimal 20 MB).");
      return;
    }
    if (musicUrl) URL.revokeObjectURL(musicUrl);
    setMusicFile(file);
    setMusicUrl(URL.createObjectURL(file));
    setPlaying(false);
    setData((prev) => ({ ...prev, music: { ...prev.music, name: file.name } }));
    setNotice(`Musik “${file.name}” siap diputar untuk pratinjau.`);
  };

  const togglePlay = async () => {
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
        setNotice("Musik tidak dapat diputar oleh browser di perangkat ini.");
      }
    }
  };

  const removeMusic = () => {
    audioRef.current?.pause();
    if (musicUrl) URL.revokeObjectURL(musicUrl);
    setMusicFile(null);
    setMusicUrl("");
    setPlaying(false);
    setData((prev) => ({ ...prev, music: { name: "", src: "" } }));
  };

  const updateEvent = (id, field, value) =>
    setData((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
    }));

  const addEvent = () =>
    setData((prev) => ({
      ...prev,
      events: [
        ...prev.events,
        {
          id: `event-${Date.now()}`,
          title: "",
          dateISO: new Date(Date.now() + 30 * 86_400_000).toISOString(),
          timeLabel: "",
          venue: "",
          address: "",
          description: "",
          mapsQuery: "",
        },
      ],
    }));

  const removeEvent = (id) =>
    setData((prev) => ({ ...prev, events: prev.events.length > 1 ? prev.events.filter((e) => e.id !== id) : prev.events }));

  const updateStory = (index, field, value) =>
    setData((prev) => ({
      ...prev,
      loveStory: prev.loveStory.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    }));

  const switchTemplate = (id) => {
    rememberChosenTemplate(id);
    setData((prev) => ({ ...prev, templateId: id }));
  };

  const handleCloudSave = async () => {
    if (!user) return;
    setCloudBusy(true);
    setNotice("Menyimpan undangan ke server…");
    try {
      const { dbId, slug, savedData } = await saveInvitationToCloud(data, user, { musicFile: musicFile || undefined });
      setData({ ...savedData, dbId, slug });
      setNotice(`Tersimpan di server. Alamat undangan: ${window.location.origin}/undangan/${slug} (aktif setelah diterbitkan).`);
    } catch (error) {
      setNotice(`Gagal menyimpan ke server: ${error.message}`);
    } finally {
      setCloudBusy(false);
    }
  };

  const publicUrl = slug && !slugInvalid ? `${window.location.origin}/undangan/${slug}` : "";

  const handlePublish = async () => {
    if (!user) return;
    if (errors.length) {
      setNotice(`Belum bisa diterbitkan. Lengkapi dulu: ${errors[0]}`);
      return;
    }
    setPublishBusy(true);
    try {
      const { dbId, slug: savedSlug, savedData } = await publishInvitation(data, user, musicFile || undefined);
      setData({ ...savedData, dbId, slug: savedSlug, status: "published" });
      setNotice(`Undangan terbit! Tautan aktif: ${window.location.origin}/undangan/${savedSlug}`);
    } catch (error) {
      setNotice(error.message);
    } finally {
      setPublishBusy(false);
    }
  };

  const handleUnpublish = async () => {
    if (!user) return;
    setPublishBusy(true);
    try {
      const { dbId, slug: savedSlug, savedData } = await unpublishInvitation(data, user);
      setData({ ...savedData, dbId, slug: savedSlug, status: "draft" });
      setNotice("Undangan ditarik kembali menjadi draf. Tautan publik sekarang tidak aktif.");
    } catch (error) {
      setNotice(error.message);
    } finally {
      setPublishBusy(false);
    }
  };

  const copyPublicLink = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setNotice("Tautan undangan berhasil disalin.");
    } catch {
      setNotice("Browser tidak mengizinkan menyalin otomatis — salin alamatnya secara manual dari kotak tautan.");
    }
  };

  const openFullPreview = () => {
    saveDraft(data);
    navigate(`/pratinjau/${data.templateId}`);
  };

  const setCoverPhoto = (url) =>
    setData((prev) => ({ ...prev, couple: { ...prev.couple, coverPhotoUrl: url } }));

  const personPhotoField = (key, title) => {
    const isCover = key === "cover";
    const photoUrl = isCover ? data.couple.coverPhotoUrl : data.couple[key].photoUrl;
    const applyPhoto = (url) => (isCover ? setCoverPhoto(url) : setPerson(key, "photoUrl", url));
    return (
    <div className="rounded-2xl bg-mist p-4">
      <p className="mb-3 text-sm font-semibold text-ink">{title}</p>
      <div className="flex items-start gap-3">
        {photoUrl ? (
          <span className="relative shrink-0">
            <img src={photoUrl} alt="" className="h-20 w-16 rounded-lg object-cover" />
            <button
              type="button"
              aria-label={`Hapus foto ${title}`}
              onClick={() => applyPhoto("")}
              className="absolute -top-2 -right-2 rounded-full bg-red-500 p-1 text-white shadow transition hover:bg-red-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
        ) : (
          <span className="flex h-20 w-16 shrink-0 items-center justify-center rounded-lg bg-mint-100 text-pine-700">
            <ImagePlus className="h-6 w-6" aria-hidden />
          </span>
        )}
        <input
          type="file"
          accept="image/*"
          aria-label={`Unggah foto ${title}`}
          className={`${inputCls} file:mr-3 file:rounded-lg file:border-0 file:bg-pine-700 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white`}
          onChange={(e) => handlePhoto(applyPhoto, e.target.files?.[0])}
        />
      </div>
    </div>
    );
  };

  return (
    <div className="min-h-screen bg-mist font-sans text-ink">
      {/* Top bar */}
      <header className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur">
        <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex shrink-0 items-center gap-3">
            <Link to="/" className="inline-flex shrink-0 items-center gap-2 text-sm font-medium transition hover:text-pine-700">
              <ArrowLeft className="h-4 w-4" aria-hidden /> Beranda
            </Link>
            {user && (
              <Link to="/dasbor" className="hidden text-sm font-medium text-ink-soft transition hover:text-pine-700 sm:inline">
                Dasbor
              </Link>
            )}
          </div>
          <p className="hidden font-bold lg:block">Editor Undangan</p>
          <div className="flex shrink-0 items-center gap-2">
            {saveFailed ? (
              <span className="hidden text-xs font-medium text-red-600 md:block">
                Penyimpanan browser penuh — hapus sebagian foto.
              </span>
            ) : (
              savedAt && (
                <span className="hidden items-center gap-1 text-xs text-ink-soft md:inline-flex">
                  <Check className="h-3.5 w-3.5 text-pine-600" aria-hidden />
                  Tersimpan {savedAt.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                </span>
              )
            )}
            <button
              type="button"
              onClick={() => {
                const ok = saveDraft(data);
                setSaveFailed(!ok);
                if (ok) setSavedAt(new Date());
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm font-medium transition hover:border-pine-600 hover:text-pine-700"
            >
              <Save className="h-4 w-4" aria-hidden /> Simpan
            </button>
            {user && (
              <button
                type="button"
                onClick={handleCloudSave}
                disabled={cloudBusy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-pine-700 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-pine-800 disabled:opacity-60"
              >
                <CloudUpload className="h-4 w-4" aria-hidden />
                {cloudBusy ? "Menyimpan…" : "Simpan ke Cloud"}
              </button>
            )}
            <button
              type="button"
              onClick={openFullPreview}
              className="inline-flex items-center gap-1.5 rounded-lg bg-pine-700 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-pine-800"
            >
              <Eye className="h-4 w-4" aria-hidden /> Pratinjau Penuh
            </button>
          </div>
        </div>
        {/* Mobile tabs */}
        <div className="flex border-t border-line lg:hidden">
          {["edit", "preview"].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setMobileTab(tab)}
              aria-pressed={mobileTab === tab}
              className={`flex-1 py-2.5 text-sm font-semibold transition ${
                mobileTab === tab ? "bg-pine-700 text-white" : "bg-white text-ink-soft"
              }`}
            >
              {tab === "edit" ? "Isi Data" : "Pratinjau"}
            </button>
          ))}
        </div>
      </header>

      {notice && (
        <p className="border-b border-mint-200 bg-mint-100 px-4 py-2.5 text-center text-sm font-medium text-pine-800" role="status">
          {notice}
        </p>
      )}

      <main className="lg:grid lg:h-[calc(100vh-3.5rem)] lg:grid-cols-[440px_1fr]">
        {/* Editing panel */}
        <div className={`space-y-5 p-4 sm:p-6 lg:overflow-y-auto ${mobileTab === "preview" ? "hidden" : ""} lg:block`}>
          {!isConfigured && (
            <div className="rounded-[1.5rem] border border-amber-200 bg-amber-50 p-5">
              <p className="font-bold text-amber-900">Mode lokal (di browser ini saja)</p>
              <p className="mt-1.5 text-sm leading-6 text-amber-800">
                Server Supabase belum terhubung, jadi undangan baru tersimpan di perangkat ini.{" "}
                <Link to="/masuk" className="font-semibold underline">Lihat panduan menghubungkan server</Link>.
              </p>
            </div>
          )}
          {isConfigured && !user && (
            <div className="rounded-[1.5rem] border border-mint-200 bg-mint-100 p-5">
              <p className="font-bold text-pine-800">Simpan ke server</p>
              <p className="mt-1.5 text-sm leading-6 text-pine-800">
                <Link to="/masuk" className="font-semibold underline">Masuk</Link> untuk menyimpan undangan ini ke akun Anda agar aman dan bisa dibuka dari perangkat lain.
              </p>
            </div>
          )}

          <Section title="Template & Tautan">
            <div className="space-y-4">
              <Field label="Template">
                <select
                  aria-label="Pilih template"
                  value={data.templateId}
                  onChange={(e) => switchTemplate(e.target.value)}
                  className={inputCls}
                >
                  {listTemplates().map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </Field>
              <Field label="Judul Sampul">
                <input
                  className={inputCls}
                  value={data.invitationTitle || ""}
                  placeholder="Kosongkan untuk bawaan template"
                  onChange={(e) => setData((p) => ({ ...p, invitationTitle: e.target.value }))}
                />
                <p className="mt-1.5 text-xs text-ink-soft">
                  Bawaan template Islami adalah “Walimatul Ursy”, template lain “Undangan Pernikahan”. Isi di sini hanya bila ingin menggantinya.
                </p>
              </Field>
              <Field label="Alamat undangan Anda (slug)">
                <div className="flex items-center gap-1.5">
                  <span className="shrink-0 text-sm text-ink-soft">{window.location.origin}/undangan/</span>
                  <input
                    className={inputCls}
                    value={slug}
                    placeholder="aisyah-ahmad"
                    onChange={(e) => setData((p) => ({ ...p, slug: e.target.value.toLowerCase().replace(/\s+/g, "-") }))}
                  />
                </div>
                {slugInvalid ? (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    Gunakan huruf kecil, angka, dan tanda hubung saja.
                  </p>
                ) : (
                  <p className="mt-1.5 text-xs text-ink-soft">
                    Tautan unik ini aktif setelah publikasi (tahap berikutnya). Ketersediaan nama diperiksa saat terbit.
                  </p>
                )}
              </Field>
            </div>
          </Section>

          <Section title="Publikasi">
            {!isConfigured ? (
              <p className="text-sm leading-6 text-ink-soft">
                Publikasi memerlukan server Supabase yang terhubung. Panduan ada di halaman{" "}
                <Link to="/masuk" className="font-semibold text-pine-700 underline">Masuk</Link>.
              </p>
            ) : !user ? (
              <p className="text-sm leading-6 text-ink-soft">
                <Link to="/masuk" className="font-semibold text-pine-700 underline">Masuk</Link> terlebih dahulu, lalu
                undangan Anda bisa diterbitkan dan dibagikan lewat tautan unik.
              </p>
            ) : data.status === "published" ? (
              <div className="space-y-4">
                <p className="inline-flex items-center gap-2 rounded-full bg-mint-100 px-3 py-1.5 text-xs font-semibold text-pine-800">
                  <Check className="h-3.5 w-3.5" aria-hidden /> Sudah terbit — tautan aktif
                </p>
                <div className="flex gap-2">
                  <input className={inputCls} readOnly value={publicUrl} aria-label="Tautan undangan Anda" onFocus={(e) => e.target.select()} />
                  <button type="button" onClick={copyPublicLink} className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-pine-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-pine-800">
                    <Link2 className="h-4 w-4" aria-hidden /> Salin
                  </button>
                </div>
                <p className="text-xs leading-5 text-ink-soft">
                  Tips: tambahkan <span className="font-mono">?tamu=Nama+Tamu</span> di akhir tautan agar sapaan
                  di layar pembuka memakai nama tamu tersebut, contoh{" "}
                  <span className="font-mono break-all">{publicUrl}?tamu=Budi+Santoso</span>
                </p>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`Buka undangan kami: ${publicUrl}`)}`}
                    target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1faa55] px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden /> Bagikan via WhatsApp
                  </a>
                  <button
                    type="button" onClick={handleUnpublish} disabled={publishBusy}
                    className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                  >
                    <Undo2 className="h-4 w-4" aria-hidden /> Batal Terbitkan
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="inline-flex items-center gap-2 rounded-full bg-mist px-3 py-1.5 text-xs font-semibold text-ink-soft">
                  Masih draf — tautan publik belum aktif
                </p>
                <button
                  type="button" onClick={handlePublish} disabled={publishBusy}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-pine-700 px-5 py-3.5 font-medium text-white shadow-sm transition hover:bg-pine-800 disabled:opacity-60 sm:w-auto"
                >
                  <Rocket className="h-4 w-4" aria-hidden />
                  {publishBusy ? "Menerbitkan…" : "Terbitkan Undangan"}
                </button>
                <p className="text-xs leading-5 text-ink-soft">
                  {slug ? (
                    <>Setelah terbit, undangan dapat dibuka oleh siapa pun di <span className="font-mono break-all">{window.location.origin}/undangan/{slug}</span>. Alamat tidak bisa dipakai undangan terbit lain.</>
                  ) : (
                    "Isi dulu alamat undangannya (slug) di bagian Template & Tautan, misalnya aisyah-ahmad."
                  )}
                </p>
              </div>
            )}
          </Section>

          <Section title="Mempelai">
            <div className="space-y-5">
              {personPhotoField("bride", "Foto Mempelai Wanita")}
              <div className="grid gap-4">
                <Field label="Nama lengkap mempelai wanita">
                  <input className={inputCls} value={data.couple.bride.fullName} onChange={(e) => setPerson("bride", "fullName", e.target.value)} placeholder="cth. Aisyah Putri Maharani" />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Nama panggilan">
                    <input className={inputCls} value={data.couple.bride.nickname} onChange={(e) => setPerson("bride", "nickname", e.target.value)} />
                  </Field>
                  <Field label="Inisial foto">
                    <input className={inputCls} maxLength={2} value={data.couple.bride.initials} onChange={(e) => setPerson("bride", "initials", e.target.value)} />
                  </Field>
                </div>
                <Field label="Orang tua">
                  <input className={inputCls} value={data.couple.bride.parents} onChange={(e) => setPerson("bride", "parents", e.target.value)} placeholder="Putri kedua dari Bapak ... dan Ibu ..." />
                </Field>
              </div>
              {personPhotoField("groom", "Foto Mempelai Pria")}
              <div className="grid gap-4">
                <Field label="Nama lengkap mempelai pria">
                  <input className={inputCls} value={data.couple.groom.fullName} onChange={(e) => setPerson("groom", "fullName", e.target.value)} placeholder="cth. Ahmad Rizky Pratama" />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Nama panggilan">
                    <input className={inputCls} value={data.couple.groom.nickname} onChange={(e) => setPerson("groom", "nickname", e.target.value)} />
                  </Field>
                  <Field label="Inisial foto">
                    <input className={inputCls} maxLength={2} value={data.couple.groom.initials} onChange={(e) => setPerson("groom", "initials", e.target.value)} />
                  </Field>
                </div>
                <Field label="Orang tua">
                  <input className={inputCls} value={data.couple.groom.parents} onChange={(e) => setPerson("groom", "parents", e.target.value)} placeholder="Putra pertama dari Bapak ... dan Ibu ..." />
                </Field>
              </div>
              {personPhotoField("cover", "Foto Sampul") }
            </div>
          </Section>

          <Section title="Acara">
            <div className="space-y-5">
              {data.events.map((event) => (
                <div key={event.id} className="space-y-4 rounded-2xl bg-mist p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-ink">{event.title || "Acara baru"}</p>
                    <button
                      type="button"
                      onClick={() => removeEvent(event.id)}
                      disabled={data.events.length <= 1}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-40"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden /> Hapus
                    </button>
                  </div>
                  <Field label="Nama acara">
                    <input className={inputCls} value={event.title} placeholder="Akad Nikah / Resepsi" onChange={(e) => updateEvent(event.id, "title", e.target.value)} />
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Tanggal & jam">
                      <input type="datetime-local" className={inputCls} value={event.dateISO ? event.dateISO.slice(0, 16) : ""} onChange={(e) => updateEvent(event.id, "dateISO", e.target.value ? new Date(e.target.value).toISOString() : "")} />
                    </Field>
                    <Field label="Jam tampil">
                      <input className={inputCls} value={event.timeLabel} placeholder="09.00 – 11.00 WIB" onChange={(e) => updateEvent(event.id, "timeLabel", e.target.value)} />
                    </Field>
                  </div>
                  <Field label="Tempat">
                    <input className={inputCls} value={event.venue} onChange={(e) => updateEvent(event.id, "venue", e.target.value)} />
                  </Field>
                  <Field label="Alamat lengkap">
                    <textarea className={inputCls} rows={2} value={event.address} onChange={(e) => updateEvent(event.id, "address", e.target.value)} />
                  </Field>
                  <Field label="Kata pencarian peta (opsional)">
                    <input className={inputCls} value={event.mapsQuery || ""} placeholder="Nama tempat + kota untuk peta" onChange={(e) => updateEvent(event.id, "mapsQuery", e.target.value)} />
                  </Field>
                  <Field label="Keterangan">
                    <textarea className={inputCls} rows={2} value={event.description} onChange={(e) => updateEvent(event.id, "description", e.target.value)} />
                  </Field>
                </div>
              ))}
              <button type="button" onClick={addEvent} className="inline-flex items-center gap-2 rounded-xl border border-dashed border-pine-600 px-4 py-2.5 text-sm font-medium text-pine-700 transition hover:bg-mint-100">
                <Plus className="h-4 w-4" aria-hidden /> Tambah Acara
              </button>
            </div>
          </Section>

          <Section title="Musik Latar">
            <div className="space-y-3">
              <input
                type="file"
                accept="audio/*"
                aria-label="Unggah musik latar"
                className={`${inputCls} file:mr-3 file:rounded-lg file:border-0 file:bg-pine-700 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white`}
                onChange={(e) => handleMusic(e.target.files?.[0])}
              />
              {musicUrl ? (
                <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-mist p-4">
                  <audio ref={audioRef} src={musicUrl} loop preload="none" onEnded={() => setPlaying(false)} />
                  <button type="button" onClick={togglePlay} className="inline-flex items-center gap-2 rounded-full bg-pine-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-pine-800">
                    {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
                    {playing ? "Jeda" : "Putar"}
                  </button>
                  <label className="flex items-center gap-2 text-sm text-ink-soft">
                    <Music className="h-4 w-4" aria-hidden /> Suara
                    <input
                      type="range" min="0" max="100" value={volume}
                      aria-label="Volume musik"
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        setVolume(v);
                        if (audioRef.current) audioRef.current.volume = v / 100;
                      }}
                    />
                  </label>
                  <button type="button" onClick={removeMusic} className="inline-flex items-center gap-1 text-sm font-medium text-red-600 transition hover:text-red-700">
                    <Trash2 className="h-4 w-4" aria-hidden /> Hapus
                  </button>
                  <p className="w-full truncate text-xs text-ink-soft">{data.music.name}</p>
                </div>
              ) : (
                <p className="text-sm leading-6 text-ink-soft">
                  Unggah file MP3 milik Anda sendiri untuk didengar di editor. Penyimpanan musik permanen di server dibuat pada Phase 7.
                </p>
              )}
            </div>
          </Section>

          <Section title="Galeri Foto">
            <div className="space-y-3">
              <input
                type="file" accept="image/*" multiple
                aria-label="Unggah foto galeri"
                className={`${inputCls} file:mr-3 file:rounded-lg file:border-0 file:bg-pine-700 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white`}
                onChange={(e) => handleGallery(e.target.files || [])}
              />
              <p className="text-xs text-ink-soft">Boleh memilih beberapa foto sekaligus. Ukuran otomatis diperkecil agar undangan ringan.</p>
              <div className="grid grid-cols-3 gap-3">
                {data.gallery.map((item, index) => (
                  <div key={index} className="space-y-1.5">
                    <div className="relative">
                      {item.src ? (
                        <img src={item.src} alt="" className="aspect-square w-full rounded-xl object-cover" />
                      ) : (
                        <div className="aspect-square w-full rounded-xl" style={{ background: item.gradient }} />
                      )}
                      <button
                        type="button"
                        aria-label="Hapus foto galeri"
                        onClick={() => setData((p) => ({ ...p, gallery: p.gallery.filter((_, i) => i !== index) }))}
                        className="absolute -top-2 -right-2 rounded-full bg-red-500 p-1 text-white shadow transition hover:bg-red-600"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <input
                      className={inputCls}
                      value={item.caption || ""}
                      aria-label="Keterangan foto"
                      onChange={(e) => setData((p) => ({ ...p, gallery: p.gallery.map((g, i) => (i === index ? { ...g, caption: e.target.value } : g)) }))}
                    />
                  </div>
                ))}
              </div>
            </div>
          </Section>

          <Section title="Kisah Cinta">
            <div className="space-y-4">
              {data.loveStory.map((item, index) => (
                <div key={index} className="space-y-3 rounded-2xl bg-mist p-4">
                  <div className="flex items-center gap-3">
                    <input className={`${inputCls} w-24 shrink-0`} value={item.year} aria-label="Tahun" placeholder="2024" onChange={(e) => updateStory(index, "year", e.target.value)} />
                    <input className={inputCls} value={item.title} aria-label="Judul kisah" placeholder="Judul momen" onChange={(e) => updateStory(index, "title", e.target.value)} />
                    <button type="button" aria-label="Hapus kisah" onClick={() => setData((p) => ({ ...p, loveStory: p.loveStory.filter((_, i) => i !== index) }))} className="shrink-0 rounded-lg p-2 text-red-600 transition hover:bg-red-50">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <textarea className={inputCls} rows={3} value={item.text} aria-label="Isi kisah" onChange={(e) => updateStory(index, "text", e.target.value)} />
                </div>
              ))}
              <button type="button" onClick={() => setData((p) => ({ ...p, loveStory: [...p.loveStory, { year: "", title: "", text: "" }] }))} className="inline-flex items-center gap-2 rounded-xl border border-dashed border-pine-600 px-4 py-2.5 text-sm font-medium text-pine-700 transition hover:bg-mint-100">
                <Plus className="h-4 w-4" aria-hidden /> Tambah Momen
              </button>
            </div>
          </Section>

          <Section title="Kontak, Penutup & Pengaturan">
            <div className="space-y-4">
              <Field label="Nomor WhatsApp (format internasional)">
                <input className={inputCls} value={data.whatsapp.number} placeholder="62812xxxxxxx" onChange={(e) => setData((p) => ({ ...p, whatsapp: { ...p.whatsapp, number: e.target.value.replace(/[^0-9]/g, "") } }))} />
              </Field>
              <Field label="Pesan awal WhatsApp">
                <textarea className={inputCls} rows={2} value={data.whatsapp.message} onChange={(e) => setData((p) => ({ ...p, whatsapp: { ...p.whatsapp, message: e.target.value } }))} />
              </Field>
              <Field label="Paragraf penutup">
                <textarea className={inputCls} rows={3} value={data.closing} onChange={(e) => setData((p) => ({ ...p, closing: e.target.value }))} />
              </Field>
              <label className="flex items-start gap-3 rounded-2xl bg-mist p-4">
                <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#176a4e]" checked={data.settings.rsvpEnabled} onChange={(e) => setData((p) => ({ ...p, settings: { ...p.settings, rsvpEnabled: e.target.checked } }))} />
                <span className="text-sm">
                  <span className="font-semibold text-ink">Aktifkan konfirmasi kehadiran (RSVP)</span>
                  <span className="block text-ink-soft">Tamu dapat mengonfirmasi kehadiran di halaman undangan publik.</span>
                </span>
              </label>
              <label className="flex items-start gap-3 rounded-2xl bg-mist p-4">
                <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#176a4e]" checked={data.settings.guestbookEnabled} onChange={(e) => setData((p) => ({ ...p, settings: { ...p.settings, guestbookEnabled: e.target.checked } }))} />
                <span className="text-sm">
                  <span className="font-semibold text-ink">Aktifkan buku ucapan tamu</span>
                  <span className="block text-ink-soft">Tamu dapat mengirim doa &amp; ucapan yang tampil di halaman undangan.</span>
                </span>
              </label>
              <p className="text-xs leading-5 text-ink-soft">
                Warna dan huruf mengikuti template terpilih; penyesuaian warna per-template menyusul pada tahap animasi &amp; penyempurnaan. Hitung mundur otomatis mengikuti tanggal acara pertama.
              </p>
            </div>
          </Section>

          {errors.length > 0 && (
            <section className="rounded-[1.5rem] border border-amber-200 bg-amber-50 p-5">
              <h2 className="font-bold text-amber-900">Data belum lengkap</h2>
              <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-amber-800">
                {errors.map((error) => <li key={error}>{error}</li>)}
              </ul>
            </section>
          )}
        </div>

        {/* Live preview */}
        <div className={`${mobileTab === "edit" ? "hidden" : ""} bg-[#e8ece8] p-4 sm:p-6 lg:block lg:overflow-y-auto`}>
          <p className="mb-3 text-center text-xs font-semibold tracking-[0.25em] text-ink-soft uppercase">
            Pratinjau HP — berubah langsung saat Anda mengetik
          </p>
          <div className="mx-auto w-full max-w-[420px] overflow-hidden rounded-[1.75rem] border border-line bg-white shadow-[0_24px_60px_-24px_rgba(12,68,51,0.4)]">
            <TemplateRenderer key={data.templateId} templateId={data.templateId} data={data} />
          </div>
        </div>
      </main>
    </div>
  );
}
