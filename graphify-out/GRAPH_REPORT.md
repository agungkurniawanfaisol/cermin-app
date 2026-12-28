# Graph Report - cermin-app  (2026-12-29)

## Corpus Check
- 356 files · ~145,096 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: .woff2 5, (none) 2, .ico 2)

## Summary
- 2167 nodes · 5306 edges · 127 communities (113 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 72 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d451a005`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- delete-story-dialog.tsx
- cerita/page.tsx
- sesi/page.tsx
- AssessmentAdminClient
- dashboard/page.tsx
- PageLoading
- user-account-menu.tsx
- invite-disable-authz.test.ts
- SessionHubShell
- invites.ts
- package.json
- 7. Bentuk laporan audit yang wajib dihasilkan
- disabled-and-transitions.test.ts
- seed.ts
- students.ts
- faqs.ts
- Design System: CERMIN
- vitest
- sessions.ts
- web
- page-media.tsx
- query-performance-optimizations.test.ts
- murid/[id]/page.tsx
- dashboard-top-bar.tsx
- media-student-authz.test.ts
- dependencies
- AuthzError
- components.json
- loadMediaUrl
- story-detail-client.tsx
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
- @prisma/client
- PageMcqEditor
- assessment-phase.tsx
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
- access.ts
- BRD — CERMIN (CERita MIRip Aku)
- Roadmap — CERMIN
- CERMIN Platform Design
- Test Plan — CERMIN
- dotenv
- theme-switcher.tsx
- update-session-student.test.ts
- dashboard-shell.ts
- select.tsx
- Dual UI Skin (CERMIN / XP) Implementation Plan
- session-list.tsx
- session-phase-authz.test.ts
- assessment-admin-client.tsx
- dashboard-breadcrumbs.tsx
- list-query.ts
- Setup Supabase — CERMIN
- allowBuilds
- addObservation
- actions/audit.ts
- [0.2.0] — 2026-10-15
- Docker — CERMIN (dev + hot reload)
- prisma
- guides.ts
- File map
- CERMIN — CERita MIRip Aku
- queries/session-cohort.ts
- lib/audit.ts
- Prisma (CERMIN MVP)
- compress-image.ts
- AGENTS — CERMIN
- sw.js
- cerita/[id]/page.tsx
- branding-public.ts
- murid/page.tsx
- db.ts
- assessments.ts
- ERD — CERMIN
- vitest
- CERMIN — Redesign Mulai Sesi: Kategori → Cerita → Player
- landing-page.tsx
- session-reader.tsx
- format-date.ts
- enter-domain-cursor.test.ts
- next
- guides/[id]/route.ts
- students.ts
- auth.ts
- session-start-entry.tsx
- lucide-react
- query-performance-enhancement.test.ts
- evaluations.ts
- actions/branding.ts
- transitionStoryStatus
- assignment-actions.tsx
- toActionError
- sonner.tsx
- loadOrNull
- avatars.ts
- eslint.config.mjs

## God Nodes (most connected - your core abstractions)
1. `requireSession` - 100 edges
2. `next` - 93 edges
3. `react` - 89 edges
4. `AuthzError` - 85 edges
5. `toActionError()` - 69 edges
6. `writeAudit()` - 68 edges
7. `Button()` - 66 edges
8. `vitest` - 64 edges
9. `lucide-react` - 52 edges
10. `requireRole()` - 51 edges

## Surprising Connections (you probably didn't know these)
- `Task 7: Stories, pages, status workflow` --references--> `transitionStoryStatus()`  [INFERRED]
  docs/superpowers/plans/2026-10-15-cermin-mvp.md → src/server/actions/stories.ts
- `Task 5: Invites + user management (Admin)` --references--> `writeAudit()`  [INFERRED]
  docs/superpowers/plans/2026-10-15-cermin-mvp.md → src/lib/audit.ts
- `4. Priority cases — Integration` --references--> `writeAudit()`  [INFERRED]
  docs/TEST-PLAN.md → src/lib/audit.ts
- `Invarian non-nego` --references--> `assertCanAccessStudent()`  [INFERRED]
  AGENTS.md → src/server/policies/access.ts
- `1. Principles` --references--> `assertCanAccessStudent()`  [INFERRED]
  docs/ACCESS-CONTROL.md → src/server/policies/access.ts

## Import Cycles
- None detected.

## Communities (127 total, 14 thin omitted)

### Community 0 - "delete-story-dialog.tsx"
Cohesion: 0.11
Nodes (40): ChangeStoryDialog(), ChangeStoryDialogProps, answerImageMax(), answersGridClass(), Feedback, getAudioContextClass(), PageMcqBlock(), onSelect() (+32 more)

### Community 1 - "cerita/page.tsx"
Cohesion: 0.31
Nodes (9): CeritaContent(), CeritaPage(), toInput(), hrefFor(), ListPagination(), ListPaginationProps, ContinueIcon(), StoryList() (+1 more)

### Community 2 - "sesi/page.tsx"
Cohesion: 0.24
Nodes (14): filterCacheKey(), MulaiPanel(), parseTab(), RingkasCard(), RingkasPanel(), RiwayatPanel(), ScoreBar(), SesiBodySkeleton() (+6 more)

### Community 3 - "AssessmentAdminClient"
Cohesion: 0.23
Nodes (12): AssessmentAdminClient(), closeModal(), onDeactivate(), onSubmit(), openCreate(), resetForm(), blankChoices(), blankForm() (+4 more)

### Community 4 - "dashboard/page.tsx"
Cohesion: 0.06
Nodes (47): DashboardPage(), studentStatLabel(), AnswerList(), BlockRow(), compareLine(), formatDuration(), gapAfter(), headingFor() (+39 more)

### Community 5 - "PageLoading"
Cohesion: 0.19
Nodes (17): BelajarLoading(), BelajarSessionContent(), BelajarSessionPage(), JalankanContent(), JalankanSesiPage(), instant, TerimaUndanganContent(), TerimaUndanganPage() (+9 more)

### Community 6 - "user-account-menu.tsx"
Cohesion: 0.08
Nodes (30): onUploadChoice(), onUploadPrompt(), uploadSharedImage(), onUpload(), initials(), StudentAvatarUploader(), onFileChange(), StudentAvatarUploaderProps (+22 more)

### Community 7 - "invite-disable-authz.test.ts"
Cohesion: 0.22
Nodes (8): checkRateLimit, getRequestIp, inviteCreate, requireRole, revalidatePath, userFindUnique, userUpdate, writeAudit

### Community 8 - "SessionHubShell"
Cohesion: 0.13
Nodes (20): EvaluationPanel(), AssessPhase, Props, SessionHubShell(), ensureQuestions(), goPhase(), leaveWithoutEnding(), formatElapsed() (+12 more)

### Community 9 - "invites.ts"
Cohesion: 0.08
Nodes (32): zod, onSubmit(), Bucket, buckets, checkRateLimit(), RATE_LIMIT_MESSAGE, RateLimitResult, getRequestIp() (+24 more)

### Community 10 - "package.json"
Cohesion: 0.08
Nodes (33): shadcn@^4.21.4, devDependencies, jsdom@^30.1.2, playwright@^1.64.1, @playwright/test@^1.64.1, tailwindcss@^4, @tailwindcss/turbopack@^4, @testing-library/jest-dom@^7.0.1 (+25 more)

### Community 11 - "7. Bentuk laporan audit yang wajib dihasilkan"
Cohesion: 0.06
Nodes (34): 1. Pahami project yang sedang berjalan, 1. Prinsip umum storyboard, 2. Daftar 21 layar yang harus diperiksa, 2. Periksa UI aktual, 3. Alur navigasi utama yang diharapkan, 3. Bandingkan dengan 21 layar storyboard, 4. Audit alur sesi — fokus utama, 4. Catatan dan hal yang belum final dalam storyboard (+26 more)

### Community 12 - "disabled-and-transitions.test.ts"
Cohesion: 0.13
Nodes (13): canPublishStory(), PolicyUser, admin, disabled, ortu, terapis, admin, ortu (+5 more)

### Community 13 - "seed.ts"
Cohesion: 0.10
Nodes (37): COVER_PALETTES, crc32(), createAssessmentSeedQuestions(), DOMAIN_SEEDS, ensureAssessmentBank(), ensureAssignment(), ensureCategories(), ensureCategoryCover() (+29 more)

### Community 14 - "students.ts"
Cohesion: 0.11
Nodes (22): ActionErr, ActionOk, ActionResult, ArchiveStudentInput, archiveStudentSchema, AssignTherapistInput, assignTherapistSchema, boolFromForm (+14 more)

### Community 15 - "faqs.ts"
Cohesion: 0.20
Nodes (11): Task 10: Seed FAQ + integration authz tests, Task 8: FAQ panel UI, ActionErr, ActionOk, ActionResult, createFaq(), deleteFaq(), ListedFaq (+3 more)

### Community 16 - "Design System: CERMIN"
Cohesion: 0.07
Nodes (26): Buttons, Cards / Containers, Child mode controls, Colors, Components, Design System: CERMIN, Do:, Do's and Don'ts (+18 more)

### Community 17 - "vitest"
Cohesion: 0.13
Nodes (9): vitest, auditCount, auditFindMany, requireRole, assertCanAccessStudent, learningSessionFindUnique, requireSession, MediaRef (+1 more)

### Community 18 - "sessions.ts"
Cohesion: 0.08
Nodes (37): handleOpenChange(), resolveStoryCoverMediaId(), storyCoverMediaWhere, ActionErr, ActionOk, ActionResult, AdvanceSessionPhaseResult, DomainProgressRow (+29 more)

### Community 19 - "web"
Cohesion: 0.07
Nodes (26): context, dockerfile, path, required, BETTER_AUTH_URL, CHOKIDAR_USEPOLLING, CI, HOSTNAME (+18 more)

### Community 20 - "page-media.tsx"
Cohesion: 0.14
Nodes (15): PreviewEvaluation, PreviewPage, PreviewPageMedia, Props, resolvePageMedia(), StoryPreviewPanel(), estimateSpeechSeconds(), formatClock() (+7 more)

### Community 21 - "query-performance-optimizations.test.ts"
Cohesion: 0.25
Nodes (7): assertCanAccessStudent, guideDocumentFindUnique, requireSession, storyFindUnique, storyPageCount, storyQueryRaw, studentFindUnique

### Community 22 - "murid/[id]/page.tsx"
Cohesion: 0.08
Nodes (46): ArchiveStudentButton(), MuridDetailContent(), MuridDetailLoader(), MuridDetailPage(), STATUS_LABEL, parseTab(), Props, StudentDetailTabs() (+38 more)

### Community 23 - "dashboard-top-bar.tsx"
Cohesion: 0.17
Nodes (19): BrandMark(), DashboardNav(), DashboardNavItem, DashboardNavProps, ICONS, NavPendingHint(), DashboardSidebar(), toggleCollapsed() (+11 more)

### Community 24 - "media-student-authz.test.ts"
Cohesion: 0.08
Nodes (23): assertCanAccessStudent, assertCanEditStoryContent, assertCanReadSession, learningSessionFindUnique, listActiveStudentsForSessionMock, mediaAssetAggregate, mediaAssetCreate, mediaAssetDelete (+15 more)

### Community 25 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, @base-ui/react@^1.9.0, better-auth@^1.7.7, class-variance-authority@^0.7.1, cn@^0.4.0, @fontsource/comic-neue@^5.3.0, lucide-react@^1.57.0, nanoid@^6.0.2 (+16 more)

### Community 26 - "AuthzError"
Cohesion: 0.26
Nodes (10): updateSessionStudent(), assertCanLeadSession(), AuthzError, assertCanManageSession(), ensureSessionStudent(), SessionStudentRow, assertCanLeadSession, learningSessionUpdate (+2 more)

### Community 27 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 28 - "loadMediaUrl"
Cohesion: 0.22
Nodes (16): CoverThumb(), PageImage(), CoverImage(), DomainCover(), DomainGrid(), openDomain(), domainSubtitle(), Props (+8 more)

### Community 29 - "story-detail-client.tsx"
Cohesion: 0.15
Nodes (13): @base-ui/react, class-variance-authority, cn, fetchSignedMediaUrl(), MediaPreview(), PageMediaUploader, storyImageInputId(), UploadedMediaPayload (+5 more)

### Community 31 - "Access Control — CERMIN"
Cohesion: 0.14
Nodes (14): 10. Audit events (minimum), 11. Threat notes, 1. Principles, 2. Roles, 3. Relationship rules, 4. Permission matrix, 5. Server API surface (policy helpers), 6. Story status transitions (+6 more)

### Community 32 - "PagesEditor"
Cohesion: 0.14
Nodes (17): PageMediaUploaderHandle, cx(), draftsFromPages(), EditorCache, editorCache, hydrateFromCache(), mergeMedia(), mergePages() (+9 more)

### Community 33 - "ui-skin.ts"
Cohesion: 0.39
Nodes (4): UI_SKIN_COOKIE, UiSkinDb, UiSkinDom, uiSkinToDom()

### Community 34 - "PRD — CERMIN"
Cohesion: 0.11
Nodes (19): 10. Fase setelah MVP, 1. Ringkasan produk, 2. Persona & peran, 3. Functional requirements, 4. Non-functional requirements, 5.1 Invite terapis/ortu, 5.2 Kelola murid & assignment, 5.3 Buat cerita (+11 more)

### Community 35 - "story.ts"
Cohesion: 0.07
Nodes (42): ActionErr, ActionOk, ActionResult, excerptText(), getCachedCategoriesForFilter, getStoryListPreview(), listActiveCategories(), listCategoriesForFilter() (+34 more)

### Community 36 - "requireSession"
Cohesion: 0.15
Nodes (20): BantuanPage(), CARDS, PHASES, allowedTargets(), canEditContent(), CeritaDetailContent(), CeritaDetailPage(), instant (+12 more)

### Community 37 - "session-start-flow.tsx"
Cohesion: 0.16
Nodes (16): 1. Ringkasan masalah, CategoryCard, CategoryCoverThumb(), excerpt(), isWizardStep(), Progress(), readWizardFromLocation(), SessionStartFlow() (+8 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 39 - "user-account-menu.test.tsx"
Cohesion: 0.20
Nodes (9): @testing-library/react@^16.3.3, @testing-library/user-event@^14.6.8, @testing-library/react, @testing-library/user-event, push, refresh, replace, signOut (+1 more)

### Community 40 - "Dual UI skin (CERMIN / Windows XP) — Design"
Cohesion: 0.11
Nodes (18): 1. Goal, 2. Decisions (locked), 3. Architecture, 4.1 Prisma, 4.2 Cookie, 4.3 Validation / actions, 4. Data model, 5.1 Top bar (+10 more)

### Community 41 - "FAQ & Petunjuk penggunaan (Bantuan) — Design"
Cohesion: 0.12
Nodes (14): 10. Success criteria, 1. Goal, 2. Decisions (locked), 3.1 `FaqItem`, 3.2 `GuideDocument`, 3. Data model, 4. Storage & akses media, 5. Authz (+6 more)

### Community 42 - "scripts"
Cohesion: 0.12
Nodes (16): scripts, build, db:migrate, db:seed, db:studio, dev, lint, start (+8 more)

### Community 43 - "@prisma/client"
Cohesion: 0.15
Nodes (10): @prisma/client, GENERIC_PROMPTS, prisma, progressDeleteMany, requireRole, revalidatePath, sessionUpdateMany, storyDelete (+2 more)

### Community 44 - "PageMcqEditor"
Cohesion: 0.24
Nodes (13): addChoice(), openEdit(), formFromQuestion(), draftFromSeed(), PageMcqEditor(), ensureDraft(), onAddChoice(), onDelete() (+5 more)

### Community 45 - "assessment-phase.tsx"
Cohesion: 0.17
Nodes (20): AssessmentPhase(), goQuestion(), reportProgress(), selectChoice(), kindLabel(), Props, getAudioContextClass(), getSharedContext() (+12 more)

### Community 46 - "3. Entity definitions"
Cohesion: 0.13
Nodes (15): 3. Entity definitions, InviteToken / UserPreference / AuditLog, LearningSession, MediaAsset, PageMcq / PageMcqChoice, ParentLink, SessionMcqResponse, SessionObservation (+7 more)

### Community 47 - "transitionStoryStatus"
Cohesion: 0.17
Nodes (11): CERMIN MVP Implementation Plan, File structure (lock-in), Out of plan (Phase 2 — do not implement in this plan), Task 10: E2E Playwright + polish, Task 1: Scaffold Next.js + tooling, Task 2: Prisma schema + seed, Task 3: Better Auth + login page, Task 4: Access policy helpers + unit tests (TDD) (+3 more)

### Community 48 - "UI Design System — CERMIN"
Cohesion: 0.14
Nodes (14): 10. Motion, 11. Copy & tone (ID), 12. Anti-patterns, 1. Tujuan desain, 2. Dua permukaan, 3. Prinsip, 4. Tipografi, 5. Warna (arah awal — CSS variables) (+6 more)

### Community 49 - "actions/media.ts"
Cohesion: 0.21
Nodes (10): ActionErr, ActionOk, ActionResult, AUDIO_MIMES, formString(), IMAGE_MIMES, MIME_EXT, mediaIdSchema (+2 more)

### Community 50 - "help-actions.test.ts"
Cohesion: 0.20
Nodes (9): faqItemCreate, faqItemDelete, faqItemFindMany, faqItemFindUnique, faqItemUpdate, requireRole, requireSession, revalidatePath (+1 more)

### Community 51 - "pengaturan/page.tsx"
Cohesion: 0.22
Nodes (10): PengaturanContent(), PengaturanPage(), metadata, RootLayout(), viewport, ServiceWorkerRegister(), APP_NAME, APP_VERSION (+2 more)

### Community 52 - "updateMyPreference"
Cohesion: 0.31
Nodes (10): PreferenceForm(), onSubmit(), PreferenceSnapshot, SKINS, ThemeSwitcher(), selectSkin(), ThemeSwitcherProps, applyUiSkinDom() (+2 more)

### Community 53 - "helpers.ts"
Cohesion: 0.31
Nodes (11): adminEmail, adminPassword, ensureChildModeFixture(), ensureCredentialUser(), ensureDisabledUser(), ensureIsolationFixture(), expectDashboard(), getPrisma() (+3 more)

### Community 54 - "CalmSenseBackdrop"
Cohesion: 0.25
Nodes (11): BelajarLayout(), SesiFullscreenLayout(), CalmSenseBackdrop(), OpenBookCue(), Props, SoftHills(), Variant, SessionEnterFullscreen() (+3 more)

### Community 55 - "Product"
Cohesion: 0.17
Nodes (11): Accessibility & Inclusion, Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Positioning, Product (+3 more)

### Community 56 - "access.ts"
Cohesion: 0.15
Nodes (17): 7. Media access flow, Self-review, Task 8: Private media upload + gated access, assertCanAccessMedia(), canAccessStudent(), canLeadSession(), loadMediaForSignedUrl(), loadStudentAccessCtx() (+9 more)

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
Cohesion: 0.20
Nodes (7): dotenv@^18.0.7, prisma@7.10.0, @vitejs/plugin-react@^6.1.2, hasDatabase, dotenv, prisma, @vitejs/plugin-react

### Community 62 - "theme-switcher.tsx"
Cohesion: 0.21
Nodes (9): ActionErr, ActionOk, ActionResult, preferenceSelect, TEXT_SIZE_LABELS, textSizeSchema, uiSkinSchema, UpdatePreferenceInput (+1 more)

### Community 63 - "update-session-student.test.ts"
Cohesion: 0.25
Nodes (7): assertCanLeadSession, learningSessionFindUnique, learningSessionUpdate, requireSession, revalidatePath, studentFindFirst, writeAudit

### Community 64 - "dashboard-shell.ts"
Cohesion: 0.26
Nodes (10): DashboardAside(), DashboardHeader(), DashboardLayout(), DashboardSidebarFallback(), DashboardTopBarFallback(), DbBlip(), DashboardShellPreference, DashboardShellUser (+2 more)

### Community 65 - "select.tsx"
Cohesion: 0.24
Nodes (3): SelectContent(), SelectScrollDownButton(), SelectScrollUpButton()

### Community 67 - "Dual UI Skin (CERMIN / XP) Implementation Plan"
Cohesion: 0.14
Nodes (11): Dual UI Skin (CERMIN / XP) Implementation Plan, Self-review, Task 1: Create feature branch, Task 2: Prisma `UiSkin` + migration, Task 3: Zod + preference actions + cookie helper, Task 4: Root layout `data-theme`, Task 5: XP CSS skin (tokens + chrome), Task 6: ThemeSwitcher + top bar + preference form (+3 more)

### Community 68 - "session-list.tsx"
Cohesion: 0.24
Nodes (12): SessionHistory(), ResetAllSessionsButton(), onClick(), ResetSessionButton(), onClick(), SessionReviewLink(), phaseLabel(), Props (+4 more)

### Community 69 - "session-phase-authz.test.ts"
Cohesion: 0.10
Nodes (19): assertCanLeadSession, assessmentQuestionAggregate, assessmentQuestionCreate, deleteMany, learningSessionCreate, learningSessionFindFirst, learningSessionFindMany, learningSessionFindUnique (+11 more)

### Community 70 - "assessment-admin-client.tsx"
Cohesion: 0.11
Nodes (20): AssessmentBank, ChoiceDraft, FormState, PageMediaItem, StudentOption, cx(), FORWARD_ACTION, ICONS (+12 more)

### Community 71 - "dashboard-breadcrumbs.tsx"
Cohesion: 0.33
Nodes (6): DashboardBreadcrumbs(), DashboardBreadcrumbsProps, BreadcrumbCrumb, buildDashboardBreadcrumbs(), labelForSegment(), SEGMENT_LABEL

### Community 73 - "list-query.ts"
Cohesion: 0.22
Nodes (16): DEFAULT_PAGE_SIZE, first(), MAX_PAGE_SIZE, PaginationMeta, paginationMeta(), ParsedListQuery, parseListQuery(), ParseListQueryOptions (+8 more)

### Community 74 - "Setup Supabase — CERMIN"
Cohesion: 0.25
Nodes (8): 1. Buat proyek, 2. Connection string untuk Prisma, 3. Storage bucket private, 4. API keys, 5. Migrasi & seed (setelah `.env.local` siap), 6. Checklist keamanan, Checklist singkat, Setup Supabase — CERMIN

### Community 75 - "allowBuilds"
Cohesion: 0.22
Nodes (8): allowBuilds, esbuild, prisma, @prisma/engines, sharp, unrs-resolver, workerd, minimumReleaseAgeExclude

### Community 76 - "addObservation"
Cohesion: 0.21
Nodes (9): ObservationItem, ObservationPanel(), onSave(), applyDomainLocks(), addObservation(), assertCanReadSession(), listPublishedStoryCards(), listSessionDomains() (+1 more)

### Community 77 - "actions/audit.ts"
Cohesion: 0.20
Nodes (14): AuditPage(), toInput(), AuditLogList(), formatMetadata(), Props, ListQueryInput, ListedAuditLog, ALL_AUDIT_ACTIONS (+6 more)

### Community 78 - "[0.2.0] — 2026-10-15"
Cohesion: 0.29
Nodes (6): [0.1.0] — 2026-10-15, [0.2.0] — 2026-10-15, Catatan instalasi, Changelog, Ditambahkan, Ditambahkan

### Community 79 - "Docker — CERMIN (dev + hot reload)"
Cohesion: 0.29
Nodes (7): 1. Apa yang dijalankan Docker, 2. Prasyarat, 3. Perintah, 4. Hot reload, 5. Tanpa Docker (opsional), 6. Produksi, Docker — CERMIN (dev + hot reload)

### Community 80 - "prisma"
Cohesion: 0.11
Nodes (27): GET(), GET(), AVATAR_BUCKET, AVATAR_MAX_BYTES, AVATAR_SIGNED_TTL_SECONDS, createAvatarSignedUrl(), IMAGE_MIMES, MIME_EXT (+19 more)

### Community 81 - "guides.ts"
Cohesion: 0.14
Nodes (19): Task 5: Guide actions + signed URL API, 7. Server actions (ringkas), listFaqsForViewer(), ActionErr, ActionOk, ActionResult, formString(), ListedGuide (+11 more)

### Community 82 - "File map"
Cohesion: 0.18
Nodes (11): FAQ & Petunjuk (Bantuan) Implementation Plan, File map, Placeholder scan, Spec coverage (self-review), Task 11: Manual verification checklist, Task 1: Prisma schema + migration, Task 2: Zod validations + audit action names, Task 6: Nav + breadcrumbs (+3 more)

### Community 83 - "CERMIN — CERita MIRip Aku"
Cohesion: 0.33
Nodes (6): CERMIN — CERita MIRip Aku, Docs, Jalankan lokal (Docker + hot reload), Stack, Tanpa Docker, Tes

### Community 84 - "queries/session-cohort.ts"
Cohesion: 0.18
Nodes (14): prisma, buildSessionCohortSummary(), COHORT_WINDOW_MS, CohortAnswer, CohortSession, score(), ScoreCount, SessionCohortSummary (+6 more)

### Community 85 - "lib/audit.ts"
Cohesion: 0.28
Nodes (8): OPTIONAL_AUDIT_ACTIONS, REQUIRED_AUDIT_ACTIONS, RequiredAuditAction, isSensitiveAuditKey(), sanitizeAuditMetadata(), sanitizeValue(), SENSITIVE_KEY_EXACT, auditCreate

### Community 86 - "Prisma (CERMIN MVP)"
Cohesion: 0.40
Nodes (4): Apply migrations + seed, Prisma 7 notes, Prisma (CERMIN MVP), Private media bucket (`cermin-media`)

### Community 88 - "AGENTS — CERMIN"
Cohesion: 0.25
Nodes (7): AGENTS — CERMIN, Baca dulu (sesuai tugas), Invarian non-nego, Lokasi kode, Produk, Stack, This is NOT the Next.js you know

### Community 96 - "cerita/[id]/page.tsx"
Cohesion: 0.22
Nodes (11): AUTHORING_TAB_IDS, AuthoringStepId, parseAuthoringTab(), AuthoringStepMeta, cx(), Props, STEP_ICONS, StoryAuthoringWizard() (+3 more)

### Community 98 - "branding-public.ts"
Cohesion: 0.16
Nodes (13): BrandMarkProps, LandingFooter(), LandingFooterProps, LandingInstitutionBar(), Props, brandingLogoSrc(), BrandingPublic, BrandingSocial (+5 more)

### Community 99 - "murid/page.tsx"
Cohesion: 0.29
Nodes (9): MuridContent(), MuridPage(), toInput(), Props, STATUS_LABEL, StatusBadge(), StudentList(), formatAgeId() (+1 more)

### Community 102 - "db.ts"
Cohesion: 0.27
Nodes (7): createPool(), createPrismaClient(), dbRetry, discardPoolAndClient(), getPrismaClient(), globalForPrisma, READ_OPS

### Community 103 - "assessments.ts"
Cohesion: 0.09
Nodes (26): CeritaPratinjauPage(), instant, assessmentChoiceKey(), assessmentPromptKey(), ActionErr, ActionOk, ActionResult, listStoryEvaluationPreview() (+18 more)

### Community 104 - "ERD — CERMIN"
Cohesion: 0.29
Nodes (7): 1. Diagram (logical), 2. Cardinality summary, 4. Indexes (minimum), 5. Media storage mapping, 6. Seed data, 7. Out of schema (intentionally), ERD — CERMIN

### Community 105 - "vitest"
Cohesion: 0.17
Nodes (11): assertCanLeadSession, learningSessionCreate, parentLinkCreate, requireRole, requireSession, revalidatePath, storyFindUnique, studentCreate (+3 more)

### Community 106 - "CERMIN — Redesign Mulai Sesi: Kategori → Cerita → Player"
Cohesion: 0.14
Nodes (13): 2. Keputusan yang disepakati, 3.1 Dashboard `/dashboard/sesi`, 3.2 Player `/belajar/[sessionId]`, 3.3 Data (reuse, extend select), 3. Arsitektur, 4. Komponen (usulan file), 5. UI / a11y, 6. Error & edge (+5 more)

### Community 107 - "landing-page.tsx"
Cohesion: 0.14
Nodes (18): Home(), HomeGate(), metadata, LandingFaq(), Props, LandingHeader(), CAROUSEL_SLIDES, LandingPage() (+10 more)

### Community 108 - "session-reader.tsx"
Cohesion: 0.18
Nodes (19): FlipDir, prefersReducedMotion(), resolvePortrait(), SessionReader(), finishDomainAfterEval(), onBackToHub(), onEndSession(), onFinishStory() (+11 more)

### Community 109 - "format-date.ts"
Cohesion: 0.24
Nodes (8): onSubmit(), resetForm(), EditStudentProfileForm(), onSubmit(), EditStudentProfileFormProps, ageYearsFromDob(), APP_TIMEZONE, dateOfBirthFromAgeYears()

### Community 110 - "enter-domain-cursor.test.ts"
Cohesion: 0.13
Nodes (12): learningSessionFindUnique, learningSessionUpdate, requireSession, revalidatePath, sessionDomainProgressUpsert, storyFindMany, storyPageCount, transaction (+4 more)

### Community 111 - "next"
Cohesion: 0.11
Nodes (30): nextConfig, next, BuatCeritaContent(), BuatCeritaPage(), CreateStoryForm(), ROADMAP, Props, StoryCoverUploader() (+22 more)

### Community 112 - "guides/[id]/route.ts"
Cohesion: 0.38
Nodes (6): Task 3: Policy `assertCanAccessGuide` (TDD), GET(), assertCanAccessGuide(), canAccessGuideDocument(), loadGuideForDownload(), guideIdSchema

### Community 113 - "students.ts"
Cohesion: 0.24
Nodes (8): ListResult, sessionStartStatus(), StudentSessionStartStatus, ActionErr, ActionOk, ActionResult, StudentDetail, studentListSelect

### Community 114 - "auth.ts"
Cohesion: 0.29
Nodes (7): better-auth, GET, POST, getAppUrl(), normalizeAppUrl(), auth, authClient

### Community 115 - "session-start-entry.tsx"
Cohesion: 0.17
Nodes (15): SessionStartEntry(), onPickStudent(), statusLabel(), statusPillClass(), studentAvatarClass(), studentCardClass(), DocWithFs, ElWithFs (+7 more)

### Community 116 - "lucide-react"
Cohesion: 0.11
Nodes (17): lucide-react, react, ChangePasswordForm(), onSubmit(), PreferenceFormProps, PREVIEW_CLASS, SIZES, SKINS (+9 more)

### Community 117 - "query-performance-enhancement.test.ts"
Cohesion: 0.09
Nodes (22): GET(), categoryIdSchema, GET(), createCategoryCoverSignedUrl(), clearSignedUrlCache(), assertCanAccessStudent, assertCanReadSession, learningSessionCount (+14 more)

### Community 118 - "evaluations.ts"
Cohesion: 0.10
Nodes (28): defaultChoices(), PageMcqChoiceDraft, PageMcqDraft, PageMcqSeed, createMcqImageSignedUrl(), pageMcqChoiceKey(), pageMcqPromptKey(), ActionErr (+20 more)

### Community 119 - "actions/branding.ts"
Cohesion: 0.23
Nodes (12): deleteAvatarObject(), brandingLogoKey(), safeRevalidateTag(), ActionResult, ensureBrandingRow(), removeInstitutionLogo(), updateInstitutionProfile(), uploadInstitutionLogo() (+4 more)

### Community 120 - "transitionStoryStatus"
Cohesion: 0.38
Nodes (6): ACTION_LABEL, StatusActions(), onTransition(), buildPublishSnapshot(), transitionStoryStatus(), StoryStatusValue

### Community 121 - "assignment-actions.tsx"
Cohesion: 0.48
Nodes (6): EndAssignmentButton(), onEnd(), UnlinkParentButton(), onUnlink(), endTherapistAssignment(), unlinkParent()

### Community 122 - "toActionError"
Cohesion: 0.14
Nodes (35): Task 6: Students + assignments + parent links, Task 4: FAQ server actions (TDD authz), onSubmit(), onRemove(), onSubmit(), onRestore(), onSubmit(), onSubmit() (+27 more)

### Community 123 - "sonner.tsx"
Cohesion: 0.33
Nodes (4): next-themes@^0.4.6, sonner@^2.0.8, next-themes, sonner

### Community 124 - "loadOrNull"
Cohesion: 0.70
Nodes (3): AsesmenPage(), loadOrNull(), isTransientDbError()

### Community 126 - "avatars.ts"
Cohesion: 0.14
Nodes (17): Desain — Foto profil keluarga murid, Di luar lingkup, Keputusan, GET(), parseSlot(), studentFamilyPhotoKey(), StudentPhotoSlot, userAvatarKey() (+9 more)

### Community 127 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.4.0, eslint, eslint-config-next

## Knowledge Gaps
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `delete-story-dialog.tsx`, `cerita/page.tsx`, `dashboard/page.tsx`, `PageLoading`, `user-account-menu.tsx`, `SessionHubShell`, `invites.ts`, `package.json`, `students.ts`, `faqs.ts`, `sessions.ts`, `murid/[id]/page.tsx`, `dashboard-top-bar.tsx`, `dependencies`, `loadMediaUrl`, `story-detail-client.tsx`, `story.ts`, `requireSession`, `session-start-flow.tsx`, `pengaturan/page.tsx`, `access.ts`, `theme-switcher.tsx`, `dashboard-shell.ts`, `session-list.tsx`, `assessment-admin-client.tsx`, `dashboard-breadcrumbs.tsx`, `addObservation`, `actions/audit.ts`, `prisma`, `guides.ts`, `branding-public.ts`, `murid/page.tsx`, `assessments.ts`, `landing-page.tsx`, `session-reader.tsx`, `format-date.ts`, `guides/[id]/route.ts`, `students.ts`, `session-start-entry.tsx`, `lucide-react`, `query-performance-enhancement.test.ts`, `evaluations.ts`, `actions/branding.ts`, `transitionStoryStatus`, `assignment-actions.tsx`, `loadOrNull`, `avatars.ts`?**
  _High betweenness centrality (0.142) - this node is a cross-community bridge._
- **Should `delete-story-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11394557823129252 - nodes in this community are weakly interconnected._
- **Why does `react` connect `lucide-react` to `delete-story-dialog.tsx`, `sesi/page.tsx`, `dashboard/page.tsx`, `PageLoading`, `user-account-menu.tsx`, `SessionHubShell`, `package.json`, `sessions.ts`, `page-media.tsx`, `murid/[id]/page.tsx`, `dashboard-top-bar.tsx`, `dependencies`, `loadMediaUrl`, `story-detail-client.tsx`, `card.tsx`, `PagesEditor`, `session-start-flow.tsx`, `assessment-phase.tsx`, `pengaturan/page.tsx`, `updateMyPreference`, `CalmSenseBackdrop`, `access.ts`, `dashboard-shell.ts`, `select.tsx`, `session-list.tsx`, `assessment-admin-client.tsx`, `table.tsx`, `addObservation`, `queries/session-cohort.ts`, `cerita/[id]/page.tsx`, `branding-public.ts`, `landing-page.tsx`, `session-reader.tsx`, `format-date.ts`, `next`, `students.ts`, `session-start-entry.tsx`, `evaluations.ts`, `transitionStoryStatus`, `assignment-actions.tsx`?**
  _High betweenness centrality (0.125) - this node is a cross-community bridge._
- **Should `dashboard/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06312098188194039 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `vitest` to `delete-story-dialog.tsx`, `dashboard/page.tsx`, `user-account-menu.tsx`, `invite-disable-authz.test.ts`, `SessionHubShell`, `invites.ts`, `package.json`, `disabled-and-transitions.test.ts`, `students.ts`, `faqs.ts`, `sessions.ts`, `query-performance-optimizations.test.ts`, `media-student-authz.test.ts`, `AuthzError`, `story.ts`, `requireSession`, `user-account-menu.test.tsx`, `@prisma/client`, `actions/media.ts`, `help-actions.test.ts`, `pengaturan/page.tsx`, `access.ts`, `dotenv`, `theme-switcher.tsx`, `update-session-student.test.ts`, `dashboard-shell.ts`, `session-phase-authz.test.ts`, `dashboard-breadcrumbs.tsx`, `list-query.ts`, `addObservation`, `guides.ts`, `queries/session-cohort.ts`, `lib/audit.ts`, `db.ts`, `vitest`, `session-reader.tsx`, `format-date.ts`, `enter-domain-cursor.test.ts`, `students.ts`, `session-start-entry.tsx`, `query-performance-enhancement.test.ts`, `evaluations.ts`, `avatars.ts`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `user-account-menu.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07918552036199095 - nodes in this community are weakly interconnected._
- **Should `SessionHubShell` be split into smaller, more focused modules?**
  _Cohesion score 0.1282051282051282 - nodes in this community are weakly interconnected._