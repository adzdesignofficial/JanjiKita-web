/**
 * The shared invitation data interface.
 *
 * Every template receives data in exactly this shape, regardless of its
 * visual identity. Optional sections (love story, gallery, quote) may be
 * empty arrays / null — templates must tolerate that via
 * `normalizeInvitation` before rendering.
 *
 * @typedef {Object} InvitationData
 * @property {string} slug                 Unique URL slug, e.g. "aisyah-ahmad".
 * @property {string} templateId           Registry id of the chosen template.
 * @property {"draft"|"published"} status
 * @property {Object} couple
 * @property {Object} couple.bride         { fullName, nickname, parents, initials }
 * @property {Object} couple.groom         { fullName, nickname, parents, initials }
 * @property {string} couple.coverGradient CSS background for the cover photo area.
 * @property {Array}  events               [{ id, title, dateISO, timeLabel, venue, address, description, mapsQuery }]
 * @property {Array}  loveStory            [{ year, title, text }] — optional.
 * @property {Array}  gallery              [{ gradient, caption }] — optional (photos arrive in Phase 5).
 * @property {?Object} quote               { text, source } — optional.
 * @property {Object} whatsapp             { number, message }.
 * @property {string} closing              Closing paragraph text.
 */

/** A blank invitation with safe defaults for every field. */
export function emptyInvitation() {
  return {
    slug: "",
    templateId: "",
    status: "draft",
    // Empty = use the template's own default cover title
    // ("Undangan Pernikahan" generally, "Walimatul Ursy" for Islamic).
    invitationTitle: "",
    couple: {
      bride: { fullName: "", nickname: "", parents: "", initials: "", photoUrl: "" },
      groom: { fullName: "", nickname: "", parents: "", initials: "", photoUrl: "" },
      coverGradient: "linear-gradient(160deg, #dcefe4 0%, #f3e7cf 55%, #176a4e 130%)",
      coverPhotoUrl: "",
    },
    music: { name: "", src: "" },
    settings: { rsvpEnabled: true, guestbookEnabled: true },
    events: [],
    loveStory: [],
    gallery: [],
    quote: null,
    whatsapp: { number: "", message: "" },
    closing: "",
  };
}

/**
 * Fill in defaults so templates can render any partial data safely.
 * This is what makes optional sections possible without crashing.
 */
export function normalizeInvitation(input = {}) {
  const base = emptyInvitation();
  const couple = input.couple || {};
  return {
    ...base,
    ...input,
    couple: {
      ...base.couple,
      ...couple,
      bride: { ...base.couple.bride, ...(couple.bride || {}) },
      groom: { ...base.couple.groom, ...(couple.groom || {}) },
    },
    events: Array.isArray(input.events) ? input.events : [],
    loveStory: Array.isArray(input.loveStory) ? input.loveStory : [],
    gallery: Array.isArray(input.gallery) ? input.gallery : [],
    quote: input.quote ?? null,
    whatsapp: { ...base.whatsapp, ...(input.whatsapp || {}) },
    music: { ...base.music, ...(input.music || {}) },
    settings: { ...base.settings, ...(input.settings || {}) },
    closing: input.closing ?? base.closing,
  };
}

/**
 * Local draft persistence (Phase 5). Before Supabase arrives in Phase 7,
 * drafts live in the browser's localStorage on this device only.
 */
const DRAFT_KEY = "janjikita:draft";

export function saveDraft(data) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false; // quota exceeded or storage unavailable
  }
}

export function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}

/**
 * Validate the fields every template depends on.
 * Returns a list of human-readable problems (empty when valid).
 * Used by the template engine to show a graceful fallback instead
 * of a broken page — the editor (Phase 5) will surface these live.
 */
export function validateInvitation(data) {
  const errors = [];
  const { couple, events } = data;

  if (!couple?.bride?.fullName) errors.push("Nama lengkap mempelai wanita belum diisi.");
  if (!couple?.bride?.nickname) errors.push("Nama panggilan mempelai wanita belum diisi.");
  if (!couple?.groom?.fullName) errors.push("Nama lengkap mempelai pria belum diisi.");
  if (!couple?.groom?.nickname) errors.push("Nama panggilan mempelai pria belum diisi.");

  if (!Array.isArray(events) || events.length === 0) {
    errors.push("Belum ada acara. Tambahkan minimal satu acara (mis. Akad Nikah).");
  } else {
    events.forEach((event, index) => {
      const label = event.title || `Acara ke-${index + 1}`;
      if (!event.title) errors.push(`Nama acara ke-${index + 1} belum diisi.`);
      if (!event.dateISO || Number.isNaN(new Date(event.dateISO).getTime())) {
        errors.push(`Tanggal ${label} belum valid.`);
      }
      if (!event.venue) errors.push(`Tempat ${label} belum diisi.`);
    });
  }

  return errors;
}
