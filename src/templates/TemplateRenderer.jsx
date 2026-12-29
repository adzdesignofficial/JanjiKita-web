import { Suspense } from "react";
import { AlertCircle } from "lucide-react";
import ErrorBoundary from "../components/common/ErrorBoundary";
import { getTemplate } from "./registry";
import { normalizeInvitation, validateInvitation } from "./invitationSchema";

/**
 * Template engine entry point.
 *
 * Resolves a templateId through the registry, normalizes the shared
 * invitation data, validates the fields templates depend on, and renders
 * the chosen template. Because every template receives the same
 * normalized data object, switching templates never loses information.
 */
export default function TemplateRenderer({ templateId, data, guestName }) {
  const template = getTemplate(templateId);

  if (!template) {
    return (
      <main className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="text-3xl font-bold">Template tidak ditemukan</h1>
        <p className="mt-4 text-stone-500">
          Template “{templateId}” belum tersedia.
        </p>
      </main>
    );
  }

  const invitation = normalizeInvitation(data);
  const errors = validateInvitation(invitation);

  if (errors.length > 0) {
    return (
      <main className="mx-auto max-w-xl px-5 py-24 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-amber-500" aria-hidden />
        <h1 className="mt-5 text-3xl font-bold">Data undangan belum lengkap</h1>
        <p className="mt-4 text-stone-500">
          Undangan ini belum bisa ditampilkan karena data berikut masih kosong:
        </p>
        <ul className="mx-auto mt-6 max-w-md space-y-2 text-left">
          {errors.map((error) => (
            <li key={error} className="rounded-lg bg-amber-50 px-4 py-2.5 text-sm text-amber-800">
              {error}
            </li>
          ))}
        </ul>
      </main>
    );
  }

  const { Component } = template;
  return (
    <ErrorBoundary key={template.id} compact>
      <Suspense
        fallback={
          <main className="mx-auto max-w-xl px-5 py-24 text-center text-stone-500">
            Memuat undangan…
          </main>
        }
      >
        <Component data={invitation} guestName={guestName} />
      </Suspense>
    </ErrorBoundary>
  );
}
