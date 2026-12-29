import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Check,
  Copy,
  Download,
  Eye,
  Heart,
  LogIn,
  MessageCircleHeart,
  Pencil,
  Plus,
  Send,
  Trash2,
  UploadCloud,
  Users,
} from "lucide-react";
import SiteLayout from "../components/common/SiteLayout";
import Reveal from "../components/common/Reveal";
import { useAuth } from "../contexts/AuthContext";
import { supabase } from "../lib/supabase";
import { fetchMyInvitations } from "../services/invitations";
import { loadDraft, clearDraft } from "../templates/invitationSchema";
import { getTemplate } from "../templates/registry";
import { guestTemplateCsv, parseGuestFile } from "../utils/guestImport";

const inputCls =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-stone-400 focus:border-pine-600 focus:ring-2 focus:ring-pine-600/25 focus:outline-none";

function StatCard({ label, value }) {
  return (
    <div className="rounded-[1.5rem] border border-line bg-white p-5 text-center shadow-[0_10px_30px_-20px_rgba(12,68,51,0.35)]">
      <p className="text-3xl font-bold tracking-tight text-ink">{value}</p>
      <p className="mt-1.5 text-xs font-semibold tracking-[0.2em] text-ink-soft uppercase">{label}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user, isConfigured, loading } = useAuth();
  const [invitations, setInvitations] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [guests, setGuests] = useState([]);
  const [rsvps, setRsvps] = useState([]);
  const [wishes, setWishes] = useState([]);
  const [stats, setStats] = useState({ attending: 0, rsvpTotal: 0, wishesTotal: 0 });
  const [pendingRows, setPendingRows] = useState([]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const localDraft = loadDraft();

  const loadInvitations = useCallback(async () => {
    if (!user) return;
    setDataLoading(true);
    try {
      const rows = await fetchMyInvitations(user.id);
      setInvitations(rows);
      setSelectedId((prev) => prev || rows[0]?.id || "");
    } catch (error) {
      setNotice(error.message);
    } finally {
      setDataLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadInvitations();
  }, [loadInvitations]);

  // Aggregate RSVP/wish counts across all of the user's invitations.
  useEffect(() => {
    if (!user || !invitations.length) {
      setStats({ attending: 0, rsvpTotal: 0, wishesTotal: 0 });
      return undefined;
    }
    let cancelled = false;
    (async () => {
      const ids = invitations.map((i) => i.id);
      const [rsvpRes, wishRes] = await Promise.all([
        supabase.from("rsvps").select("attendance").in("invitation_id", ids),
        supabase.from("wishes").select("id").in("invitation_id", ids),
      ]);
      if (cancelled) return;
      const rows = rsvpRes.data || [];
      setStats({
        attending: rows.filter((r) => r.attendance === "attending").length,
        rsvpTotal: rows.length,
        wishesTotal: (wishRes.data || []).length,
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [user, invitations]);

  const loadSelected = useCallback(async () => {
    if (!selectedId) {
      setGuests([]);
      setRsvps([]);
      setWishes([]);
      return;
    }
    const [guestRes, rsvpRes, wishRes] = await Promise.all([
      supabase.from("guests").select("*").eq("invitation_id", selectedId).order("created_at", { ascending: true }),
      supabase.from("rsvps").select("*").eq("invitation_id", selectedId).order("created_at", { ascending: false }).limit(20),
      supabase.from("wishes").select("*").eq("invitation_id", selectedId).order("created_at", { ascending: false }).limit(20),
    ]);
    setGuests(guestRes.data || []);
    setRsvps(rsvpRes.data || []);
    setWishes(wishRes.data || []);
  }, [selectedId]);

  useEffect(() => {
    loadSelected();
  }, [loadSelected]);

  const selected = useMemo(
    () => invitations.find((i) => i.id === selectedId),
    [invitations, selectedId],
  );

  const publicUrl = (row) => `${window.location.origin}/undangan/${row.slug}`;

  const copyText = async (text, message) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(message);
    } catch {
      setNotice("Browser tidak mengizinkan menyalin otomatis — salin alamatnya secara manual.");
    }
  };

  const deleteInvitation = async (row) => {
    if (!window.confirm(`Hapus undangan “${row.slug}” secara permanen? Tautan publiknya akan berhenti.`)) return;
    const { error } = await supabase.from("invitations").delete().eq("id", row.id);
    if (error) {
      setNotice(error.message);
      return;
    }
    if (localDraft?.dbId === row.id) clearDraft();
    setNotice("Undangan dihapus.");
    setSelectedId("");
    loadInvitations();
  };

  const handleGuestFile = async (file) => {
    if (!file || !selected) return;
    setNotice("");
    try {
      const rows = await parseGuestFile(file);
      const existing = new Set(guests.map((g) => g.phone));
      const marked = rows.map((row) => {
        if (row.valid && existing.has(row.phone)) {
          return { ...row, valid: false, reason: "Sudah ada di daftar tamu" };
        }
        return row;
      });
      setPendingRows(marked);
      const validCount = marked.filter((r) => r.valid).length;
      setNotice(`File terbaca: ${marked.length} baris, ${validCount} siap disimpan. Periksa pratinjaunya lalu klik “Simpan Tamu”.`);
    } catch (error) {
      setNotice(error.message);
    }
  };

  const importGuests = async () => {
    const valid = pendingRows.filter((r) => r.valid);
    if (!valid.length || !selected) return;
    setBusy(true);
    const { error } = await supabase.from("guests").insert(
      valid.map((r) => ({
        invitation_id: selected.id,
        name: r.name,
        phone: r.phone,
        quota: r.quota,
      })),
    );
    setBusy(false);
    if (error) {
      setNotice(error.message);
      return;
    }
    setPendingRows([]);
    setNotice(`${valid.length} tamu berhasil disimpan.`);
    loadSelected();
  };

  const deleteGuest = async (guest) => {
    const { error } = await supabase.from("guests").delete().eq("id", guest.id);
    if (error) setNotice(error.message);
    else loadSelected();
  };

  const deleteWish = async (wish) => {
    const { error } = await supabase.from("wishes").delete().eq("id", wish.id);
    if (error) {
      setNotice(`Gagal menghapus ucapan: ${error.message} (jalankan dulu file 20261228140000_wishes_delete_policy.sql di SQL Editor bila belum).`);
    } else {
      loadSelected();
    }
  };

  const downloadTemplate = () => {
    const blob = new Blob([guestTemplateCsv()], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "contoh-daftar-tamu.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!isConfigured) {
    return (
      <SiteLayout>
        <main className="mx-auto max-w-xl px-5 py-20 text-center">
          <h1 className="text-3xl font-bold text-ink">Server belum terhubung</h1>
          <p className="mt-3 leading-7 text-ink-soft">
            Dashboard &amp; daftar tamu aktif setelah Supabase terhubung. Panduan langkahnya ada di halaman Masuk.
          </p>
          <Link to="/masuk" className="mt-7 inline-block rounded-2xl bg-pine-700 px-5 py-3 font-medium text-white transition hover:bg-pine-800">
            Lihat Panduan
          </Link>
        </main>
      </SiteLayout>
    );
  }

  if (!loading && !user) {
    return (
      <SiteLayout>
        <main className="mx-auto max-w-xl px-5 py-20 text-center">
          <Heart className="mx-auto h-8 w-8 text-pine-700" fill="currentColor" aria-hidden />
          <h1 className="mt-4 text-3xl font-bold text-ink">Masuk untuk Membuka Dasbor</h1>
          <p className="mt-3 leading-7 text-ink-soft">
            Dasbor menampilkan undangan, tamu, RSVP, dan ucapan milik akun Anda.
          </p>
          <Link to="/masuk?next=/dasbor" className="mt-7 inline-flex items-center gap-2 rounded-2xl bg-pine-700 px-5 py-3 font-medium text-white transition hover:bg-pine-800">
            <LogIn className="h-4 w-4" aria-hidden /> Masuk
          </Link>
        </main>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:py-16">
        <Reveal>
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">Dasbor JanjiKita</h1>
          <p className="mt-2 text-ink-soft">Kelola undangan, tamu, RSVP, dan ucapan Anda di satu tempat.</p>
        </Reveal>

        {notice && (
          <p className="mt-6 rounded-2xl border border-mint-200 bg-mint-100 px-4 py-3 text-sm font-medium text-pine-800" role="status">
            {notice}
          </p>
        )}

        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Total Undangan" value={invitations.length} />
          <StatCard label="Sudah Terbit" value={invitations.filter((i) => i.status === "published").length} />
          <StatCard label="RSVP Hadir" value={stats.attending} />
          <StatCard label="Total Ucapan" value={stats.wishesTotal} />
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-ink">Undangan Saya</h2>
          <Link to="/editor" className="inline-flex items-center gap-2 rounded-xl bg-pine-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-pine-800">
            <Plus className="h-4 w-4" aria-hidden /> Buat Undangan Baru
          </Link>
        </div>

        {dataLoading ? (
          <p className="mt-6 text-ink-soft">Memuat undangan Anda…</p>
        ) : invitations.length === 0 ? (
          <div className="mt-6 rounded-[1.75rem] border border-dashed border-line bg-white p-8 text-center">
            <p className="font-medium text-ink">Belum ada undangan tersimpan di server.</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-soft">
              {localDraft ? (
                <>Anda punya draf di browser ini. Buka editor lalu klik “Simpan ke Cloud” untuk memindahkannya ke akun Anda.</>
              ) : (
                <>Buat undangan pertama Anda lewat editor, lalu simpan ke cloud.</>
              )}
            </p>
            <Link to="/editor" className="mt-5 inline-block rounded-2xl bg-pine-700 px-5 py-3 font-medium text-white transition hover:bg-pine-800">
              Buka Editor
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {invitations.map((row) => (
              <article key={row.id} className="rounded-[1.5rem] border border-line bg-white p-6 shadow-[0_10px_30px_-20px_rgba(12,68,51,0.3)]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-ink">{getTemplate(row.template_id)?.name || row.template_id}</h3>
                    <p className="mt-1 truncate text-sm text-ink-soft">/undangan/{row.slug}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${row.status === "published" ? "bg-mint-100 text-pine-800" : "bg-mist text-ink-soft"}`}>
                    {row.status === "published" ? "Terbit" : "Draf"}
                  </span>
                </div>
                <p className="mt-2 text-xs text-ink-soft">
                  Terakhir diubah {new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(row.updated_at))}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link to={`/editor?id=${row.id}`} className="inline-flex items-center gap-1.5 rounded-lg bg-pine-700 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-pine-800">
                    <Pencil className="h-4 w-4" aria-hidden /> Edit
                  </Link>
                  {row.status === "published" && (
                    <>
                      <a href={publicUrl(row)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3.5 py-2 text-sm font-medium text-ink transition hover:border-pine-600 hover:text-pine-700">
                        <Eye className="h-4 w-4" aria-hidden /> Halaman Publik
                      </a>
                      <button type="button" onClick={() => copyText(publicUrl(row), "Tautan undangan disalin.")} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3.5 py-2 text-sm font-medium text-ink transition hover:border-pine-600 hover:text-pine-700">
                        <Copy className="h-4 w-4" aria-hidden /> Salin Tautan
                      </button>
                    </>
                  )}
                  <button type="button" onClick={() => setSelectedId(row.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3.5 py-2 text-sm font-medium text-ink transition hover:border-pine-600 hover:text-pine-700">
                    <Users className="h-4 w-4" aria-hidden /> Kelola Tamu
                  </button>
                  <button type="button" onClick={() => deleteInvitation(row)} className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3.5 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50">
                    <Trash2 className="h-4 w-4" aria-hidden /> Hapus
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {invitations.length > 0 && (
          <>
            <div className="mt-14 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-bold text-ink">Tamu, RSVP &amp; Ucapan</h2>
              <select
                aria-label="Pilih undangan untuk dikelola tamunya"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className={`${inputCls} w-auto max-w-full`}
              >
                {invitations.map((row) => (
                  <option key={row.id} value={row.id}>
                    {getTemplate(row.template_id)?.name} — /undangan/{row.slug}
                  </option>
                ))}
              </select>
            </div>

            {selected && (
              <>
                <section className="mt-6 rounded-[1.75rem] border border-line bg-white p-6 shadow-[0_10px_30px_-20px_rgba(12,68,51,0.3)]">
                  <h3 className="flex items-center gap-2 font-bold text-ink">
                    <UploadCloud className="h-5 w-5 text-pine-700" aria-hidden />
                    Impor Tamu dari Excel / Google Sheets
                  </h3>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">
                    Kolom yang dikenali: <b>Nama</b> dan <b>No HP</b> (boleh ditambah <b>Kuota</b>).
                    Dari Google Sheets: File → Unduh → <b>.xlsx</b> atau <b>CSV</b>. Nomor <code>08…</code> otomatis diubah ke format <code>62…</code>.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <input
                      type="file" accept=".xlsx,.xlsm,.csv"
                      aria-label="Unggah file daftar tamu"
                      className={`${inputCls} max-w-sm file:mr-3 file:rounded-lg file:border-0 file:bg-pine-700 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white`}
                      onChange={(e) => handleGuestFile(e.target.files?.[0])}
                    />
                    <button type="button" onClick={downloadTemplate} className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3.5 py-2.5 text-sm font-medium text-ink transition hover:border-pine-600 hover:text-pine-700">
                      <Download className="h-4 w-4" aria-hidden /> Unduh Contoh Format
                    </button>
                  </div>

                  {pendingRows.length > 0 && (
                    <div className="mt-6">
                      <div className="max-h-64 overflow-auto rounded-2xl border border-line">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-mist text-ink-soft">
                            <tr>
                              <th className="px-4 py-2.5 font-semibold">Nama</th>
                              <th className="px-4 py-2.5 font-semibold">No HP</th>
                              <th className="px-4 py-2.5 font-semibold">Kuota</th>
                              <th className="px-4 py-2.5 font-semibold">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {pendingRows.map((row) => (
                              <tr key={row.id} className="border-t border-line">
                                <td className="px-4 py-2.5">{row.name || "—"}</td>
                                <td className="px-4 py-2.5">{row.phone || row.rawPhone || "—"}</td>
                                <td className="px-4 py-2.5">{row.quota}</td>
                                <td className="px-4 py-2.5">
                                  {row.valid ? (
                                    <span className="inline-flex items-center gap-1 font-medium text-pine-700"><Check className="h-3.5 w-3.5" aria-hidden /> Siap</span>
                                  ) : (
                                    <span className="font-medium text-amber-700">{row.reason}</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <button
                        type="button" disabled={busy || !pendingRows.some((r) => r.valid)} onClick={importGuests}
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-pine-700 px-5 py-3 text-sm font-medium text-white transition hover:bg-pine-800 disabled:opacity-50"
                      >
                        <Check className="h-4 w-4" aria-hidden />
                        {busy ? "Menyimpan…" : `Simpan ${pendingRows.filter((r) => r.valid).length} Tamu`}
                      </button>
                    </div>
                  )}

                  <h4 className="mt-8 font-bold text-ink">Daftar Tamu ({guests.length})</h4>
                  {guests.length === 0 ? (
                    <p className="mt-2 text-sm text-ink-soft">Belum ada tamu. Unggah Excel/CSV di atas, atau tambahkan tamu secara manual lewat Phase berikutnya.</p>
                  ) : (
                    <ul className="mt-3 divide-y divide-line">
                      {guests.map((guest) => {
                        const personalLink = `${publicUrl(selected)}?tamu=${encodeURIComponent(guest.name)}`;
                        const waText = encodeURIComponent(
                          `Assalamu'alaikum ${guest.name}, kami mengundang Anda ke pesta pernikahan kami. Buka undangannya di sini: ${personalLink}`,
                        );
                        return (
                          <li key={guest.id} className="flex flex-wrap items-center gap-3 py-3">
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-medium text-ink">{guest.name}</p>
                              <p className="text-sm text-ink-soft">{guest.phone} · kuota {guest.quota} orang</p>
                            </div>
                            <a
                              href={`https://wa.me/${guest.phone}?text=${waText}`}
                              target="_blank" rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1faa55] px-3 py-2 text-sm font-medium text-white transition hover:opacity-90"
                            >
                              <Send className="h-4 w-4" aria-hidden /> Kirim WhatsApp
                            </a>
                            <button type="button" onClick={() => copyText(personalLink, `Tautan personal ${guest.name} disalin.`)} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink transition hover:border-pine-600 hover:text-pine-700">
                              <Copy className="h-4 w-4" aria-hidden /> Tautan Personal
                            </button>
                            <button type="button" onClick={() => deleteGuest(guest)} aria-label={`Hapus tamu ${guest.name}`} className="rounded-lg p-2 text-red-600 transition hover:bg-red-50">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>

                <div className="mt-6 grid gap-6 lg:grid-cols-2">
                  <section className="rounded-[1.75rem] border border-line bg-white p-6 shadow-[0_10px_30px_-20px_rgba(12,68,51,0.3)]">
                    <h3 className="font-bold text-ink">RSVP Terbaru ({rsvps.length})</h3>
                    {rsvps.length === 0 ? (
                      <p className="mt-3 text-sm text-ink-soft">Belum ada jawaban RSVP untuk undangan ini.</p>
                    ) : (
                      <ul className="mt-3 divide-y divide-line">
                        {rsvps.map((rsvp) => (
                          <li key={rsvp.id} className="py-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-medium text-ink">{rsvp.guest_name}</p>
                              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${rsvp.attendance === "attending" ? "bg-mint-100 text-pine-800" : "bg-mist text-ink-soft"}`}>
                                {rsvp.attendance === "attending" ? `Hadir (${rsvp.guest_count})` : "Tidak hadir"}
                              </span>
                            </div>
                            {rsvp.message && <p className="mt-1 text-sm text-ink-soft">{rsvp.message}</p>}
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>

                  <section className="rounded-[1.75rem] border border-line bg-white p-6 shadow-[0_10px_30px_-20px_rgba(12,68,51,0.3)]">
                    <h3 className="flex items-center gap-2 font-bold text-ink">
                      <MessageCircleHeart className="h-5 w-5 text-pine-700" aria-hidden />
                      Ucapan Terbaru ({wishes.length})
                    </h3>
                    {wishes.length === 0 ? (
                      <p className="mt-3 text-sm text-ink-soft">Belum ada ucapan untuk undangan ini.</p>
                    ) : (
                      <ul className="mt-3 divide-y divide-line">
                        {wishes.map((wish) => (
                          <li key={wish.id} className="flex items-start gap-3 py-3">
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-ink">{wish.guest_name}</p>
                              <p className="mt-0.5 text-sm text-ink-soft">{wish.message}</p>
                            </div>
                            <button type="button" onClick={() => deleteWish(wish)} aria-label="Hapus ucapan" className="shrink-0 rounded-lg p-2 text-red-600 transition hover:bg-red-50">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                </div>
              </>
            )}
          </>
        )}
      </section>
    </SiteLayout>
  );
}
