# Graph Report - cermin-app  (2026-12-29)

## Corpus Check
- 356 files · ~145,559 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: .woff2 5, (none) 2, .ico 2)

## Summary
- 2168 nodes · 5306 edges · 124 communities (112 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 72 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bceb1d9c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- delete-story-dialog.tsx
- cerita/page.tsx
- sesi/page.tsx
- AssessmentAdminClient
- dashboard/page.tsx
- PageLoading
- compressImage
- invite-disable-authz.test.ts
- SessionHubShell
- invites.ts
- package.json
- 7. Bentuk laporan audit yang wajib dihasilkan
- access.ts
- seed.ts
- students.ts
- user-account-menu.tsx
- Design System: CERMIN
- CERMIN — Redesign Mulai Sesi: Kategori → Cerita → Player
- sessions.ts
- web
- story-preview-panel.tsx
- query-performance-optimizations.test.ts
- queries/session-review.ts
- dashboard-top-bar.tsx
- media-student-authz.test.ts
- dependencies
- AuthzError
- components.json
- loadMediaUrl
- button.tsx
- student-report-panel.tsx
- Access Control — CERMIN
- PagesEditor
- ui-skin.ts
- PRD — CERMIN
- story.ts
- requireSession
- session-start-flow.tsx
- compilerOptions
- user-account-menu.test.tsx
- Dual UI skin (CERMIN / Windows XP) — Design
- FAQ & Petunjuk penggunaan (Bantuan) — Design
- scripts
- ulasan/[sessionId]/page.tsx
- PageMcqEditor
- assessment-admin-client.tsx
- 3. Entity definitions
- transitionStoryStatus
- UI Design System — CERMIN
- actions/media.ts
- help-actions.test.ts
- pengaturan/page.tsx
- updateMyPreference
- helpers.ts
- CalmSenseBackdrop
- Product
- edit-student-profile-form.tsx
- BRD — CERMIN (CERita MIRip Aku)
- Roadmap — CERMIN
- CERMIN Platform Design
- Test Plan — CERMIN
- dotenv
- theme-switcher.tsx
- vitest
- dashboard-shell.ts
- select.tsx
- Dual UI Skin (CERMIN / XP) Implementation Plan
- authz-actions.test.ts
- session-phase-authz.test.ts
- status-timeline.tsx
- dashboard-breadcrumbs.tsx
- cn
- actions/audit.ts
- Setup Supabase — CERMIN
- allowBuilds
- addObservation
- next
- [0.2.0] — 2026-10-15
- Docker — CERMIN (dev + hot reload)
- pratinjau/page.tsx
- guides.ts
- File map
- CERMIN — CERita MIRip Aku
- queries/session-cohort.ts
- lib/audit.ts
- Prisma (CERMIN MVP)
- compress-image.ts
- student-detail-tabs.tsx
- sw.js
- student-avatar-uploader.tsx
- branding-public.ts
- mcq-storage.ts
- db.ts
- assessments.ts
- ERD — CERMIN
- avatar-storage.ts
- dashboard.ts
- landing-page.tsx
- session-reader.tsx
- format-date.ts
- enter-domain-cursor.test.ts
- next
- enter-domain-order.test.ts
- AGENTS — CERMIN
- install-hint.tsx
- session-start-entry.tsx
- eslint.config.mjs
- query-performance-enhancement.test.ts
- evaluations.ts
- actions/branding.ts
- sonner.tsx
- assignment-actions.tsx
- toActionError
- avatars.ts

## God Nodes (most connected - your core abstractions)
1. `requireSession` - 100 edges
2. `next` - 94 edges
3. `react` - 89 edges
4. `AuthzError` - 85 edges
5. `toActionError()` - 69 edges
6. `writeAudit()` - 68 edges
7. `Button()` - 66 edges
8. `vitest` - 64 edges
9. `lucide-react` - 52 edges
10. `requireRole()` - 51 edges

## Surprising Connections (you probably didn't know these)
- `2. Keputusan yang disepakati` --references--> `updateSessionStudent()`  [INFERRED]
  docs/superpowers/specs/2026-10-16-sesi-category-story-player-design.md → src/server/actions/sessions.ts
- `7. Media access flow` --references--> `assertCanAccessMedia()`  [INFERRED]
  docs/ACCESS-CONTROL.md → src/server/policies/access.ts
- `Self-review` --references--> `canAccessStudent()`  [INFERRED]
  docs/superpowers/plans/2026-10-15-cermin-mvp.md → src/server/policies/access.ts
- `Task 5: Invites + user management (Admin)` --references--> `writeAudit()`  [INFERRED]
  docs/superpowers/plans/2026-10-15-cermin-mvp.md → src/lib/audit.ts
- `4. Priority cases — Integration` --references--> `writeAudit()`  [INFERRED]
  docs/TEST-PLAN.md → src/lib/audit.ts

## Import Cycles
- None detected.

## Communities (124 total, 12 thin omitted)

### Community 0 - "delete-story-dialog.tsx"
Cohesion: 0.10
Nodes (44): ChangeStoryDialog(), ChangeStoryDialogProps, answerImageMax(), answersGridClass(), Feedback, getAudioContextClass(), PageMcqBlock(), onSelect() (+36 more)

### Community 1 - "cerita/page.tsx"
Cohesion: 0.17
Nodes (17): AsesmenPage(), CeritaContent(), CeritaPage(), toInput(), MuridContent(), MuridPage(), toInput(), loadOrNull() (+9 more)

### Community 2 - "sesi/page.tsx"
Cohesion: 0.20
Nodes (17): filterCacheKey(), parseTab(), RingkasCard(), RingkasPanel(), RiwayatPanel(), ScoreBar(), SesiBodySkeleton(), SesiContent() (+9 more)

### Community 3 - "AssessmentAdminClient"
Cohesion: 0.16
Nodes (17): AssessmentAdminClient(), closeModal(), onDeactivate(), onSubmit(), onUploadChoice(), onUploadPrompt(), openCreate(), resetForm() (+9 more)

### Community 4 - "dashboard/page.tsx"
Cohesion: 0.18
Nodes (13): DashboardPage(), studentStatLabel(), ActionCard(), ActionCardProps, DashboardHero(), DashboardHeroProps, ROLE_LABEL, NextStepTip() (+5 more)

### Community 5 - "PageLoading"
Cohesion: 0.17
Nodes (17): BelajarLoading(), BelajarSessionContent(), BelajarSessionPage(), JalankanContent(), JalankanSesiPage(), instant, TerimaUndanganContent(), TerimaUndanganPage() (+9 more)

### Community 6 - "compressImage"
Cohesion: 0.24
Nodes (10): uploadSharedImage(), onFileChange(), onFileChange(), compressImage(), CompressImageOptions, loadImage(), MAX_OUTPUT_BYTES, qualitySteps() (+2 more)

### Community 7 - "invite-disable-authz.test.ts"
Cohesion: 0.22
Nodes (8): checkRateLimit, getRequestIp, inviteCreate, requireRole, revalidatePath, userFindUnique, userUpdate, writeAudit

### Community 8 - "SessionHubShell"
Cohesion: 0.13
Nodes (21): EvaluationPanel(), AssessPhase, Props, SessionHubShell(), ensureQuestions(), goPhase(), leaveWithoutEnding(), formatElapsed() (+13 more)

### Community 9 - "invites.ts"
Cohesion: 0.06
Nodes (40): better-auth, zod, GET, POST, onSubmit(), getAppUrl(), normalizeAppUrl(), auth (+32 more)

### Community 10 - "package.json"
Cohesion: 0.08
Nodes (33): devDependencies, jsdom@^30.1.2, playwright@^1.64.1, @playwright/test@^1.64.1, tailwindcss@^4, @tailwindcss/turbopack@^4, @testing-library/jest-dom@^7.0.1, @testing-library/user-event@^14.6.8 (+25 more)

### Community 11 - "7. Bentuk laporan audit yang wajib dihasilkan"
Cohesion: 0.06
Nodes (34): 1. Pahami project yang sedang berjalan, 1. Prinsip umum storyboard, 2. Daftar 21 layar yang harus diperiksa, 2. Periksa UI aktual, 3. Alur navigasi utama yang diharapkan, 3. Bandingkan dengan 21 layar storyboard, 4. Audit alur sesi — fokus utama, 4. Catatan dan hal yang belum final dalam storyboard (+26 more)

### Community 12 - "access.ts"
Cohesion: 0.09
Nodes (33): Task 8: Private media upload + gated access, Task 3: Policy `assertCanAccessGuide` (TDD), assertCanAccessGuide(), assertCanAccessMedia(), canAccessGuideDocument(), canAccessStudent(), canEditStoryContent(), canLeadSession() (+25 more)

### Community 13 - "seed.ts"
Cohesion: 0.10
Nodes (37): COVER_PALETTES, crc32(), createAssessmentSeedQuestions(), DOMAIN_SEEDS, ensureAssessmentBank(), ensureAssignment(), ensureCategories(), ensureCategoryCover() (+29 more)

### Community 14 - "students.ts"
Cohesion: 0.09
Nodes (28): sessionStartStatus(), StudentSessionStartStatus, ActionErr, ActionOk, ActionResult, ActionErr, ActionOk, ActionResult (+20 more)

### Community 15 - "user-account-menu.tsx"
Cohesion: 0.15
Nodes (11): initials(), shortName(), UserAccountMenu(), UserAccountMenuProps, DropdownMenu(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel() (+3 more)

### Community 16 - "Design System: CERMIN"
Cohesion: 0.07
Nodes (26): Buttons, Cards / Containers, Child mode controls, Colors, Components, Design System: CERMIN, Do:, Do's and Don'ts (+18 more)

### Community 17 - "CERMIN — Redesign Mulai Sesi: Kategori → Cerita → Player"
Cohesion: 0.14
Nodes (13): 2. Keputusan yang disepakati, 3.1 Dashboard `/dashboard/sesi`, 3.2 Player `/belajar/[sessionId]`, 3.3 Data (reuse, extend select), 3. Arsitektur, 4. Komponen (usulan file), 5. UI / a11y, 6. Error & edge (+5 more)

### Community 18 - "sessions.ts"
Cohesion: 0.08
Nodes (35): handleOpenChange(), ActionErr, ActionOk, ActionResult, AdvanceSessionPhaseResult, DomainProgressRow, getCachedPublishedStories, getCachedPublishedStoriesCount (+27 more)

### Community 19 - "web"
Cohesion: 0.07
Nodes (26): context, dockerfile, path, required, BETTER_AUTH_URL, CHOKIDAR_USEPOLLING, CI, HOSTNAME (+18 more)

### Community 20 - "story-preview-panel.tsx"
Cohesion: 0.32
Nodes (7): PreviewEvaluation, PreviewPage, PreviewPageMedia, Props, resolvePageMedia(), StoryPreviewPanel(), PageAudioDock()

### Community 21 - "query-performance-optimizations.test.ts"
Cohesion: 0.17
Nodes (11): GET(), getStudentDetail(), loadGuideForDownload(), guideIdSchema, assertCanAccessStudent, guideDocumentFindUnique, requireSession, storyFindUnique (+3 more)

### Community 22 - "queries/session-review.ts"
Cohesion: 0.22
Nodes (12): answerBlock(), buildSessionReviewTimeline(), ReviewAnswer, ReviewBlockKind, ReviewNote, ReviewPhase, ReviewStory, SessionReviewTimeline (+4 more)

### Community 23 - "dashboard-top-bar.tsx"
Cohesion: 0.17
Nodes (20): lucide-react, BrandMark(), DashboardNav(), DashboardNavItem, DashboardNavProps, ICONS, NavPendingHint(), DashboardSidebar() (+12 more)

### Community 24 - "media-student-authz.test.ts"
Cohesion: 0.08
Nodes (23): assertCanAccessStudent, assertCanEditStoryContent, assertCanReadSession, learningSessionFindUnique, listActiveStudentsForSessionMock, mediaAssetAggregate, mediaAssetCreate, mediaAssetDelete (+15 more)

### Community 25 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, @base-ui/react@^1.9.0, better-auth@^1.7.7, cn@^0.4.0, @fontsource/comic-neue@^5.3.0, lucide-react@^1.57.0, nanoid@^6.0.2, next@16.5.2 (+15 more)

### Community 26 - "AuthzError"
Cohesion: 0.21
Nodes (10): assertCanLeadSession(), AuthzError, readSessionUser(), assertCanManageSession(), ensureSessionStudent(), SessionStudentRow, assertCanLeadSession, learningSessionUpdate (+2 more)

### Community 27 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 28 - "loadMediaUrl"
Cohesion: 0.13
Nodes (22): CoverThumb(), estimateSpeechSeconds(), formatClock(), IMAGE_SIZE, ImageVariant, MediaRef, PageAudioButton(), onPlayClick() (+14 more)

### Community 29 - "button.tsx"
Cohesion: 0.11
Nodes (23): class-variance-authority@^0.7.1, @base-ui/react, class-variance-authority, fetchSignedMediaUrl(), MediaPreview(), PageMediaItem, PageMediaUploader, PageMediaUploaderHandle (+15 more)

### Community 30 - "student-report-panel.tsx"
Cohesion: 0.42
Nodes (13): AnswerCards(), DeltaChip(), deltaLabel(), pct(), PHASE_LABEL, PhaseScoreCard(), ScoreRing(), scoreText() (+5 more)

### Community 31 - "Access Control — CERMIN"
Cohesion: 0.13
Nodes (15): 10. Audit events (minimum), 11. Threat notes, 1. Principles, 2. Roles, 3. Relationship rules, 4. Permission matrix, 5. Server API surface (policy helpers), 6. Story status transitions (+7 more)

### Community 32 - "PagesEditor"
Cohesion: 0.15
Nodes (17): cx(), draftsFromPages(), hydrateFromCache(), mergeMedia(), mergePages(), normalizeDraft(), PagesEditor(), movePage() (+9 more)

### Community 33 - "ui-skin.ts"
Cohesion: 0.39
Nodes (4): UI_SKIN_COOKIE, UiSkinDb, UiSkinDom, uiSkinToDom()

### Community 34 - "PRD — CERMIN"
Cohesion: 0.11
Nodes (19): 10. Fase setelah MVP, 1. Ringkasan produk, 2. Persona & peran, 3. Functional requirements, 4. Non-functional requirements, 5.1 Invite terapis/ortu, 5.2 Kelola murid & assignment, 5.3 Buat cerita (+11 more)

### Community 35 - "story.ts"
Cohesion: 0.06
Nodes (46): resolveStoryCoverMediaId(), storyCoverMediaWhere, fetchPublishedStoriesForSession(), ActionErr, ActionOk, ActionResult, excerptText(), getCachedCategoriesForFilter (+38 more)

### Community 36 - "requireSession"
Cohesion: 0.12
Nodes (30): BantuanPage(), CARDS, PHASES, AUTHORING_TAB_IDS, AuthoringStepId, parseAuthoringTab(), allowedTargets(), canEditContent() (+22 more)

### Community 37 - "session-start-flow.tsx"
Cohesion: 0.16
Nodes (16): 1. Ringkasan masalah, CategoryCard, CategoryCoverThumb(), excerpt(), isWizardStep(), Progress(), readWizardFromLocation(), SessionStartFlow() (+8 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 39 - "user-account-menu.test.tsx"
Cohesion: 0.25
Nodes (7): @testing-library/react@^16.3.3, @testing-library/react, push, refresh, replace, signOut, uploadUserAvatar

### Community 40 - "Dual UI skin (CERMIN / Windows XP) — Design"
Cohesion: 0.11
Nodes (18): 1. Goal, 2. Decisions (locked), 3. Architecture, 4.1 Prisma, 4.2 Cookie, 4.3 Validation / actions, 4. Data model, 5.1 Top bar (+10 more)

### Community 41 - "FAQ & Petunjuk penggunaan (Bantuan) — Design"
Cohesion: 0.12
Nodes (14): 10. Success criteria, 1. Goal, 2. Decisions (locked), 3.1 `FaqItem`, 3.2 `GuideDocument`, 3. Data model, 4. Storage & akses media, 5. Authz (+6 more)

### Community 42 - "scripts"
Cohesion: 0.12
Nodes (16): scripts, build, db:migrate, db:seed, db:studio, dev, lint, start (+8 more)

### Community 43 - "ulasan/[sessionId]/page.tsx"
Cohesion: 0.32
Nodes (12): AnswerList(), BlockRow(), compareLine(), formatDuration(), gapAfter(), headingFor(), percent(), ScoreReadout() (+4 more)

### Community 44 - "PageMcqEditor"
Cohesion: 0.22
Nodes (14): addChoice(), openEdit(), formFromQuestion(), defaultChoices(), draftFromSeed(), PageMcqEditor(), ensureDraft(), onAddChoice() (+6 more)

### Community 45 - "assessment-admin-client.tsx"
Cohesion: 0.20
Nodes (10): AssessmentBank, ChoiceDraft, FormState, PageMcqChoiceDraft, PageMcqDraft, PageMcqSeed, AssessmentQuestionAdmin, MCQ_MAX_CHOICES (+2 more)

### Community 46 - "3. Entity definitions"
Cohesion: 0.13
Nodes (15): 3. Entity definitions, InviteToken / UserPreference / AuditLog, LearningSession, MediaAsset, PageMcq / PageMcqChoice, ParentLink, SessionMcqResponse, SessionObservation (+7 more)

### Community 47 - "transitionStoryStatus"
Cohesion: 0.15
Nodes (12): CERMIN MVP Implementation Plan, File structure (lock-in), Out of plan (Phase 2 — do not implement in this plan), Self-review, Task 10: E2E Playwright + polish, Task 1: Scaffold Next.js + tooling, Task 2: Prisma schema + seed, Task 3: Better Auth + login page (+4 more)

### Community 48 - "UI Design System — CERMIN"
Cohesion: 0.14
Nodes (14): 10. Motion, 11. Copy & tone (ID), 12. Anti-patterns, 1. Tujuan desain, 2. Dua permukaan, 3. Prinsip, 4. Tipografi, 5. Warna (arah awal — CSS variables) (+6 more)

### Community 49 - "actions/media.ts"
Cohesion: 0.16
Nodes (15): onRemove(), onUpload(), checkRateLimit(), ActionErr, ActionOk, ActionResult, AUDIO_MIMES, deleteMedia() (+7 more)

### Community 50 - "help-actions.test.ts"
Cohesion: 0.20
Nodes (9): faqItemCreate, faqItemDelete, faqItemFindMany, faqItemFindUnique, faqItemUpdate, requireRole, requireSession, revalidatePath (+1 more)

### Community 51 - "pengaturan/page.tsx"
Cohesion: 0.22
Nodes (10): PengaturanContent(), PengaturanPage(), metadata, RootLayout(), viewport, ServiceWorkerRegister(), APP_NAME, APP_VERSION (+2 more)

### Community 52 - "updateMyPreference"
Cohesion: 0.19
Nodes (15): PreferenceForm(), onSubmit(), PreferenceFormProps, PREVIEW_CLASS, SIZES, SKINS, PreferenceSnapshot, SKINS (+7 more)

### Community 53 - "helpers.ts"
Cohesion: 0.31
Nodes (11): adminEmail, adminPassword, ensureChildModeFixture(), ensureCredentialUser(), ensureDisabledUser(), ensureIsolationFixture(), expectDashboard(), getPrisma() (+3 more)

### Community 54 - "CalmSenseBackdrop"
Cohesion: 0.18
Nodes (15): BelajarLayout(), SesiFullscreenLayout(), CalmSenseBackdrop(), OpenBookCue(), Props, SoftHills(), Variant, SessionEnterFullscreen() (+7 more)

### Community 55 - "Product"
Cohesion: 0.17
Nodes (11): Accessibility & Inclusion, Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Positioning, Product (+3 more)

### Community 56 - "edit-student-profile-form.tsx"
Cohesion: 0.29
Nodes (9): TambahMuridContent(), TambahMuridPage(), CreateStudentForm(), onSubmit(), resetForm(), EditStudentProfileForm(), onSubmit(), EditStudentProfileFormProps (+1 more)

### Community 57 - "BRD — CERMIN (CERita MIRip Aku)"
Cohesion: 0.18
Nodes (11): 10. Persetujuan, 1. Ringkasan eksekutif, 2. Masalah bisnis, 3. Tujuan, 4. Di luar ruang lingkup (MVP), 5. Pemangku kepentingan, 6. Asumsi & keputusan terkunci, 7. Metrik sukses (awal) (+3 more)

### Community 58 - "Roadmap — CERMIN"
Cohesion: 0.18
Nodes (11): 0. Status repo (aktual), 1. Phases, 2. Cara jalanin lokal (sekarang), 3. Risks register, 4. Definition of Done — MVP runtime, 5. Gate berikutnya, Phase 0 — Foundation, Phase 1 — MVP inti belajar (+3 more)

### Community 59 - "CERMIN Platform Design"
Cohesion: 0.18
Nodes (11): Access control, Architecture, CERMIN Platform Design, Context, Data model, Decisions, Next step, Out of scope (MVP) (+3 more)

### Community 60 - "Test Plan — CERMIN"
Cohesion: 0.18
Nodes (11): 10. Non-goals (MVP testing), 1. Tujuan, 2. Test layers, 3. Priority cases — Unit, 4. Priority cases — Integration, 5. Priority cases — E2E, 6. A11y checks, 7. Test data fixtures (+3 more)

### Community 61 - "dotenv"
Cohesion: 0.13
Nodes (11): @prisma/adapter-pg@^7.10.0, dotenv@^18.0.7, prisma@7.10.0, @vitejs/plugin-react@^6.1.2, hasDatabase, dotenv, prisma, @prisma/adapter-pg (+3 more)

### Community 62 - "theme-switcher.tsx"
Cohesion: 0.24
Nodes (8): ActionErr, ActionOk, ActionResult, preferenceSelect, textSizeSchema, uiSkinSchema, UpdatePreferenceInput, updatePreferenceSchema

### Community 63 - "vitest"
Cohesion: 0.09
Nodes (16): vitest, auditCount, auditFindMany, requireRole, assertCanAccessStudent, learningSessionFindUnique, requireSession, MediaRef (+8 more)

### Community 64 - "dashboard-shell.ts"
Cohesion: 0.23
Nodes (12): DashboardAside(), DashboardHeader(), DashboardLayout(), DashboardSidebarFallback(), DashboardTopBarFallback(), DbBlip(), getBrandingPublic, getCachedBrandingPublic (+4 more)

### Community 65 - "select.tsx"
Cohesion: 0.24
Nodes (3): SelectContent(), SelectScrollDownButton(), SelectScrollUpButton()

### Community 67 - "Dual UI Skin (CERMIN / XP) Implementation Plan"
Cohesion: 0.14
Nodes (11): Dual UI Skin (CERMIN / XP) Implementation Plan, Self-review, Task 1: Create feature branch, Task 2: Prisma `UiSkin` + migration, Task 3: Zod + preference actions + cookie helper, Task 4: Root layout `data-theme`, Task 5: XP CSS skin (tokens + chrome), Task 6: ThemeSwitcher + top bar + preference form (+3 more)

### Community 68 - "authz-actions.test.ts"
Cohesion: 0.17
Nodes (11): assertCanLeadSession, learningSessionCreate, parentLinkCreate, requireRole, requireSession, revalidatePath, storyFindUnique, studentCreate (+3 more)

### Community 69 - "session-phase-authz.test.ts"
Cohesion: 0.10
Nodes (19): assertCanLeadSession, assessmentQuestionAggregate, assessmentQuestionCreate, deleteMany, learningSessionCreate, learningSessionFindFirst, learningSessionFindMany, learningSessionFindUnique (+11 more)

### Community 70 - "status-timeline.tsx"
Cohesion: 0.17
Nodes (15): ACTION_LABEL, StatusActions(), onTransition(), cx(), FORWARD_ACTION, ICONS, PIPELINE, pipelineIndex() (+7 more)

### Community 71 - "dashboard-breadcrumbs.tsx"
Cohesion: 0.33
Nodes (6): DashboardBreadcrumbs(), DashboardBreadcrumbsProps, BreadcrumbCrumb, buildDashboardBreadcrumbs(), labelForSegment(), SEGMENT_LABEL

### Community 72 - "cn"
Cohesion: 0.08
Nodes (3): cn, LandingHeaderProps, NAV

### Community 73 - "actions/audit.ts"
Cohesion: 0.15
Nodes (23): AuditPage(), toInput(), AuditLogList(), formatMetadata(), Props, DEFAULT_PAGE_SIZE, first(), ListQueryInput (+15 more)

### Community 74 - "Setup Supabase — CERMIN"
Cohesion: 0.25
Nodes (8): 1. Buat proyek, 2. Connection string untuk Prisma, 3. Storage bucket private, 4. API keys, 5. Migrasi & seed (setelah `.env.local` siap), 6. Checklist keamanan, Checklist singkat, Setup Supabase — CERMIN

### Community 75 - "allowBuilds"
Cohesion: 0.22
Nodes (8): allowBuilds, esbuild, prisma, @prisma/engines, sharp, unrs-resolver, workerd, minimumReleaseAgeExclude

### Community 76 - "addObservation"
Cohesion: 0.21
Nodes (9): ObservationItem, ObservationPanel(), onSave(), applyDomainLocks(), addObservation(), assertCanReadSession(), listPublishedStoryCards(), listSessionDomains() (+1 more)

### Community 77 - "next"
Cohesion: 0.25
Nodes (6): nextConfig, next, BuatCeritaContent(), BuatCeritaPage(), CreateStoryForm(), ROADMAP

### Community 78 - "[0.2.0] — 2026-10-15"
Cohesion: 0.29
Nodes (6): [0.1.0] — 2026-10-15, [0.2.0] — 2026-10-15, Catatan instalasi, Changelog, Ditambahkan, Ditambahkan

### Community 79 - "Docker — CERMIN (dev + hot reload)"
Cohesion: 0.29
Nodes (7): 1. Apa yang dijalankan Docker, 2. Prasyarat, 3. Perintah, 4. Hot reload, 5. Tanpa Docker (opsional), 6. Produksi, Docker — CERMIN (dev + hot reload)

### Community 80 - "pratinjau/page.tsx"
Cohesion: 0.20
Nodes (11): CeritaPratinjauPage(), instant, SignMediaInput, signMediaUrls(), batchGetCachedSignedUrls(), batchSetCachedSignedUrls(), cache, CacheEntry (+3 more)

### Community 81 - "guides.ts"
Cohesion: 0.10
Nodes (30): Task 10: Seed FAQ + integration authz tests, Task 8: FAQ panel UI, 7. Server actions (ringkas), ActionErr, ActionOk, ActionResult, createFaq(), deleteFaq() (+22 more)

### Community 82 - "File map"
Cohesion: 0.18
Nodes (11): FAQ & Petunjuk (Bantuan) Implementation Plan, File map, Placeholder scan, Spec coverage (self-review), Task 11: Manual verification checklist, Task 1: Prisma schema + migration, Task 2: Zod validations + audit action names, Task 4: FAQ server actions (TDD authz) (+3 more)

### Community 83 - "CERMIN — CERita MIRip Aku"
Cohesion: 0.33
Nodes (6): CERMIN — CERita MIRip Aku, Docs, Jalankan lokal (Docker + hot reload), Stack, Tanpa Docker, Tes

### Community 84 - "queries/session-cohort.ts"
Cohesion: 0.19
Nodes (13): buildSessionCohortSummary(), COHORT_WINDOW_MS, CohortAnswer, CohortSession, score(), ScoreCount, SessionCohortSummary, activeStudentIdsForLeader() (+5 more)

### Community 85 - "lib/audit.ts"
Cohesion: 0.18
Nodes (12): OPTIONAL_AUDIT_ACTIONS, REQUIRED_AUDIT_ACTIONS, RequiredAuditAction, isSensitiveAuditKey(), sanitizeAuditMetadata(), sanitizeValue(), SENSITIVE_KEY_EXACT, AuditActionName (+4 more)

### Community 86 - "Prisma (CERMIN MVP)"
Cohesion: 0.40
Nodes (4): Apply migrations + seed, Prisma 7 notes, Prisma (CERMIN MVP), Private media bucket (`cermin-media`)

### Community 88 - "student-detail-tabs.tsx"
Cohesion: 0.17
Nodes (17): parseTab(), Props, StudentDetailTabs(), onPopState(), TAB_OPTIONS, TabValue, Props, SesiPageTabs() (+9 more)

### Community 96 - "student-avatar-uploader.tsx"
Cohesion: 0.31
Nodes (6): initials(), StudentAvatarUploader(), StudentAvatarUploaderProps, Avatar(), AvatarFallback(), AvatarImage()

### Community 98 - "branding-public.ts"
Cohesion: 0.17
Nodes (12): BrandMarkProps, LandingFooter(), LandingFooterProps, Props, brandingLogoSrc(), BrandingPublic, BrandingSocial, EMPTY_BRANDING (+4 more)

### Community 99 - "mcq-storage.ts"
Cohesion: 0.35
Nodes (9): GET(), createAvatarSignedUrl(), createMcqImageSignedUrl(), createMcqImagesSignedUrlMap(), MCQ_BUCKET, getCachedSignedUrl(), setCachedSignedUrl(), getSupabaseAdmin() (+1 more)

### Community 102 - "db.ts"
Cohesion: 0.11
Nodes (18): @prisma/client, categoryIdSchema, createPool(), createPrismaClient(), dbRetry, discardPoolAndClient(), getPrismaClient(), globalForPrisma (+10 more)

### Community 103 - "assessments.ts"
Cohesion: 0.09
Nodes (23): ActionErr, ActionOk, ActionResult, assertCanManageSession(), bankForSessionPhase(), kindForSessionPhase(), listStoryEvaluationQuestions(), submitAssessmentAnswer() (+15 more)

### Community 104 - "ERD — CERMIN"
Cohesion: 0.29
Nodes (7): 1. Diagram (logical), 2. Cardinality summary, 4. Indexes (minimum), 5. Media storage mapping, 6. Seed data, 7. Out of schema (intentionally), ERD — CERMIN

### Community 105 - "avatar-storage.ts"
Cohesion: 0.13
Nodes (14): GET(), AVATAR_BUCKET, AVATAR_MAX_BYTES, AVATAR_SIGNED_TTL_SECONDS, IMAGE_MIMES, MIME_EXT, studentFamilyPhotoKey(), userAvatarKey() (+6 more)

### Community 106 - "dashboard.ts"
Cohesion: 0.33
Nodes (8): SessionUser, buildSessionWhere(), buildStudentWhere(), DashboardSummary, getDashboardSummary(), RecentSessionSummary, resolveAllowedStudentIds(), tipForRole()

### Community 107 - "landing-page.tsx"
Cohesion: 0.13
Nodes (19): Home(), HomeGate(), metadata, LandingFaq(), Props, LandingHeader(), LandingInstitutionBar(), CAROUSEL_SLIDES (+11 more)

### Community 108 - "session-reader.tsx"
Cohesion: 0.10
Nodes (35): FlipDir, prefersReducedMotion(), resolvePortrait(), SessionReader(), finishDomainAfterEval(), onBackToHub(), onEndSession(), onFinishStory() (+27 more)

### Community 109 - "format-date.ts"
Cohesion: 0.16
Nodes (13): ArchiveStudentButton(), MuridDetailContent(), MuridDetailLoader(), MuridDetailPage(), STATUS_LABEL, Props, STATUS_LABEL, StatusBadge() (+5 more)

### Community 110 - "enter-domain-cursor.test.ts"
Cohesion: 0.22
Nodes (8): learningSessionFindUnique, learningSessionUpdate, requireSession, revalidatePath, sessionDomainProgressUpsert, storyFindMany, storyPageCount, transaction

### Community 111 - "next"
Cohesion: 0.15
Nodes (21): react, Props, StoryCoverUploader(), StoryMetaForm(), AssignTherapistForm(), TherapistOption, LinkParentForm(), ParentOption (+13 more)

### Community 112 - "enter-domain-order.test.ts"
Cohesion: 0.40
Nodes (4): learningSessionFindUnique, requireSession, revalidatePath, storyFindMany

### Community 113 - "AGENTS — CERMIN"
Cohesion: 0.25
Nodes (7): AGENTS — CERMIN, Baca dulu (sesuai tugas), Invarian non-nego, Lokasi kode, Produk, Stack, This is NOT the Next.js you know

### Community 114 - "install-hint.tsx"
Cohesion: 0.43
Nodes (5): BeforeInstallPromptEvent, getIosSnapshot(), getStandaloneSnapshot(), InstallHint(), subscribeDisplayMode()

### Community 115 - "session-start-entry.tsx"
Cohesion: 0.15
Nodes (19): SessionStartEntry(), onPickStudent(), statusLabel(), statusPillClass(), studentAvatarClass(), studentCardClass(), ResetSessionButton(), onClick() (+11 more)

### Community 116 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.4.0, eslint, eslint-config-next

### Community 117 - "query-performance-enhancement.test.ts"
Cohesion: 0.10
Nodes (20): GET(), GET(), createCategoryCoverSignedUrl(), assertCanAccessStudent, assertCanReadSession, learningSessionCount, learningSessionFindMany, learningSessionFindUnique (+12 more)

### Community 118 - "evaluations.ts"
Cohesion: 0.12
Nodes (23): pageMcqChoiceKey(), pageMcqPromptKey(), ActionErr, ActionOk, ActionResult, deletePageMcq(), getPageMcq(), loadPageForEdit() (+15 more)

### Community 119 - "actions/branding.ts"
Cohesion: 0.31
Nodes (13): deleteAvatarObject(), uploadAvatarObject(), validateAvatarFile(), brandingLogoKey(), safeRevalidateTag(), parsePhotoSlot(), uploadStudentAvatar(), uploadUserAvatar() (+5 more)

### Community 120 - "sonner.tsx"
Cohesion: 0.33
Nodes (4): next-themes@^0.4.6, sonner@^2.0.8, next-themes, sonner

### Community 121 - "assignment-actions.tsx"
Cohesion: 0.48
Nodes (6): EndAssignmentButton(), onEnd(), UnlinkParentButton(), onUnlink(), endTherapistAssignment(), unlinkParent()

### Community 122 - "toActionError"
Cohesion: 0.15
Nodes (29): Task 6: Students + assignments + parent links, Task 9: Guide panel UI (list + preview + upload), onSubmit(), onSubmit(), onSubmit(), onSubmit(), onSubmit(), toActionError() (+21 more)

### Community 126 - "avatars.ts"
Cohesion: 0.10
Nodes (22): Desain — Foto profil keluarga murid, Di luar lingkup, Keputusan, GET(), parseSlot(), StudentPhotoSlot, ActionErr, ActionOk (+14 more)

## Knowledge Gaps
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `next` to `delete-story-dialog.tsx`, `sesi/page.tsx`, `PageLoading`, `SessionHubShell`, `package.json`, `access.ts`, `students.ts`, `user-account-menu.tsx`, `sessions.ts`, `story-preview-panel.tsx`, `queries/session-review.ts`, `dashboard-top-bar.tsx`, `dependencies`, `loadMediaUrl`, `button.tsx`, `requireSession`, `session-start-flow.tsx`, `assessment-admin-client.tsx`, `pengaturan/page.tsx`, `updateMyPreference`, `CalmSenseBackdrop`, `edit-student-profile-form.tsx`, `dashboard-shell.ts`, `select.tsx`, `status-timeline.tsx`, `cn`, `addObservation`, `next`, `queries/session-cohort.ts`, `student-detail-tabs.tsx`, `student-avatar-uploader.tsx`, `branding-public.ts`, `landing-page.tsx`, `session-reader.tsx`, `install-hint.tsx`, `session-start-entry.tsx`, `assignment-actions.tsx`, `avatars.ts`?**
  _High betweenness centrality (0.144) - this node is a cross-community bridge._
- **Should `delete-story-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09993011879804332 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `delete-story-dialog.tsx`, `cerita/page.tsx`, `dashboard/page.tsx`, `PageLoading`, `SessionHubShell`, `invites.ts`, `package.json`, `access.ts`, `students.ts`, `user-account-menu.tsx`, `sessions.ts`, `query-performance-optimizations.test.ts`, `dashboard-top-bar.tsx`, `dependencies`, `loadMediaUrl`, `button.tsx`, `student-report-panel.tsx`, `story.ts`, `requireSession`, `session-start-flow.tsx`, `ulasan/[sessionId]/page.tsx`, `assessment-admin-client.tsx`, `pengaturan/page.tsx`, `edit-student-profile-form.tsx`, `theme-switcher.tsx`, `dashboard-shell.ts`, `status-timeline.tsx`, `dashboard-breadcrumbs.tsx`, `cn`, `actions/audit.ts`, `addObservation`, `pratinjau/page.tsx`, `guides.ts`, `student-detail-tabs.tsx`, `student-avatar-uploader.tsx`, `branding-public.ts`, `mcq-storage.ts`, `db.ts`, `assessments.ts`, `avatar-storage.ts`, `landing-page.tsx`, `session-reader.tsx`, `format-date.ts`, `next`, `session-start-entry.tsx`, `query-performance-enhancement.test.ts`, `evaluations.ts`, `actions/branding.ts`, `assignment-actions.tsx`, `avatars.ts`?**
  _High betweenness centrality (0.125) - this node is a cross-community bridge._
- **Should `SessionHubShell` be split into smaller, more focused modules?**
  _Cohesion score 0.12698412698412698 - nodes in this community are weakly interconnected._
- **Why does `requireSession` connect `requireSession` to `cerita/page.tsx`, `sesi/page.tsx`, `AssessmentAdminClient`, `PageLoading`, `SessionHubShell`, `invites.ts`, `access.ts`, `students.ts`, `sessions.ts`, `query-performance-optimizations.test.ts`, `queries/session-review.ts`, `AuthzError`, `story.ts`, `session-start-flow.tsx`, `pengaturan/page.tsx`, `updateMyPreference`, `theme-switcher.tsx`, `dashboard-shell.ts`, `status-timeline.tsx`, `addObservation`, `next`, `pratinjau/page.tsx`, `guides.ts`, `queries/session-cohort.ts`, `mcq-storage.ts`, `db.ts`, `assessments.ts`, `dashboard.ts`, `session-reader.tsx`, `format-date.ts`, `session-start-entry.tsx`, `query-performance-enhancement.test.ts`, `evaluations.ts`, `actions/branding.ts`, `toActionError`, `avatars.ts`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `invites.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05747126436781609 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.0773109243697479 - nodes in this community are weakly interconnected._