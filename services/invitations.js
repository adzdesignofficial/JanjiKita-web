import { supabase } from "../lib/supabase";

/**
 * Cloud persistence for invitations (Phase 7).
 *
 * The full invitation object lives in `invitations.data` (jsonb) — the
 * same shape every template renders from. Events and photos are also
 * mirrored into normalized tables so later features (dashboard, RSVP,
 * guest management) can query them efficiently. Photos uploaded from
 * the editor (data URLs) are pushed to Supabase Storage and replaced
 * with public URLs before saving.
 */

function slugify(text) {
  return (text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function dataUrlToBlob(dataUrl) {
  const [header, base64] = dataUrl.split(",");
  const mime = /:(.*?);/.exec(header)?.[1] || "image/jpeg";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

async function uploadPhoto(userId, invitationId, kind, value) {
  if (!value) return null;
  if (!value.startsWith("data:image")) {
    return { publicUrl: value, storagePath: null };
  }
  const path = `${userId}/${invitationId}/${kind}-${Date.now()}.jpg`;
  const { error } = await supabase.storage
    .from("invitation-photos")
    .upload(path, dataUrlToBlob(value), { upsert: true, contentType: "image/jpeg" });
  if (error) throw new Error(`Gagal mengunggah foto: ${error.message}`);
  const { data } = supabase.storage.from("invitation-photos").getPublicUrl(path);
  return { publicUrl: data.publicUrl, storagePath: path };
}

function handleError(error, fallback) {
  if (error) throw new Error(fallback || error.message);
}

/** Check whether a slug is already taken by another *published* invitation. */
export async function checkSlugAvailable(slug, excludeId) {
  let query = supabase
    .from("invitations")
    .select("id")
    .eq("slug", slug)
    .eq("status", "published")
    .limit(1);
  if (excludeId) query = query.neq("id", excludeId);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data?.length ?? 0) === 0;
}

async function uploadMusic(userId, invitationId, file) {
  const ext = (file.name.split(".").pop() || "mp3").toLowerCase();
  const path = `${userId}/${invitationId}/music-${Date.now()}.${ext}`;
  const { error } = await supabase.storage
    .from("invitation-music")
    .upload(path, file, { upsert: true, contentType: file.type || "audio/mpeg" });
  if (error) throw new Error(`Gagal mengunggah musik: ${error.message}`);
  const { data } = supabase.storage.from("invitation-music").getPublicUrl(path);
  return { publicUrl: data.publicUrl, storagePath: path, fileName: file.name };
}

/**
 * Save (create or update) the invitation in Supabase for the signed-in
 * user. Returns the saved data (with public photo URLs), db id, and slug.
 * Options: { status: "draft"|"published", musicFile?: File }
 */
export async function saveInvitationToCloud(data, user, options = {}) {
  if (!supabase) throw new Error("Supabase belum terhubung.");

  const clean = JSON.parse(JSON.stringify(data));
  const invitationId = data.dbId || crypto.randomUUID();
  const slug =
    slugify(data.slug) ||
    slugify(`${data.couple?.bride?.nickname || ""}-${data.couple?.groom?.nickname || ""}`) ||
    `undangan-${invitationId.slice(0, 8)}`;

  // 1) Upload any new editor photos and swap data URLs for public URLs.
  const photoRows = [];
  const addPhoto = async (kind, value, setValue, caption = null, sortOrder = 0) => {
    const uploaded = await uploadPhoto(user.id, invitationId, kind, value);
    if (!uploaded) return;
    setValue(uploaded.publicUrl);
    photoRows.push({
      invitation_id: invitationId,
      owner_id: user.id,
      kind,
      storage_path: uploaded.storagePath,
      public_url: uploaded.publicUrl,
      caption,
      sort_order: sortOrder,
    });
  };

  await addPhoto("bride", clean.couple.bride.photoUrl, (url) => { clean.couple.bride.photoUrl = url; });
  await addPhoto("groom", clean.couple.groom.photoUrl, (url) => { clean.couple.groom.photoUrl = url; });
  await addPhoto("cover", clean.couple.coverPhotoUrl, (url) => { clean.couple.coverPhotoUrl = url; });
  for (let i = 0; i < clean.gallery.length; i += 1) {
    const item = clean.gallery[i];
    await addPhoto("gallery", item.src, (url) => { item.src = url; }, item.caption || null, i);
  }

  // 1b) Upload a newly chosen music file, if any. Session-only blob:
  // URLs from the editor cannot be persisted and are stripped.
  let musicRow = null;
  if (options.musicFile) {
    const uploaded = await uploadMusic(user.id, invitationId, options.musicFile);
    clean.music = { name: uploaded.fileName, src: uploaded.publicUrl };
    musicRow = {
      invitation_id: invitationId,
      owner_id: user.id,
      storage_path: uploaded.storagePath,
      public_url: uploaded.publicUrl,
      file_name: uploaded.fileName,
    };
  } else if (clean.music?.src?.startsWith("blob:")) {
    clean.music = { name: clean.music.name || "", src: "" };
  }

  // 2) Upsert the invitation row.
  const statusToSave = options.status || (data.status === "published" ? "published" : "draft");
  const { error: saveError } = await supabase.from("invitations").upsert(
    {
      id: invitationId,
      owner_id: user.id,
      slug,
      template_id: data.templateId,
      status: statusToSave,
      invitation_title: data.invitationTitle || null,
      data: clean,
      published_at: statusToSave === "published" ? new Date().toISOString() : null,
    },
    { onConflict: "id" },
  );
  if (saveError?.code === "23505") {
    throw new Error("Alamat undangan ini baru saja dipakai undangan lain yang sudah terbit. Ganti alamatnya lalu coba lagi.");
  }
  handleError(saveError, "Gagal menyimpan undangan. Periksa kembali isian Anda.");

  // 2b) Mirror the music track row.
  if (musicRow) {
    const { error } = await supabase
      .from("invitation_music")
      .upsert(musicRow, { onConflict: "invitation_id" });
    handleError(error);
  }

  // 3) Mirror events into the normalized table.
  await supabase.from("invitation_events").delete().eq("invitation_id", invitationId);
  if (clean.events.length) {
    const rows = clean.events.map((event, index) => ({
      invitation_id: invitationId,
      title: event.title || "",
      starts_at: event.dateISO ? new Date(event.dateISO).toISOString() : null,
      time_label: event.timeLabel || null,
      venue: event.venue || null,
      address: event.address || null,
      description: event.description || null,
      maps_query: event.mapsQuery || null,
      sort_order: index,
    }));
    const { error } = await supabase.from("invitation_events").insert(rows);
    handleError(error);
  }

  // 4) Mirror photo metadata.
  await supabase.from("invitation_photos").delete().eq("invitation_id", invitationId);
  if (photoRows.length) {
    const { error } = await supabase.from("invitation_photos").insert(photoRows);
    handleError(error);
  }

  return { dbId: invitationId, slug, savedData: clean };
}

/**
 * Publish the invitation: verifies the slug is free among published
 * invitations, then saves with status "published".
 */
export async function publishInvitation(data, user, musicFile) {
  const slug = slugify(data.slug);
  if (!slug) throw new Error("Isi dulu alamat undangannya (slug) di bagian Template & Tautan.");
  const available = await checkSlugAvailable(slug, data.dbId);
  if (!available) {
    throw new Error("Alamat undangan ini sudah dipakai undangan lain yang sudah terbit. Ganti alamatnya lalu coba lagi.");
  }
  return saveInvitationToCloud(data, user, { status: "published", musicFile });
}

/** Withdraw a published invitation back to draft (the link stops working). */
export async function unpublishInvitation(data, user) {
  return saveInvitationToCloud(data, user, { status: "draft" });
}

/** Fetch a single invitation owned by the signed-in user for editing. */
export async function fetchInvitationById(id, userId) {
  const { data, error } = await supabase
    .from("invitations")
    .select("id, slug, template_id, status, invitation_title, data")
    .eq("id", id)
    .eq("owner_id", userId)
    .maybeSingle();
  handleError(error);
  return data;
}

/** The signed-in user's invitations, newest first (used by the dashboard). */
export async function fetchMyInvitations(userId) {
  const { data, error } = await supabase
    .from("invitations")
    .select("id, slug, template_id, status, invitation_title, created_at, updated_at")
    .eq("owner_id", userId)
    .order("updated_at", { ascending: false });
  handleError(error);
  return data ?? [];
}
