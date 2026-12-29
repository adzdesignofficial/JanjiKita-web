import { Link } from "react-router-dom";
import Reveal from "../common/Reveal";

export default function CallToAction() {
  return (
    <section id="mulai" className="scroll-mt-20 pb-20 lg:pb-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <div
            id="harga"
            className="scroll-mt-28 rounded-[2rem] bg-mint-100 px-8 py-12 sm:px-12 lg:flex lg:items-center lg:justify-between lg:gap-12"
          >
            <div className="max-w-xl">
              <h2 className="text-3xl font-bold tracking-tight text-ink">
                Kisah Anda Layak Mendapatkan Undangan yang Indah
              </h2>
              <p className="mt-4 text-lg leading-8 text-ink-soft">
                Buat undangan Anda dalam beberapa menit. Gratis untuk
                memulai, tanpa kartu kredit.
              </p>
            </div>
            <Link
              to="/editor"
              className="mt-8 inline-block shrink-0 rounded-2xl bg-pine-700 px-6 py-3.5 font-medium text-white shadow-sm transition hover:bg-pine-800 lg:mt-0"
            >
              Buat Undangan Anda
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
