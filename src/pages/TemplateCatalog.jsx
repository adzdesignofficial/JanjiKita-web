import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, Eye, Heart, Sparkles } from "lucide-react";
import SiteLayout from "../components/common/SiteLayout";
import Reveal from "../components/common/Reveal";
import {
  ANIMATION_LABELS,
  getChosenTemplateId,
  listTemplates,
  rememberChosenTemplate,
} from "../templates/registry";

function TemplateThumbnail({ template }) {
  return (
    <div
      className="relative flex h-52 items-center justify-center overflow-hidden"
      style={{ background: template.preview.background }}
      aria-hidden="true"
    >
      <div className="w-36 rounded-t-[3rem] rounded-b-xl border border-black/10 bg-white/95 px-4 py-6 text-center shadow-lg">
        <Heart className="mx-auto h-4 w-4 text-pine-700" fill="currentColor" />
        <p className={`mt-2 font-serif text-lg ${template.preview.textClass}`}>
          A <span className="text-base">&amp;</span> A
        </p>
        <p className="mt-1 text-[10px] tracking-[0.2em] text-stone-400 uppercase">
          Contoh Undangan
        </p>
        <span className="mx-auto mt-3 block h-px w-10 bg-stone-200" />
      </div>
    </div>
  );
}

export default function TemplateCatalog() {
  const navigate = useNavigate();
  const templates = listTemplates();
  const categories = ["Semua", ...new Set(templates.map((t) => t.category))];
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [chosenId, setChosenId] = useState(() => getChosenTemplateId());

  const filtered = useMemo(
    () =>
      activeCategory === "Semua"
        ? templates
        : templates.filter((t) => t.category === activeCategory),
    [activeCategory, templates],
  );

  const selectTemplate = (id) => {
    rememberChosenTemplate(id);
    setChosenId(id);
    navigate(`/editor?template=${id}`);
  };

  return (
    <SiteLayout>
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="inline-flex rounded-full bg-mint-100 px-3.5 py-1.5 text-xs font-semibold text-pine-800">
            Katalog Template
          </p>
          <h1 className="mt-6 text-4xl font-bold tracking-tight text-ink sm:text-5xl">
            Pilih Gaya Undangan Anda
          </h1>
          <p className="mt-5 text-lg leading-8 text-ink-soft">
            Setiap template memiliki warna, huruf, komposisi, dan animasinya
            sendiri. Klik pratinjau untuk melihat langsung, atau pilih satu
            untuk memulai — isinya bisa diganti kapan saja nanti.
          </p>
        </Reveal>

        <Reveal className="mt-10">
          <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Filter kategori">
            {categories.map((category) => {
              const active = category === activeCategory;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-pine-700 text-white shadow-sm"
                      : "bg-mist text-ink hover:bg-mint-100"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
          <p className="mt-4 text-center text-sm text-ink-soft" aria-live="polite">
            Menampilkan {filtered.length} template
            {activeCategory !== "Semua" ? ` kategori ${activeCategory}` : ""}.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((template, index) => (
            <Reveal key={template.id} delay={(index % 3) * 0.08}>
              <article className="h-full overflow-hidden rounded-[1.75rem] bg-white shadow-[0_16px_40px_-24px_rgba(12,68,51,0.25)]">
                <TemplateThumbnail template={template} />
                <div className="p-6">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-lg font-bold text-ink">{template.name}</h2>
                    <span className="shrink-0 rounded-full bg-mint-100 px-2.5 py-1 text-[11px] font-semibold text-pine-800">
                      {template.category}
                    </span>
                  </div>
                  <p className="mt-2 leading-7 text-ink-soft">{template.description}</p>
                  <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium tracking-wide text-ink-soft uppercase">
                    <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden />
                    {ANIMATION_LABELS[template.animationPreset] || template.animationPreset}
                  </p>
                  <div className="mt-6 flex gap-3">
                    <Link
                      to={`/template/${template.id}`}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-medium text-ink transition hover:border-pine-600 hover:text-pine-700"
                    >
                      <Eye className="h-4 w-4" aria-hidden /> Pratinjau
                    </Link>
                    <button
                      type="button"
                      onClick={() => selectTemplate(template.id)}
                      className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white transition ${
                        chosenId === template.id ? "bg-pine-600" : "bg-pine-700 hover:bg-pine-800"
                      }`}
                    >
                      {chosenId === template.id ? (
                        <>
                          <Check className="h-4 w-4" aria-hidden /> Pilihan Anda
                        </>
                      ) : (
                        "Gunakan Template"
                      )}
                    </button>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
