/**
 * Guest-list import from Excel (.xlsx) or CSV files exported from
 * Excel / Google Sheets (Phase 9).
 *
 * Expected columns (header names are detected case-insensitively):
 *   Nama | Nomor HP (or No HP / WhatsApp / Telepon) | Kuota (optional)
 *
 * Indonesian numbers written as 08… are normalized to 62… for wa.me
 * links. Rows are validated and duplicates within the file flagged —
 * nothing is saved until the user confirms the preview in the dashboard.
 */

export function normalizePhone(raw) {
  const digits = String(raw ?? "").replace(/\D/g, "");
  if (!digits) return null;
  let normalized = digits;
  if (digits.startsWith("0")) normalized = `62${digits.slice(1)}`;
  else if (digits.startsWith("8")) normalized = `62${digits}`;
  return /^62\d{8,13}$/.test(normalized) ? normalized : null;
}

function detectColumns(headers) {
  const find = (keywords) =>
    headers.findIndex((h) => keywords.some((k) => String(h || "").toLowerCase().includes(k)));
  return {
    name: find(["nama", "name", "tamu"]),
    phone: find(["no hp", "no. hp", "nomor", "hp", "whatsapp", "wa", "telepon", "telp", "phone"]),
    quota: find(["kuota", "quota", "jumlah"]),
  };
}

function cellText(value) {
  if (value == null) return "";
  if (typeof value === "object") {
    if (value.result != null) return String(value.result);
    if (value.text) return String(value.text);
    if (Array.isArray(value.richText)) return value.richText.map((t) => t.text || "").join("");
    return String(value);
  }
  return String(value);
}

async function readRows(file) {
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".csv") || file.type === "text/csv") {
    const Papa = (await import("papaparse")).default;
    const text = await file.text();
    const parsed = Papa.parse(text, { header: false, skipEmptyLines: true });
    return parsed.data.map((row) => row.map((c) => String(c ?? "")));
  }
  if (lower.endsWith(".xlsx") || lower.endsWith(".xlsm")) {
    const ExcelJS = (await import("exceljs/dist/exceljs.min.js")).default;
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(await file.arrayBuffer());
    const sheet = workbook.worksheets[0];
    if (!sheet) throw new Error("File Excel tidak memiliki lembar kerja.");
    const rows = [];
    sheet.eachRow({ includeEmpty: false }, (row) => {
      rows.push(row.values.slice(1).map(cellText));
    });
    return rows;
  }
  throw new Error("Format file tidak didukung. Gunakan file .xlsx atau .csv (dari Excel / Google Sheets: File → Unduh → CSV).");
}

/** Parse an uploaded guest file into validated rows (nothing saved yet). */
export async function parseGuestFile(file) {
  const rows = await readRows(file);
  if (rows.length < 2) {
    throw new Error("File terbaca kosong. Pastikan ada baris judul kolom dan minimal satu baris tamu.");
  }

  const headers = rows[0];
  const columns = detectColumns(headers);
  if (columns.name === -1 || columns.phone === -1) {
    throw new Error(
      `Kolom tidak dikenali. Baris judul harus berisi kolom Nama dan Nomor HP — judul yang terbaca: ${headers.join(", ")}`,
    );
  }

  const seen = new Set();
  return rows.slice(1).map((row, index) => {
    const name = String(row[columns.name] || "").trim();
    const rawPhone = String(row[columns.phone] || "").trim();
    const phone = normalizePhone(rawPhone);
    const quotaRaw = columns.quota >= 0 ? parseInt(row[columns.quota], 10) : 1;
    const quota = Number.isFinite(quotaRaw) && quotaRaw >= 1 ? quotaRaw : 1;

    let valid = true;
    let reason = "";
    if (!name) {
      valid = false;
      reason = "Nama kosong";
    } else if (!phone) {
      valid = false;
      reason = "Nomor tidak valid";
    } else if (seen.has(phone)) {
      valid = false;
      reason = "Nomor ganda di file";
    }
    if (phone) seen.add(phone);

    return { id: index, name, rawPhone, phone, quota, valid, reason };
  });
}

/** Small downloadable example file matching the expected columns. */
export function guestTemplateCsv() {
  return "Nama,No HP,Kuota\nBudi Santoso,081234567890,2\nSiti Aminah,085712345678,1\n";
}
