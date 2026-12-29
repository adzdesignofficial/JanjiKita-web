import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, UserPlus } from "lucide-react";
import SiteLayout from "../components/common/SiteLayout";
import SetupNotice from "../components/auth/SetupNotice";
import { useAuth } from "../contexts/AuthContext";

const inputCls =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-stone-400 focus:border-pine-600 focus:ring-2 focus:ring-pine-600/25 focus:outline-none";

export default function Register() {
  const { signUp, isConfigured } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await signUp(email.trim(), password, name.trim());
      if (data.session) {
        navigate("/editor", { replace: true });
      } else {
        setNotice("Pendaftaran berhasil. Silakan periksa email Anda untuk konfirmasi, lalu masuk.");
      }
    } catch (err) {
      setError(err.message === "not-configured" ? "Server database belum terhubung." : err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SiteLayout>
      <section className="mx-auto max-w-md px-5 py-16 sm:py-20">
        <div className="text-center">
          <Heart className="mx-auto h-8 w-8 text-pine-700" fill="currentColor" aria-hidden />
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink">Buat Akun JanjiKita</h1>
          <p className="mt-3 text-ink-soft">Gratis. Tanpa kartu kredit.</p>
        </div>

        <div className="mt-8 space-y-5">
          {!isConfigured && <SetupNotice />}

          <form onSubmit={submit} className="space-y-4 rounded-[1.75rem] border border-line bg-white p-6 shadow-[0_16px_40px_-24px_rgba(12,68,51,0.3)]">
            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-ink-soft uppercase" htmlFor="name">Nama</label>
              <input id="name" type="text" autoComplete="name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama Anda" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-ink-soft uppercase" htmlFor="email">Email</label>
              <input id="email" type="email" required autoComplete="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-ink-soft uppercase" htmlFor="password">Kata Sandi</label>
              <input id="password" type="password" required minLength={6} autoComplete="new-password" className={inputCls} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 6 karakter" />
            </div>
            {notice && (
              <p className="rounded-xl bg-mint-100 px-4 py-3 text-sm font-medium text-pine-800" role="status">{notice}</p>
            )}
            {error && (
              <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">{error}</p>
            )}
            <button
              type="submit"
              disabled={busy || !isConfigured}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-pine-700 px-5 py-3.5 font-medium text-white transition hover:bg-pine-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <UserPlus className="h-4 w-4" aria-hidden />
              {busy ? "Mendaftarkan…" : "Daftar Gratis"}
            </button>
          </form>

          <p className="text-center text-sm text-ink-soft">
            Sudah punya akun?{" "}
            <Link to="/masuk" className="font-semibold text-pine-700 transition hover:text-pine-800">
              Masuk
            </Link>
          </p>
        </div>
      </section>
    </SiteLayout>
  );
}
