import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, Eye, ListChecks, Sparkles } from "lucide-react";
import SiteLayout from "../components/common/SiteLayout";
import Reveal from "../components/common/Reveal";
import {
  ANIMATION_LABELS,
  SECTION_LABELS,
  getChosenTemplateId,
  getTemplate,
  rememberChosenTemplate,
} from "../templates/registry";

export default function TemplateDetail() {
  const { templateId } = useParams();
  const navigate = useNavigate();
  const template = getTemplate(templateId);

  if (!template) {
    return (
      <SiteLayout>
        <main className="mx-auto max-w-xl px-5 py-24 text-center">
          <h1 className="text-3xl font-bold text-ink">Template tidak ditemukan</h1>
          <p className="mt-4 text-ink-soft">
            Template “{templateId}” belum tersedia di katalog.
          </p>
          <Link
            to="/template"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-pine-700 px-5 py-3 font-medium text-white transition hover:bg-pine-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden /> Kembali ke Katalog
          </Link>
        </main>
      </SiteLayout>
    );
  }

  const isChosen = getChosenTemplateId() === template.id;

  const useTemplate = () => {
    rememberChosenTemplate(template.id);
    navigate(`/editor?template=${template.id}`);
  };

  return (
    <SiteLayout>
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:py-16">
        <Link
          to="/template"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft transition hover:text-pine-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Kembali ke Katalog
        </Link>

        <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
          <Reveal>
            <div>
              <span className="rounded-full bg-mint-100 px-3 py-1 text-xs font-semibold text-pine-800">
                {template.category}
              </span>
              <h1 className="mt-5 text-4xl font-bold tracking-tight text-ink sm:text-5xl">
                {template.name}
              </h1>
              <p className="mt-5 max-w-lg text-lg leading-8 text-ink-soft">
                {template.description} Pratinjau di samping menampilkan
                template asli dengan data contoh — silakan gulir di dalamnya
                untuk melihat setiap bagiannya.
              </p>

              <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-mist px-4 py-2 text-sm font-medium text-ink">
                <Sparkles className="h-4 w-4 text-gold" aria-hidden />
                Animasi: {ANIMATION_LABELS[template.animationPreset] || template.animationPreset}
              </p>

              <div className="mt-8">
                <h2 className="flex items-center gap-2 font-bold text-ink">
                  <ListChecks className="h-5 w-5 text-pine-700" aria-hidden />
                  Bagian yang Termasuk
                </h2>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {template.sections.map((section) => (
                    <li key={section} className="flex items-center gap-2 text-ink-soft">
                      <Check className="h-4 w-4 shrink-0 text-pine-600" aria-hidden />
                      {SECTION_LABELS[section] || section}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-10 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={useTemplate}
                  className={`inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 font-medium text-white shadow-sm transition ${
                    isChosen ? "bg-pine-600" : "bg-pine-700 hover:bg-pine-800"
                  }`}
                >
                  {isChosen ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden /> Template Pilihan Anda
                    </>
                  ) : (
                    "Gunakan Template Ini"
                  )}
                </button>
                <Link
                  to={`/pratinjau/${template.id}`}
                  className="inline-flex items-center gap-2 rounded-2xl bg-mist px-6 py-3.5 font-medium text-ink transition hover:bg-mint-100"
                >
                  <Eye className="h-4 w-4" aria-hidden /> Buka Pratinjau Penuh
                </Link>
              </div>
              <p className="mt-4 text-sm text-ink-soft">
                Editor untuk mengisi nama, foto, dan musik Anda sendiri sedang
                disiapkan pada tahap berikutnya. Pilihan template Anda sudah
                kami simpan.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="overflow-hidden rounded-[1.75rem] border border-line bg-white shadow-[0_24px_60px_-28px_rgba(12,68,51,0.35)]">
              <div className="flex items-center justify-between border-b border-line px-5 py-3">
                <p className="text-sm font-semibold text-ink">
                  Pratinjau langsung — {template.name}
                </p>
                <span className="rounded-full bg-mint-100 px-2.5 py-1 text-[11px] font-semibold text-pine-800">
                  Data contoh
                </span>
              </div>
              <iframe
                title={`Pratinjau template ${template.name}`}
                src={`/pratinjau/${template.id}`}
                className="h-[620px] w-full"
                loading="lazy"
              />
            </div>
          </Reveal>
        </div>
      </section>
    </SiteLayout>
  );
}
