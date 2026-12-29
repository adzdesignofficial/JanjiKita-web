import Reveal from "../common/Reveal";

// Honest figures only: the template count is real today; the remaining
// numbers stay as labelled demo placeholders until the platform is used.
const stats = [
  { value: "6", label: "Template tersedia" },
  { value: "—", label: "Undangan dibuat" },
  { value: "—", label: "Pengguna bahagia" },
  { value: "—", label: "Kepuasan pelanggan" },
];

export default function Stats() {
  return (
    <section className="bg-pine-800" aria-label="Statistik JanjiKita">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-12 text-center lg:grid-cols-4">
          {stats.map((stat, index) => (
            <Reveal key={stat.label} delay={index * 0.08}>
              <div>
                <dd className="text-4xl font-bold text-white sm:text-5xl">{stat.value}</dd>
                <dt className="mt-3 text-sm text-mint-200 sm:text-base">{stat.label}</dt>
              </div>
            </Reveal>
          ))}
        </dl>
        <Reveal className="mt-10 text-center">
          <p className="text-sm text-mint-200/80">
            * Angka undangan, pengguna, dan kepuasan masih berupa data demo dan
            akan terisi setelah platform digunakan.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
