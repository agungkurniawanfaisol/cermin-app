/** Format tanggal Indonesia dengan zona tetap (hindari IO waktu sistem di prerender). */

export const APP_TIMEZONE = "Asia/Jakarta";

export function formatDateId(value: Date | string | number): string {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: APP_TIMEZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

/** Tanggal tanpa hari (DOB / meta). */
export function formatDateShortId(value: Date | string | number): string {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: APP_TIMEZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/** Tanggal panjang tanpa hari (profil murid). */
export function formatDateLongId(value: Date | string | number): string {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: APP_TIMEZONE,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatDateTimeId(value: Date | string | number): string {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: APP_TIMEZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/** Usia dari tanggal lahir (Asia/Jakarta). null/invalid → "—". */
export function formatAgeId(
  value: Date | string | number | null | undefined,
  now: Date = new Date(),
): string {
  if (value == null || value === "") return "—";
  const dob = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(dob.getTime())) return "—";

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const nowY = Number(parts.find((p) => p.type === "year")?.value);
  const nowM = Number(parts.find((p) => p.type === "month")?.value);
  const nowD = Number(parts.find((p) => p.type === "day")?.value);

  const dobParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(dob);
  const y = Number(dobParts.find((p) => p.type === "year")?.value);
  const m = Number(dobParts.find((p) => p.type === "month")?.value);
  const d = Number(dobParts.find((p) => p.type === "day")?.value);
  if (!nowY || !y) return "—";

  let years = nowY - y;
  let months = nowM - m;
  if (nowD < d) months -= 1;
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  if (years < 0) return "—";
  if (months === 0) return `${years} tahun`;
  return `${years} tahun ${months} bulan`;
}

/** Usia penuh (tahun) dari DOB; null jika tidak valid. */
export function ageYearsFromDob(
  value: Date | string | number | null | undefined,
  now: Date = new Date(),
): number | null {
  if (value == null || value === "") return null;
  const dob = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(dob.getTime())) return null;

  const nowParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const nowY = Number(nowParts.find((p) => p.type === "year")?.value);
  const nowM = Number(nowParts.find((p) => p.type === "month")?.value);
  const nowD = Number(nowParts.find((p) => p.type === "day")?.value);

  const dobParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(dob);
  const y = Number(dobParts.find((p) => p.type === "year")?.value);
  const m = Number(dobParts.find((p) => p.type === "month")?.value);
  const d = Number(dobParts.find((p) => p.type === "day")?.value);
  if (!nowY || !y) return null;

  let years = nowY - y;
  if (nowM < m || (nowM === m && nowD < d)) years -= 1;
  return years < 0 ? null : years;
}

/** Perkiraan DOB (YYYY-MM-DD) dari usia tahun penuh — simpan ke dateOfBirth. */
export function dateOfBirthFromAgeYears(
  years: number,
  now: Date = new Date(),
): string {
  const safeYears = Math.max(0, Math.min(30, Math.floor(years)));
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const nowY = Number(parts.find((p) => p.type === "year")?.value);
  const nowM = parts.find((p) => p.type === "month")?.value ?? "01";
  const nowD = parts.find((p) => p.type === "day")?.value ?? "01";
  const birthY = nowY - safeYears;
  return `${birthY}-${nowM}-${nowD}`;
}
