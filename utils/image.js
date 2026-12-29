/**
 * Client-side photo handling for the editor.
 * Validates the picked file, downscales it on a canvas, and returns a
 * compact JPEG data URL that is safe to keep in localStorage drafts
 * (and later in Supabase Storage).
 */
export async function compressImageFile(file, maxDimension = 1200) {
  if (!file.type.startsWith("image/")) {
    throw new Error("File yang dipilih bukan gambar. Pilih file JPG, PNG, atau WebP.");
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Ukuran foto terlalu besar (maksimal 10 MB).");
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return canvas.toDataURL("image/jpeg", 0.82);
}
