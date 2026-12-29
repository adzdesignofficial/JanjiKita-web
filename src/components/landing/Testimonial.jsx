import Reveal from "../common/Reveal";

export default function Testimonial() {
  return (
    <section id="cerita" className="scroll-mt-20">
      <div className="mx-auto max-w-3xl px-5 py-20 text-center sm:px-8 lg:py-24">
        <Reveal>
          <p className="inline-flex rounded-full bg-mint-100 px-3.5 py-1.5 text-xs font-semibold text-pine-800">
            Demo — contoh testimoni
          </p>
          <blockquote className="mt-8 text-2xl leading-snug font-bold tracking-tight text-ink sm:text-3xl">
            “Dulu kami menyiapkan undangan lewat banyak grup chat dan berkas
            terpisah. Sekarang semuanya ada dalam satu tautan, dan tamu
            menerima semuanya.”
          </blockquote>
          <div className="mt-8 flex items-center justify-center gap-4">
            <span
              className="flex h-12 w-12 items-center justify-center rounded-full bg-mint-100 text-sm font-bold text-pine-800"
              aria-hidden="true"
            >
              CP
            </span>
            <span className="text-left">
              <span className="block font-semibold text-ink">Contoh Pengguna</span>
              <span className="block text-sm text-ink-soft">
                Kutipan ini akan diganti pengalaman pengguna asli.
              </span>
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
