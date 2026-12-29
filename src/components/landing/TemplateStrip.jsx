import { Eye } from "lucide-react";
import { Link } from "react-router-dom";
import Reveal from "../common/Reveal";
import { listTemplates } from "../../templates/registry";

/**
 * Six template identities as visual samples, read from the template
 * registry (Phase 3 engine). Each card links to its live preview;
 * the full catalog arrives in Phase 4.
 */
export default function TemplateStrip() {
  const templates = listTemplates();

  return (
    <section id="template" className="scroll-mt-20">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Enam Template, Enam Kepribadian
          </h2>
          <p className="mt-4 text-lg text-ink-soft">
            Setiap template memiliki warna, huruf, dan geraknya sendiri —
            bukan sekadar ganti warna.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((template, index) => (
            <Reveal key={template.id} delay={(index % 3) * 0.1}>
              <Link
                to={`/pratinjau/${template.id}`}
                className="block overflow-hidden rounded-[1.75rem] bg-white shadow-[0_16px_40px_-24px_rgba(12,68,51,0.25)] transition hover:-translate-y-1 hover:shadow-[0_24px_48px_-20px_rgba(12,68,51,0.35)]"
              >
                <div
                  className="flex h-44 items-end p-6"
                  style={{ background: template.preview.background }}
                >
                  <p className={`font-serif text-2xl ${template.preview.textClass}`}>
                    {template.name}
                  </p>
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-bold text-ink">{template.name}</h3>
                    <span className="shrink-0 rounded-full bg-mint-100 px-2.5 py-1 text-[11px] font-semibold text-pine-800">
                      {template.category}
                    </span>
                  </div>
                  <p className="mt-2 leading-7 text-ink-soft">{template.description}</p>
                  <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-pine-700">
                    <Eye className="h-4 w-4" aria-hidden /> Lihat Pratinjau
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-10 text-center">
          <p className="text-sm text-ink-soft">
            Klik kartu untuk melihat pratinjau langsung keenam template dengan
            data contoh yang sama — lalu ganti template lewat menu di atas
            pratinjau, isinya tidak akan hilang.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
