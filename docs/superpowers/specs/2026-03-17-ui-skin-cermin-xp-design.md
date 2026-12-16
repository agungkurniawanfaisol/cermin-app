# Dual UI skin (CERMIN / Windows XP) — Design

| Field    | Value                         |
| -------- | ----------------------------- |
| Date     | 2026-03-17                    |
| Status   | Approved (brainstorm)         |
| Branch   | `feat/ui-skin-cermin-xp`      |
| Approach | CSS `data-theme` + token overlay |

## 1. Goal

Dua **skin** visual yang bisa diganti user kapan saja:

1. **CERMIN** (default) — tema tenang yang ada sekarang.
2. **XP** — skin klasik penuh gaya Windows XP (Luna blue, beige, bevel, chrome window-like).

Bukan replace tema; kedua skin tetap ada. Skin aktif di **semua permukaan**: `/dashboard`, `/sesi`, `/belajar`.

## 2. Decisions (locked)

| Topik           | Keputusan                                                                 |
| --------------- | ------------------------------------------------------------------------- |
| Jumlah skin     | 2: `cermin` + `xp`                                                        |
| Default         | `cermin`                                                                  |
| Scope surfaces  | Semua (dashboard + sesi + belajar)                                        |
| Kedalaman XP    | Penuh (token warna + bevel/outset + chrome title-bar style)               |
| Switcher UI     | Tombol cepat di top bar dashboard + kontrol di Pengaturan                 |
| Persistensi     | `UserPreference.uiSkin` + cookie `cermin-ui-skin` (anti FOUC di SSR)      |
| Engine          | `html[data-theme="cermin\|xp"]` — bukan fork komponen shadcn per skin     |
| Branch kerja    | `feat/ui-skin-cermin-xp` dari `main` (rollback = checkout main / hapus)   |
| Out of scope    | Dark mode OS, skin ketiga, tema per-murid, fork `ButtonXp`/`CardXp`       |

## 3. Architecture

```text
User → ThemeSwitcher (topbar / pengaturan)
     → updateMyPreference({ uiSkin })
     → UserPreference.uiSkin + Set-Cookie cermin-ui-skin
Root layout reads cookie (fallback cermin) → <html data-theme="…">
globals.css: :root / [data-theme=cermin] tokens; [data-theme=xp] override + XP chrome
```

Komponen yang memakai `var(--*)` / class shadcn semantic ikut ganti otomatis. Hardcoded hex fallback di Tailwind diaudit agar token menang.

## 4. Data model

### 4.1 Prisma

```prisma
enum UiSkin {
  CERMIN
  XP
}

model UserPreference {
  // existing fields…
  uiSkin UiSkin @default(CERMIN)
}
```

Migrasi: add enum + column default `CERMIN`. Tidak ada backfill khusus.

### 4.2 Cookie

| Name              | Values           | Notes                                      |
| ----------------- | ---------------- | ------------------------------------------ |
| `cermin-ui-skin`  | `cermin` \| `xp` | Set saat update preference; dibaca layout  |

Map DB ↔ DOM: `CERMIN` → `cermin`, `XP` → `xp`.

### 4.3 Validation / actions

- Extend `updatePreferenceSchema` dengan `uiSkin: z.enum(["CERMIN", "XP"])`.
- `getMyPreference` / `updateMyPreference` select + upsert `uiSkin`.
- Audit metadata boleh berisi `uiSkin` (bukan secret).
- `revalidatePath` untuk `/dashboard`, `/dashboard/pengaturan`, `/belajar`, `/sesi` sesuai kebutuhan.

## 5. UI

### 5.1 Top bar

Kontrol ringkas di [`dashboard-top-bar.tsx`](../../../src/components/dashboard/dashboard-top-bar.tsx): dua opsi berlabel **CERMIN** | **Klasik XP** (segmented / select kecil). Touch target ~44px. Mobile: tetap usable di header atau overflow menu jika sempit.

Props: terima `uiSkin` dari shell data (`getDashboardShellData`).

### 5.2 Pengaturan

Radio/select di [`preference-form.tsx`](../../../src/app/dashboard/pengaturan/preference-form.tsx) untuk semua role yang melihat form preferensi (termasuk `fontOnly` therapist — skin tetap boleh diubah).

### 5.3 Client sync

Setelah aksi sukses: set `document.documentElement.dataset.theme` ke nilai DOM (`cermin`/`xp`) agar instan tanpa menunggu full reload. Cookie + revalidate menjaga SSR berikutnya.

## 6. CSS

### 6.1 Token CERMIN

Tetap seperti sekarang di `:root` / `[data-theme="cermin"]` — tidak dihapus.

### 6.2 Token + chrome XP

Blok `[data-theme="xp"]` di [`globals.css`](../../../src/app/globals.css):

- Remap `--bg`, `--surface`, `--text`, `--cermin-*`, `--primary`, `.belajar-root` tokens ke palet Luna/classic.
- Radius lebih kecil/kotak.
- Utility scoped: bevel buttons, outset borders, title-bar gradient pada `.dashboard-chrome-topbar` / sidebar / window-like panels.
- Hormati `prefers-reduced-motion` (tanpa animasi kilau XP yang berulang).

### 6.3 Docs

Update [`docs/UI-DESIGN-SYSTEM.md`](../../UI-DESIGN-SYSTEM.md): catat dual skin + default CERMIN; XP adalah skin opsional user.

## 7. Testing

- Unit: Zod terima `CERMIN`/`XP`, tolak nilai lain; default schema.
- Integration / action: update menulis `uiSkin` + audit; cookie diset.
- Manual smoke: switch top bar → tiga surface ikut; reload persist; switch balik ke CERMIN.

## 8. Rollback

Kerja hanya di branch `feat/ui-skin-cermin-xp`. Jika gagal: `git checkout main` (branch feature tidak digabung). Migrasi DB yang sudah apply di local bisa di-rollback dengan migrasi down / reset local sesuai praktik repo.
