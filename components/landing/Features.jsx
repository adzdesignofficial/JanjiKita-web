import { LayoutTemplate, Share2, SlidersHorizontal } from "lucide-react";
import Reveal from "../common/Reveal";

const features = [
  {
    icon: LayoutTemplate,
    title: "Template Undangan yang Indah",
    description:
      "Pilih dari beragam gaya tampilan — klasik, floral, modern, hingga sinematik — dan lihat hasilnya langsung sebelum dibagikan.",
  },
  {
    icon: SlidersHorizontal,
    title: "Mudah Disesuaikan",
    description:
      "Ganti nama, tanggal, foto, dan musik lewat editor yang sederhana. Perubahan terlihat seketika tanpa perlu mengulang dari awal.",
  },
  {
    icon: Share2,
    title: "Bagikan ke Mana Saja",
    description:
      "Setiap undangan mendapat tautan unik yang bisa dikirim lewat WhatsApp atau media sosial, lengkap dengan peta lokasi dan konfirmasi kehadiran.",
  },
];

export default function Features() {
  return (
    <section id="fitur" className="scroll-mt-20 bg-mist">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Semua yang Hari Bahagia Anda Butuhkan
          </h2>
          <p className="mt-4 text-lg text-ink-soft">
            Tiga hal yang biasanya menyita waktu saat menyiapkan undangan.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {features.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 0.1}>
              <article className="h-full rounded-[1.75rem] bg-white p-8 shadow-[0_16px_40px_-24px_rgba(12,68,51,0.25)]">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-mint-100 text-pine-800">
                  <feature.icon className="h-6 w-6" aria-hidden />
                </div>
                <h3 className="mt-6 text-lg font-bold text-ink">{feature.title}</h3>
                <p className="mt-3 leading-7 text-ink-soft">{feature.description}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
