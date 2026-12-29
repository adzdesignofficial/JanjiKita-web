import { Heart, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer id="bantuan" className="scroll-mt-20 border-t border-line bg-paper">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="flex items-center gap-2 font-bold text-ink">
              <Heart className="h-5 w-5 text-pine-700" fill="currentColor" aria-hidden />
              JanjiKita
            </p>
            <p className="mt-3 max-w-xs text-sm leading-6 text-ink-soft">
              Platform undangan digital gratis untuk membantu Anda berbagi
              momen bahagia dengan orang tersayang.
            </p>
          </div>

          <nav aria-label="Tautan footer" className="text-sm">
            <p className="font-semibold text-ink">Jelajahi</p>
            <ul className="mt-3 space-y-2 text-ink-soft">
              <li><a className="transition hover:text-ink" href="#fitur">Produk</a></li>
              <li><a className="transition hover:text-ink" href="#template">Template</a></li>
              <li><a className="transition hover:text-ink" href="#harga">Harga</a></li>
              <li><a className="transition hover:text-ink" href="#cerita">Cerita</a></li>
            </ul>
          </nav>

          <div className="text-sm">
            <p className="font-semibold text-ink">Bantuan</p>
            <a
              href="mailto:adzdesignofficial@gmail.com"
              className="mt-3 flex items-center gap-2 text-ink-soft transition hover:text-ink"
            >
              <Mail className="h-4 w-4" aria-hidden />
              adzdesignofficial@gmail.com
            </a>
            <p className="mt-2 text-ink-soft">Senin–Jumat, 09.00–17.00 WIB</p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 JanjiKita. Dibuat dengan sepenuh hati.</p>
          <p>Versi demo pengembangan — halaman Kebijakan Privasi dan Syarat Layanan menyusul.</p>
        </div>
      </div>
    </footer>
  );
}
