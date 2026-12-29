import { useState } from "react";
import { MessageCircle, X } from "lucide-react";

const WA_NUMBER = "6289602826256";
const WA_TEXT = encodeURIComponent(
  "Halo Mimin, saya mau dibantu buatin undangan. Boleh info layanan dan harganya?"
);
const SESSION_KEY = "janjikita:wa-popup-dismissed";

/**
 * Floating WhatsApp popup offering the done-for-you editing service.
 * Shown at most once per browser session (until reopened manually);
 * mounted only via SiteLayout, so it never appears on public invitations
 * where the couple's own WhatsApp contact belongs.
 */
export default function WhatsAppPopup() {
  const [open, setOpen] = useState(() => {
    try {
      return !sessionStorage.getItem(SESSION_KEY);
    } catch {
      return true;
    }
  });

  const close = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Storage unavailable — popup simply stays dismissible per visit.
    }
  };

  return (
    <div className="fixed right-5 bottom-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div
          role="dialog"
          aria-label="Hubungi Mimin via WhatsApp"
          className="flex items-center gap-1 rounded-full border border-line bg-white py-1.5 pr-1.5 pl-4 shadow-[0_24px_50px_-24px_rgba(12,68,51,0.45)]"
        >
          <a
            href={`https://wa.me/${WA_NUMBER}?text=${WA_TEXT}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 text-sm font-semibold whitespace-nowrap text-ink transition hover:text-pine-800"
          >
            <MessageCircle className="h-4 w-4 text-pine-700" aria-hidden />
            Hubungi Mimin
          </a>
          <button
            type="button"
            onClick={close}
            aria-label="Tutup pesan WhatsApp"
            className="shrink-0 rounded-full p-1 text-ink-soft transition hover:bg-mist hover:text-ink"
          >
            <X className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        aria-label={open ? "Tutup pesan WhatsApp" : "Hubungi Mimin via WhatsApp"}
        className="flex h-13 w-13 items-center justify-center rounded-full bg-pine-700 p-3.5 text-white shadow-[0_16px_35px_-16px_rgba(12,68,51,0.8)] transition hover:bg-pine-800"
      >
        <MessageCircle className="h-6 w-6" aria-hidden />
      </button>
    </div>
  );
}
