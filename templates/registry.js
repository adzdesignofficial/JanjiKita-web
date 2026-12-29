import { lazy } from "react";

// Lazy per template (Phase 10): metadata consumers (landing, catalog,
// dashboard) must not pull all six invitation components into the main
// bundle. Each template code loads only when TemplateRenderer renders it.
const ClassicLuxury = lazy(() => import("./classic-luxury/ClassicLuxury"));
const FloralRomance = lazy(() => import("./floral-romance/FloralRomance"));
const ModernMinimalist = lazy(() => import("./modern-minimalist/ModernMinimalist"));
const TraditionalNusantara = lazy(() => import("./traditional-nusantara/TraditionalNusantara"));
const IslamicElegance = lazy(() => import("./islamic-elegance/IslamicElegance"));
const Cinematic = lazy(() => import("./cinematic/Cinematic"));

/**
 * Template registry — the single source of truth for invitation templates.
 *
 * To add a new template in the future:
 *   1. Create its folder + component under src/templates/<slug>/.
 *   2. Add ONE entry below. The catalog, landing page, and preview
 *      routes pick it up automatically.
 *
 * Every component receives the same invitation data shape
 * (see invitationSchema.js), so switching templates never loses data.
 */
export const TEMPLATES = [
  {
    id: "classic-luxury",
    name: "Classic Luxury",
    category: "Klasik",
    description: "Ivory dan emas dengan aksara serif yang elegan.",
    animationPreset: "fade",
    sections: ["cover", "couple", "countdown", "events", "story", "gallery", "closing"],
    preview: {
      background: "linear-gradient(150deg, #fbf6ea 0%, #f3e7cf 55%, #e7d3ac 100%)",
      textClass: "text-[#6b5320]",
    },
    Component: ClassicLuxury,
  },
  {
    id: "floral-romance",
    name: "Floral Romance",
    category: "Romantis",
    description: "Pastel lembut dan ilustrasi bunga yang romantis.",
    animationPreset: "petals",
    sections: ["cover", "couple", "countdown", "events", "story", "gallery", "closing"],
    preview: {
      background: "linear-gradient(150deg, #fdf0f3 0%, #fbe3ea 55%, #f6cfdc 100%)",
      textClass: "text-[#8a4157]",
    },
    Component: FloralRomance,
  },
  {
    id: "modern-minimalist",
    name: "Modern Minimalist",
    category: "Modern",
    description: "Bersih dan editorial dengan banyak ruang putih.",
    animationPreset: "slide",
    sections: ["cover", "countdown", "couple", "events", "story", "gallery", "closing"],
    preview: {
      background: "linear-gradient(150deg, #ffffff 0%, #f4f1ea 60%, #e9e2d4 100%)",
      textClass: "text-[#4c4536]",
    },
    Component: ModernMinimalist,
  },
  {
    id: "traditional-nusantara",
    name: "Traditional Nusantara",
    category: "Tradisional",
    description: "Motif batik dan warna tanah yang khas Indonesia.",
    animationPreset: "fade",
    sections: ["cover", "couple", "countdown", "events", "story", "gallery", "closing"],
    preview: {
      background: "linear-gradient(150deg, #f7ead9 0%, #ecd3ae 55%, #d9b27c 100%)",
      textClass: "text-[#6e4a1f]",
    },
    Component: TraditionalNusantara,
  },
  {
    id: "islamic-elegance",
    name: "Islamic Elegance",
    category: "Islami",
    description: "Hijau zamrud dan emas dengan pola geometris.",
    animationPreset: "scale-fade",
    sections: ["cover", "quote", "couple", "countdown", "events", "story", "gallery", "closing"],
    preview: {
      background: "linear-gradient(150deg, #0f5138 0%, #176a4e 60%, #1b7a5a 100%)",
      textClass: "text-[#f3e5bd]",
    },
    Component: IslamicElegance,
  },
  {
    id: "cinematic",
    name: "Cinematic",
    category: "Sinematik",
    description: "Gelap dan dramatis dengan fotografi besar.",
    animationPreset: "dramatic-fade",
    sections: ["cover", "couple", "countdown", "events", "story", "gallery", "closing"],
    preview: {
      background: "linear-gradient(150deg, #16181d 0%, #262a33 60%, #3a3f4c 100%)",
      textClass: "text-[#e8e6df]",
    },
    Component: Cinematic,
  },
];

/** Look up one template by slug. Returns undefined when not found. */
export function getTemplate(id) {
  return TEMPLATES.find((template) => template.id === id);
}

/** All registered templates, in display order. */
export function listTemplates() {
  return TEMPLATES;
}

/** Human-readable Indonesian labels for each animation preset. */
export const ANIMATION_LABELS = {
  fade: "Fade halus",
  petals: "Kelopak bunga melayang",
  slide: "Geser halus",
  "scale-fade": "Muncul lembut",
  "dramatic-fade": "Fade dramatis",
};

/** Human-readable Indonesian labels for each supported section key. */
export const SECTION_LABELS = {
  cover: "Sampul Pembuka",
  quote: "Ayat / Kutipan Pembuka",
  couple: "Profil Kedua Mempelai",
  countdown: "Hitung Mundur Acara",
  events: "Detail Acara & Peta Lokasi",
  story: "Kisah Cinta",
  gallery: "Galeri Foto",
  closing: "Penutup & Tombol WhatsApp",
};

/**
 * Persist the template the user chose ("Gunakan Template Ini").
 * The Phase 5 editor will read this as the starting template.
 */
const CHOSEN_KEY = "janjikita:selected-template";

export function rememberChosenTemplate(id) {
  try {
    localStorage.setItem(CHOSEN_KEY, id);
  } catch {
    // Storage unavailable (private mode) — choice simply won't persist.
  }
}

export function getChosenTemplateId() {
  try {
    return localStorage.getItem(CHOSEN_KEY);
  } catch {
    return null;
  }
}
