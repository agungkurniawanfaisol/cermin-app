# Dual UI Skin (CERMIN / XP) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add two switchable UI skins (`cermin` default + full Windows XP) across dashboard, `/sesi`, and `/belajar`, without replacing the current calm theme.

**Architecture:** Persist `UserPreference.uiSkin`, mirror to cookie `cermin-ui-skin`, set `<html data-theme="cermin|xp">` in root layout. CSS variable overlays + XP chrome utilities in `globals.css`. Switchers in dashboard top bar and Pengaturan.

**Tech Stack:** Next.js App Router, Prisma, Zod, Tailwind v4 + CSS variables, existing preference actions.

**Spec:** [docs/superpowers/specs/2026-03-17-ui-skin-cermin-xp-design.md](../specs/2026-03-17-ui-skin-cermin-xp-design.md)

**Branch:** `feat/ui-skin-cermin-xp` (create from `main` before any code)

---

### Task 1: Create feature branch

**Files:** none (git only)

- [ ] **Step 1: Ensure clean base**

```bash
cd /home/agung/project/cermin-app
git status
git checkout main
git pull --ff-only
```

- [ ] **Step 2: Create branch**

```bash
git checkout -b feat/ui-skin-cermin-xp
```

Expected: on `feat/ui-skin-cermin-xp`. All later commits stay on this branch for easy rollback (`git checkout main`).

---

### Task 2: Prisma `UiSkin` + migration

**Files:**
- Modify: `prisma/schema.prisma`
- Create: migration via `pnpm prisma migrate`

- [ ] **Step 1: Add enum and field**

In `prisma/schema.prisma`, near `TextSize`:

```prisma
enum UiSkin {
  CERMIN
  XP
}
```

On `UserPreference`:

```prisma
uiSkin UiSkin @default(CERMIN)
```

- [ ] **Step 2: Migrate**

```bash
pnpm prisma migrate dev --name add_user_preference_ui_skin
pnpm prisma generate
```

Expected: migration applies; client types include `UiSkin`.

- [ ] **Step 3: Commit**

```bash
git add prisma/
git commit -m "$(cat <<'EOF'
feat(db): add UserPreference.uiSkin enum CERMIN|XP

EOF
)"
```

---

### Task 3: Zod + preference actions + cookie helper

**Files:**
- Modify: `src/server/validations/preference.ts`
- Modify: `src/server/actions/preferences.ts`
- Create: `src/lib/ui-skin.ts`
- Modify: `tests/unit/validations/preference.test.ts`

- [ ] **Step 1: Write failing validation tests**

Extend `tests/unit/validations/preference.test.ts` to require `uiSkin` in valid payload and reject `"DARK"`.

- [ ] **Step 2: Run test — expect fail**

```bash
pnpm exec vitest run tests/unit/validations/preference.test.ts
```

- [ ] **Step 3: Implement validation + helpers**

`src/lib/ui-skin.ts`:

```ts
export type UiSkinDom = "cermin" | "xp";
export type UiSkinDb = "CERMIN" | "XP";

export const UI_SKIN_COOKIE = "cermin-ui-skin";

export function uiSkinToDom(skin: UiSkinDb): UiSkinDom {
  return skin === "XP" ? "xp" : "cermin";
}

export function uiSkinFromDom(value: string | undefined | null): UiSkinDom {
  return value === "xp" ? "xp" : "cermin";
}

export function uiSkinFromDb(value: string | undefined | null): UiSkinDb {
  return value === "XP" ? "XP" : "CERMIN";
}
```

Extend schema:

```ts
export const uiSkinSchema = z.enum(["CERMIN", "XP"], {
  message: "Tema tampilan tidak valid",
});

export const updatePreferenceSchema = z.object({
  textSize: textSizeSchema,
  audioEnabled: z.boolean(),
  uiSkin: uiSkinSchema,
});
```

- [ ] **Step 4: Update actions**

- `UserPreferenceView` includes `uiSkin`.
- `getMyPreference` / create / upsert select and write `uiSkin`.
- On successful `updateMyPreference`, set cookie via `cookies()` from `next/headers`:

```ts
import { cookies } from "next/headers";
import { UI_SKIN_COOKIE, uiSkinToDom } from "@/lib/ui-skin";

const jar = await cookies();
jar.set(UI_SKIN_COOKIE, uiSkinToDom(pref.uiSkin), {
  path: "/",
  sameSite: "lax",
  maxAge: 60 * 60 * 24 * 365,
});
```

- Audit metadata includes `uiSkin`.
- `revalidatePath("/dashboard")`, `/dashboard/pengaturan`, `/belajar`, `/sesi`.

- [ ] **Step 5: Run tests — expect pass**

```bash
pnpm exec vitest run tests/unit/validations/preference.test.ts
```

- [ ] **Step 6: Commit**

```bash
git add src/lib/ui-skin.ts src/server/validations/preference.ts src/server/actions/preferences.ts tests/unit/validations/preference.test.ts
git commit -m "$(cat <<'EOF'
feat(prefs): persist uiSkin and sync cermin-ui-skin cookie

EOF
)"
```

---

### Task 4: Root layout `data-theme`

**Files:**
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Read cookie in RootLayout**

```tsx
import { cookies } from "next/headers";
import { UI_SKIN_COOKIE, uiSkinFromDom } from "@/lib/ui-skin";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const jar = await cookies();
  const theme = uiSkinFromDom(jar.get(UI_SKIN_COOKIE)?.value);
  return (
    <html lang="id" className="h-full antialiased" data-theme={theme}>
      <body className="min-h-full flex flex-col font-sans">{children}<ServiceWorkerRegister /></body>
    </html>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/layout.tsx
git commit -m "$(cat <<'EOF'
feat(ui): apply data-theme from cermin-ui-skin cookie on html

EOF
)"
```

---

### Task 5: XP CSS skin (tokens + chrome)

**Files:**
- Modify: `src/app/globals.css`
- Modify: `docs/UI-DESIGN-SYSTEM.md`

- [ ] **Step 1: Scope existing `:root` tokens as CERMIN**

Keep current values as default/`[data-theme="cermin"]` identical so unchanged users see no diff.

- [ ] **Step 2: Add `[data-theme="xp"]` block**

Override palette (Luna blue primary, classic beige `--bg` ~`#ece9d8`, classic borders), smaller radius, remap `.belajar-root` tokens, and XP chrome for:

- `.dashboard-chrome-topbar` — blue title-bar gradient
- sidebar / cards — outset/inset borders
- buttons under XP — bevel (`border-style: outset/inset`) via scoped selectors on shadcn button classes / existing chrome classes

No looping decorative animation; respect `prefers-reduced-motion`.

- [ ] **Step 3: Document dual skin in UI-DESIGN-SYSTEM.md**

State light dual-skin; default CERMIN; XP user-selectable; both surfaces.

- [ ] **Step 4: Commit**

```bash
git add src/app/globals.css docs/UI-DESIGN-SYSTEM.md
git commit -m "$(cat <<'EOF'
feat(ui): add Windows XP data-theme overlay and chrome styles

EOF
)"
```

---

### Task 6: ThemeSwitcher + top bar + preference form

**Files:**
- Create: `src/components/theme/theme-switcher.tsx`
- Modify: `src/components/dashboard/dashboard-top-bar.tsx`
- Modify: `src/server/queries/dashboard-shell.ts` (or equivalent) to include `uiSkin`
- Modify: `src/app/dashboard/layout.tsx` / header wiring as needed
- Modify: `src/app/dashboard/pengaturan/preference-form.tsx`
- Modify: `src/app/dashboard/pengaturan/page.tsx` if props change
- Modify: consumers of `getMyPreference` / session preference types that assume only textSize+audio

- [ ] **Step 1: ThemeSwitcher client component**

- Props: `uiSkin: "CERMIN" | "XP"`, optional `compact?: boolean`
- Calls `updateMyPreference` with current textSize/audioEnabled + new uiSkin (load current via props or pass full preference)
- On success: `document.documentElement.dataset.theme = uiSkinToDom(next)`
- Labels: "CERMIN" / "Klasik XP"; min touch ~44px; mobile-friendly

Compact mode for top bar; full radio for pengaturan (or reuse same control).

- [ ] **Step 2: Wire top bar**

Pass `uiSkin` from shell query → `DashboardTopBar` → `ThemeSwitcher compact`.

- [ ] **Step 3: Wire preference form**

Include `uiSkin` in local state + submit payload; show control even when `fontOnly`.

- [ ] **Step 4: Fix TypeScript call sites**

Update any `preference: { textSize, audioEnabled }` fixtures (e.g. `tests/integration/belajar-viewport-layout.test.tsx`, session reader types) to include `uiSkin: "CERMIN"`.

- [ ] **Step 5: Commit**

```bash
git add src/components/theme/ src/components/dashboard/dashboard-top-bar.tsx src/server/queries/ src/app/dashboard/pengaturan/ src/components/belajar/ tests/
git commit -m "$(cat <<'EOF'
feat(ui): add ThemeSwitcher in top bar and pengaturan

EOF
)"
```

---

### Task 7: Hex-fallback audit (critical paths)

**Files:** chrome + belajar surfaces that hardcode `#f7f4ef` / `#3d7c6b` as Tailwind fallbacks

- [ ] **Step 1: Prefer bare `var(--token)` where fallback freezes CERMIN colors under XP**

Focus: `dashboard-top-bar`, sidebar, `belajar` layout/session-reader, `sesi` layout — change `bg-[var(--bg,#f7f4ef)]` → `bg-[var(--bg)]` (or keep fallback only if identical semantic).

- [ ] **Step 2: Spot-check mobile ~375 and desktop ~1280** for both skins

- [ ] **Step 3: Commit**

```bash
git add -u
git commit -m "$(cat <<'EOF'
fix(ui): let theme tokens win over hardcoded CERMIN hex fallbacks

EOF
)"
```

---

### Task 8: Verification

- [ ] **Step 1: Unit tests**

```bash
pnpm exec vitest run tests/unit/validations/preference.test.ts
```

- [ ] **Step 2: Manual checklist**

1. Login → default CERMIN.
2. Top bar → Klasik XP → dashboard chrome looks XP.
3. Open `/sesi` and `/belajar` → XP persists.
4. Reload → still XP.
5. Pengaturan → CERMIN → calm theme restored.
6. Rollback path: `git checkout main` leaves feature isolated.

- [ ] **Step 3: Optional graphify update after code lands**

```bash
graphify update .
```

---

## Self-review

- Spec coverage: dual skin, everywhere, full XP, topbar+pengaturan, cookie+DB, branch, tests — all tasked.
- No TBD placeholders.
- Names consistent: `UiSkin` DB, `cermin`/`xp` DOM, cookie `cermin-ui-skin`.
