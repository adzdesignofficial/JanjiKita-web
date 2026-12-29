import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

const links = [
  { label: "Produk", href: "/#fitur" },
  { label: "Template", href: "/template" },
  { label: "Harga", href: "/#harga" },
  { label: "Cerita", href: "/#cerita" },
  { label: "Bantuan", href: "/#bantuan" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/90 backdrop-blur">
      <nav
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8"
        aria-label="Navigasi utama"
      >
        <Link to="/" className="flex items-center gap-2 font-bold text-ink">
          <Heart className="h-5 w-5 text-pine-700" fill="currentColor" aria-hidden />
          JanjiKita
        </Link>

        <ul className="hidden items-center gap-8 text-sm text-ink-soft lg:flex">
          {links.map((link) => (
            <li key={link.label}>
              <Link className="transition hover:text-ink" to={link.href}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              <Link
                to="/dasbor"
                className="rounded-xl px-3 py-2 text-sm font-medium text-ink transition hover:bg-mist"
              >
                Dasbor
              </Link>
              <span className="max-w-[180px] truncate text-sm text-ink-soft" title={user.email}>{user.email}</span>
              <button
                type="button"
                onClick={signOut}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-ink transition hover:bg-mist"
              >
                <LogOut className="h-4 w-4" aria-hidden /> Keluar
              </button>
            </>
          ) : (
            <Link
              to="/masuk"
              className="rounded-xl px-3 py-2 text-sm font-medium text-ink transition hover:bg-mist"
            >
              Masuk
            </Link>
          )}
          <Link
            to="/editor"
            className="rounded-xl bg-pine-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-pine-800"
          >
            Mulai Membuat
          </Link>
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-ink transition hover:bg-mist lg:hidden"
          aria-expanded={open}
          aria-label={open ? "Tutup menu" : "Buka menu"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-line bg-paper px-5 py-4 lg:hidden">
          <ul className="space-y-1 text-ink">
            {links.map((link) => (
              <li key={link.label}>
                <Link
                  className="block rounded-lg px-3 py-2.5 font-medium transition hover:bg-mist"
                  to={link.href}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          {user ? (
            <div className="mt-4 space-y-2">
              <Link
                to="/dasbor"
                onClick={() => setOpen(false)}
                className="block rounded-xl border border-line px-4 py-3 text-center font-medium text-ink transition hover:bg-mist"
              >
                Dasbor
              </Link>
              <div className="flex items-center justify-between rounded-xl bg-mist px-4 py-3">
                <span className="truncate text-sm text-ink-soft">{user.email}</span>
                <button
                  type="button"
                  onClick={() => { signOut(); setOpen(false); }}
                  className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-ink"
                >
                  <LogOut className="h-4 w-4" aria-hidden /> Keluar
                </button>
              </div>
            </div>
          ) : (
            <Link
              to="/masuk"
              onClick={() => setOpen(false)}
              className="mt-4 block rounded-xl border border-line px-4 py-3 text-center font-medium text-ink transition hover:bg-mist"
            >
              Masuk
            </Link>
          )}
          <Link
            to="/editor"
            onClick={() => setOpen(false)}
            className="mt-4 block rounded-xl bg-pine-700 px-4 py-3 text-center font-medium text-white transition hover:bg-pine-800"
          >
            Mulai Membuat
          </Link>
        </div>
      )}
    </header>
  );
}
