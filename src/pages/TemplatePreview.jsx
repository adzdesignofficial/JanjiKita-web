import { ArrowLeft, Check } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import TemplateRenderer from "../templates/TemplateRenderer";
import { getChosenTemplateId, getTemplate, listTemplates } from "../templates/registry";
import { demoInvitation } from "../templates/demoData";
import { loadDraft } from "../templates/invitationSchema";

/**
 * Live preview of one invitation template with demo data.
 * The switcher above the preview demonstrates the template engine:
 * the same invitation data renders in every template unchanged.
 * The full catalog/editor experience arrives in later phases.
 */
export default function TemplatePreview() {
  const { templateId } = useParams();
  const navigate = useNavigate();
  const template = getTemplate(templateId);

  if (!template) {
    return (
      <main className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="text-3xl font-bold text-ink">Template tidak ditemukan</h1>
        <p className="mt-4 text-ink-soft">
          Template “{templateId}” belum tersedia. Silakan kembali ke beranda.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-pine-700 px-5 py-3 font-medium text-white transition hover:bg-pine-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Kembali ke Beranda
        </Link>
      </main>
    );
  }

  return (
    <div>
      <div className="sticky top-0 z-50 flex h-14 items-center justify-between gap-3 border-b border-line bg-white/95 px-4 backdrop-blur sm:px-6">
        <Link
          to="/"
          className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-ink transition hover:text-pine-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Beranda
        </Link>

        <label className="flex min-w-0 items-center gap-2 text-sm">
          <span className="sr-only">Ganti template</span>
          <select
            aria-label="Ganti template"
            value={template.id}
            onChange={(event) => navigate(`/pratinjau/${event.target.value}`)}
            className="max-w-[180px] truncate rounded-lg border border-line bg-white px-3 py-1.5 font-medium text-ink transition hover:border-pine-600 focus:border-pine-600 focus:ring-2 focus:ring-pine-600/25 focus:outline-none sm:max-w-none"
          >
            {listTemplates().map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.name}
              </option>
            ))}
          </select>
        </label>

        <span className="flex shrink-0 items-center gap-2">
          {getChosenTemplateId() === template.id && (
            <span className="hidden items-center gap-1 rounded-full bg-pine-700 px-3 py-1 text-xs font-semibold text-white sm:inline-flex">
              <Check className="h-3.5 w-3.5" aria-hidden /> Template pilihan Anda
            </span>
          )}
          <span className="rounded-full bg-mint-100 px-3 py-1 text-xs font-semibold text-pine-800">
            Data contoh
          </span>
        </span>
      </div>

      <TemplateRenderer templateId={template.id} data={loadDraft() ?? demoInvitation} />
    </div>
  );
}
