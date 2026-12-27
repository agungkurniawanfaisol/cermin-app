# Graph Report - cermin-app  (2026-12-27)

## Corpus Check
- 356 files · ~144,486 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: .woff2 5, (none) 2, .ico 2)

## Summary
- 2160 nodes · 5283 edges · 135 communities (116 shown, 19 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 72 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `39ad0057`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- delete-story-dialog.tsx
- sesi/page.tsx
- sesi/page.tsx
- assessment-admin-client.tsx
- queries/session-review.ts
- pages-editor.tsx
- user-account-menu.tsx
- actions/branding.ts
- SessionHubShell
- invites.ts
- package.json
- 7. Bentuk laporan audit yang wajib dihasilkan
- evaluations.ts
- seed.ts
- students.ts
- evaluations.ts
- Design System: CERMIN
- stories.ts
- sessions.ts
- web
- page-media.tsx
- assessment-phase.tsx
- student-detail-tabs.tsx
- dashboard-top-bar.tsx
- media-student-authz.test.ts
- dependencies
- AuthzError
- components.json
- murid/page.tsx
- story-detail-client.tsx
- Access Control — CERMIN
- story-preview-panel.tsx
- ui-skin.ts
- PRD — CERMIN
- story.ts
- requireSession
- session-start-flow.tsx
- compilerOptions
- query-performance-optimizations.test.ts
- Dual UI skin (CERMIN / Windows XP) — Design
- FAQ & Petunjuk penggunaan (Bantuan) — Design
- scripts
- archive-story-authz.test.ts
- avatar-storage.ts
- pratinjau/page.tsx
- 3. Entity definitions
- list-query.ts
- UI Design System — CERMIN
- actions/media.ts
- help-actions.test.ts
- pengaturan/page.tsx
- updateMyPreference
- helpers.ts
- CalmSenseBackdrop
- Product
- File structure (lock-in)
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
- session-list.tsx
- session-phase-authz.test.ts
- status-timeline.tsx
- dashboard-breadcrumbs.tsx
- eslint.config.mjs
- Setup Supabase — CERMIN
- allowBuilds
- compressImage
- actions/audit.ts
- [0.2.0] — 2026-10-15
- Docker — CERMIN (dev + hot reload)
- avatars.ts
- guides.ts
- user-account-menu.test.tsx
- CERMIN — CERita MIRip Aku
- queries/session-cohort.ts
- access.ts
- Prisma (CERMIN MVP)
- compress-image.ts
- AGENTS — CERMIN
- sw.js
- story-detail-client.tsx
- branding-public.ts
- lib/audit.ts
- db.ts
- assessments.ts
- ERD — CERMIN
- vitest
- CERMIN — Redesign Mulai Sesi: Kategori → Cerita → Player
- landing-page.tsx
- session-reader.tsx
- murid/[id]/page.tsx
- domain-grid.tsx
- next
- student-report-panel.tsx
- auth.ts
- enter-domain-cursor.test.ts
- session-start-entry.tsx
- lucide-react
- query-performance-enhancement.test.ts
- student-report.ts
- student-avatar-uploader.tsx
- dashboard/page.tsx
- File map
- toActionError
- assessment-admin-client.tsx
- students.ts
- dashboard.ts
- assertCanAccessStudent
- story-list.tsx
- story-versions-panel.tsx
- session-fullscreen.ts
- story-status.test.ts
- next.config.ts

## God Nodes (most connected - your core abstractions)
1. `requireSession` - 100 edges
2. `next` - 93 edges
3. `react` - 89 edges
4. `AuthzError` - 85 edges
5. `toActionError()` - 69 edges
6. `writeAudit()` - 68 edges
7. `Button()` - 66 edges
8. `vitest` - 64 edges
9. `requireRole()` - 51 edges
10. `lucide-react` - 51 edges

## Surprising Connections (you probably didn't know these)
- `2. Keputusan yang disepakati` --references--> `updateSessionStudent()`  [INFERRED]
  docs/superpowers/specs/2026-10-16-sesi-category-story-player-design.md → src/server/actions/sessions.ts
- `Task 5: Invites + user management (Admin)` --references--> `writeAudit()`  [INFERRED]
  docs/superpowers/plans/2026-10-15-cermin-mvp.md → src/lib/audit.ts
- `4. Priority cases — Integration` --references--> `writeAudit()`  [INFERRED]
  docs/TEST-PLAN.md → src/lib/audit.ts
- `7. Media access flow` --references--> `assertCanAccessMedia()`  [INFERRED]
  docs/ACCESS-CONTROL.md → src/server/policies/access.ts
- `Self-review` --references--> `canAccessStudent()`  [INFERRED]
  docs/superpowers/plans/2026-10-15-cermin-mvp.md → src/server/policies/access.ts

## Import Cycles
- None detected.

## Communities (135 total, 19 thin omitted)

### Community 0 - "delete-story-dialog.tsx"
Cohesion: 0.12
Nodes (38): ChangeStoryDialog(), ChangeStoryDialogProps, answerImageMax(), answersGridClass(), Feedback, getAudioContextClass(), PageMcqBlock(), onSelect() (+30 more)

### Community 1 - "sesi/page.tsx"
Cohesion: 0.26
Nodes (10): CeritaContent(), CeritaPage(), toInput(), ListFilters(), replaceParams(), updateParam(), hrefFor(), ListPagination() (+2 more)

### Community 2 - "sesi/page.tsx"
Cohesion: 0.29
Nodes (11): filterCacheKey(), parseTab(), RingkasPanel(), RiwayatPanel(), ScoreBar(), SesiBodySkeleton(), SesiContent(), SesiPage() (+3 more)

### Community 3 - "assessment-admin-client.tsx"
Cohesion: 0.23
Nodes (12): AssessmentAdminClient(), closeModal(), onDeactivate(), onSubmit(), openCreate(), resetForm(), blankChoices(), blankForm() (+4 more)

### Community 4 - "queries/session-review.ts"
Cohesion: 0.13
Nodes (22): formatDuration(), gapAfter(), ScoreBar(), SessionReviewPage(), TimelineItem(), answerBlock(), buildSessionReviewTimeline(), ReviewAnswer (+14 more)

### Community 5 - "pages-editor.tsx"
Cohesion: 0.14
Nodes (18): cx(), draftsFromPages(), hydrateFromCache(), mergeMedia(), mergePages(), normalizeDraft(), PagesEditor(), movePage() (+10 more)

### Community 6 - "user-account-menu.tsx"
Cohesion: 0.15
Nodes (11): initials(), shortName(), UserAccountMenu(), UserAccountMenuProps, DropdownMenu(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel() (+3 more)

### Community 7 - "actions/branding.ts"
Cohesion: 0.23
Nodes (12): deleteAvatarObject(), brandingLogoKey(), safeRevalidateTag(), ActionResult, ensureBrandingRow(), removeInstitutionLogo(), updateInstitutionProfile(), uploadInstitutionLogo() (+4 more)

### Community 8 - "SessionHubShell"
Cohesion: 0.12
Nodes (21): EvaluationPanel(), ObservationItem, ObservationPanel(), onSave(), AssessPhase, Props, SessionHubShell(), ensureQuestions() (+13 more)

### Community 9 - "invites.ts"
Cohesion: 0.07
Nodes (40): zod, onSubmit(), Bucket, buckets, checkRateLimit(), RATE_LIMIT_MESSAGE, RateLimitResult, getRequestIp() (+32 more)

### Community 10 - "package.json"
Cohesion: 0.08
Nodes (31): devDependencies, jsdom@^30.1.2, playwright@^1.64.1, @playwright/test@^1.64.1, tailwindcss@^4, @tailwindcss/turbopack@^4, @testing-library/jest-dom@^7.0.1, tsx@^4.23.15 (+23 more)

### Community 11 - "7. Bentuk laporan audit yang wajib dihasilkan"
Cohesion: 0.06
Nodes (34): 1. Pahami project yang sedang berjalan, 1. Prinsip umum storyboard, 2. Daftar 21 layar yang harus diperiksa, 2. Periksa UI aktual, 3. Alur navigasi utama yang diharapkan, 3. Bandingkan dengan 21 layar storyboard, 4. Audit alur sesi — fokus utama, 4. Catatan dan hal yang belum final dalam storyboard (+26 more)

### Community 12 - "evaluations.ts"
Cohesion: 0.22
Nodes (14): addChoice(), openEdit(), formFromQuestion(), defaultChoices(), draftFromSeed(), PageMcqEditor(), ensureDraft(), onAddChoice() (+6 more)

### Community 13 - "seed.ts"
Cohesion: 0.10
Nodes (37): COVER_PALETTES, crc32(), createAssessmentSeedQuestions(), DOMAIN_SEEDS, ensureAssessmentBank(), ensureAssignment(), ensureCategories(), ensureCategoryCover() (+29 more)

### Community 14 - "students.ts"
Cohesion: 0.12
Nodes (21): ActionErr, ActionOk, ActionResult, ArchiveStudentInput, archiveStudentSchema, AssignTherapistInput, assignTherapistSchema, boolFromForm (+13 more)

### Community 15 - "evaluations.ts"
Cohesion: 0.12
Nodes (22): createMcqImageSignedUrl(), pageMcqChoiceKey(), pageMcqPromptKey(), ActionErr, ActionOk, ActionResult, getPageMcq(), PageMcqChoiceView (+14 more)

### Community 16 - "Design System: CERMIN"
Cohesion: 0.07
Nodes (26): Buttons, Cards / Containers, Child mode controls, Colors, Components, Design System: CERMIN, Do:, Do's and Don'ts (+18 more)

### Community 17 - "stories.ts"
Cohesion: 0.10
Nodes (20): ActionErr, ActionOk, ActionResult, excerptText(), getCachedCategoriesForFilter, getStoryListPreview(), listActiveCategories(), listCategoriesForFilter() (+12 more)

### Community 18 - "sessions.ts"
Cohesion: 0.08
Nodes (38): handleOpenChange(), resolveStoryCoverMediaId(), storyCoverMediaWhere, ActionErr, ActionOk, ActionResult, AdvanceSessionPhaseResult, countPublishedStoriesForSession (+30 more)

### Community 19 - "web"
Cohesion: 0.07
Nodes (26): context, dockerfile, path, required, BETTER_AUTH_URL, CHOKIDAR_USEPOLLING, CI, HOSTNAME (+18 more)

### Community 20 - "page-media.tsx"
Cohesion: 0.14
Nodes (20): CoverThumb(), estimateSpeechSeconds(), formatClock(), IMAGE_SIZE, ImageVariant, MediaRef, PageAudioButton(), onPlayClick() (+12 more)

### Community 21 - "assessment-phase.tsx"
Cohesion: 0.22
Nodes (14): AssessmentPhase(), goQuestion(), reportProgress(), selectChoice(), kindLabel(), Props, getAudioContextClass(), getSharedContext() (+6 more)

### Community 22 - "student-detail-tabs.tsx"
Cohesion: 0.17
Nodes (17): parseTab(), Props, StudentDetailTabs(), onPopState(), TAB_OPTIONS, TabValue, Props, SesiPageTabs() (+9 more)

### Community 23 - "dashboard-top-bar.tsx"
Cohesion: 0.17
Nodes (19): BrandMark(), DashboardNav(), DashboardNavItem, DashboardNavProps, ICONS, NavPendingHint(), DashboardSidebar(), toggleCollapsed() (+11 more)

### Community 24 - "media-student-authz.test.ts"
Cohesion: 0.08
Nodes (23): assertCanAccessStudent, assertCanEditStoryContent, assertCanReadSession, learningSessionFindUnique, listActiveStudentsForSessionMock, mediaAssetAggregate, mediaAssetCreate, mediaAssetDelete (+15 more)

### Community 25 - "dependencies"
Cohesion: 0.07
Nodes (27): dependencies, @base-ui/react@^1.9.0, better-auth@^1.7.7, cn@^0.4.0, @fontsource/comic-neue@^5.3.0, lucide-react@^1.57.0, nanoid@^6.0.2, next@16.5.2 (+19 more)

### Community 26 - "AuthzError"
Cohesion: 0.16
Nodes (18): assertCanManageSession(), bankForSessionPhase(), kindForSessionPhase(), listAssessmentQuestionsForSession(), submitAssessmentAnswer(), upsertSessionMcqResponse(), addObservation(), updateSessionStudent() (+10 more)

### Community 27 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 28 - "murid/page.tsx"
Cohesion: 0.27
Nodes (10): MuridContent(), MuridPage(), toInput(), Props, STATUS_LABEL, StatusBadge(), StudentList(), formatAgeId() (+2 more)

### Community 29 - "story-detail-client.tsx"
Cohesion: 0.15
Nodes (16): class-variance-authority@^0.7.1, class-variance-authority, fetchSignedMediaUrl(), MediaPreview(), PageMediaItem, PageMediaUploader, PageMediaUploaderHandle, storyImageInputId() (+8 more)

### Community 31 - "Access Control — CERMIN"
Cohesion: 0.13
Nodes (15): 10. Audit events (minimum), 11. Threat notes, 1. Principles, 2. Roles, 3. Relationship rules, 4. Permission matrix, 5. Server API surface (policy helpers), 6. Story status transitions (+7 more)

### Community 32 - "story-preview-panel.tsx"
Cohesion: 0.32
Nodes (7): PreviewEvaluation, PreviewPage, PreviewPageMedia, Props, resolvePageMedia(), StoryPreviewPanel(), PageAudioDock()

### Community 33 - "ui-skin.ts"
Cohesion: 0.39
Nodes (4): UI_SKIN_COOKIE, UiSkinDb, UiSkinDom, uiSkinToDom()

### Community 34 - "PRD — CERMIN"
Cohesion: 0.11
Nodes (19): 10. Fase setelah MVP, 1. Ringkasan produk, 2. Persona & peran, 3. Functional requirements, 4. Non-functional requirements, 5.1 Invite terapis/ortu, 5.2 Kelola murid & assignment, 5.3 Buat cerita (+11 more)

### Community 35 - "story.ts"
Cohesion: 0.11
Nodes (21): ALLOWED_TRANSITIONS, ArchiveStoryInput, archiveStorySchema, CreatePageInput, createPageSchema, CreateStoryInput, createStorySchema, pageIdSchema (+13 more)

### Community 36 - "requireSession"
Cohesion: 0.17
Nodes (19): BantuanPage(), CARDS, PHASES, BuatCeritaContent(), BuatCeritaPage(), allowedTargets(), canEditContent(), CeritaDetailContent() (+11 more)

### Community 37 - "session-start-flow.tsx"
Cohesion: 0.15
Nodes (16): 1. Ringkasan masalah, CategoryCard, CategoryCoverThumb(), excerpt(), isWizardStep(), Progress(), readWizardFromLocation(), SessionStartFlow() (+8 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 39 - "query-performance-optimizations.test.ts"
Cohesion: 0.11
Nodes (17): Task 3: Policy `assertCanAccessGuide` (TDD), GET(), assertCanAccessGuide(), canAccessGuideDocument(), loadGuideForDownload(), guideIdSchema, assertCanAccessStudent, guideDocumentFindUnique (+9 more)

### Community 40 - "Dual UI skin (CERMIN / Windows XP) — Design"
Cohesion: 0.11
Nodes (18): 1. Goal, 2. Decisions (locked), 3. Architecture, 4.1 Prisma, 4.2 Cookie, 4.3 Validation / actions, 4. Data model, 5.1 Top bar (+10 more)

### Community 41 - "FAQ & Petunjuk penggunaan (Bantuan) — Design"
Cohesion: 0.12
Nodes (14): 10. Success criteria, 1. Goal, 2. Decisions (locked), 3.1 `FaqItem`, 3.2 `GuideDocument`, 3. Data model, 4. Storage & akses media, 5. Authz (+6 more)

### Community 42 - "scripts"
Cohesion: 0.12
Nodes (16): scripts, build, db:migrate, db:seed, db:studio, dev, lint, start (+8 more)

### Community 43 - "archive-story-authz.test.ts"
Cohesion: 0.25
Nodes (7): progressDeleteMany, requireRole, revalidatePath, sessionUpdateMany, storyDelete, storyFindUnique, writeAudit

### Community 44 - "avatar-storage.ts"
Cohesion: 0.16
Nodes (15): GET(), AVATAR_BUCKET, AVATAR_MAX_BYTES, AVATAR_SIGNED_TTL_SECONDS, BRANDING_ID, BRANDING_MAX_BYTES, BRANDING_SIGNED_TTL_SECONDS, createBrandingSignedUrl() (+7 more)

### Community 45 - "pratinjau/page.tsx"
Cohesion: 0.15
Nodes (22): BelajarLoading(), BelajarSessionContent(), BelajarSessionPage(), CeritaPratinjauPage(), instant, JalankanContent(), JalankanSesiPage(), ClientRedirect() (+14 more)

### Community 46 - "3. Entity definitions"
Cohesion: 0.13
Nodes (15): 3. Entity definitions, InviteToken / UserPreference / AuditLog, LearningSession, MediaAsset, PageMcq / PageMcqChoice, ParentLink, SessionMcqResponse, SessionObservation (+7 more)

### Community 47 - "list-query.ts"
Cohesion: 0.24
Nodes (13): SessionHistory(), DEFAULT_PAGE_SIZE, first(), MAX_PAGE_SIZE, PaginationMeta, paginationMeta(), ParsedListQuery, parseListQuery() (+5 more)

### Community 48 - "UI Design System — CERMIN"
Cohesion: 0.14
Nodes (14): 10. Motion, 11. Copy & tone (ID), 12. Anti-patterns, 1. Tujuan desain, 2. Dua permukaan, 3. Prinsip, 4. Tipografi, 5. Warna (arah awal — CSS variables) (+6 more)

### Community 49 - "actions/media.ts"
Cohesion: 0.20
Nodes (11): ActionErr, ActionOk, ActionResult, AUDIO_MIMES, formString(), IMAGE_MIMES, MIME_EXT, uploadMedia() (+3 more)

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
Cohesion: 0.25
Nodes (11): BelajarLayout(), SesiFullscreenLayout(), CalmSenseBackdrop(), OpenBookCue(), Props, SoftHills(), Variant, SessionEnterFullscreen() (+3 more)

### Community 55 - "Product"
Cohesion: 0.17
Nodes (11): Accessibility & Inclusion, Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Positioning, Product (+3 more)

### Community 56 - "File structure (lock-in)"
Cohesion: 0.15
Nodes (12): CERMIN MVP Implementation Plan, File structure (lock-in), Out of plan (Phase 2 — do not implement in this plan), Self-review, Task 10: E2E Playwright + polish, Task 1: Scaffold Next.js + tooling, Task 2: Prisma schema + seed, Task 3: Better Auth + login page (+4 more)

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
Cohesion: 0.11
Nodes (12): vitest, applyDomainLocks(), loginSchema, MediaRef, MediaRow, assertCanLeadSession, learningSessionFindUnique, learningSessionUpdate (+4 more)

### Community 64 - "dashboard-shell.ts"
Cohesion: 0.54
Nodes (7): DashboardAside(), DashboardHeader(), DashboardLayout(), DashboardSidebarFallback(), DashboardTopBarFallback(), DbBlip(), getDashboardShellData

### Community 65 - "select.tsx"
Cohesion: 0.18
Nodes (4): @base-ui/react, SelectContent(), SelectScrollDownButton(), SelectScrollUpButton()

### Community 67 - "Dual UI Skin (CERMIN / XP) Implementation Plan"
Cohesion: 0.14
Nodes (11): Dual UI Skin (CERMIN / XP) Implementation Plan, Self-review, Task 1: Create feature branch, Task 2: Prisma `UiSkin` + migration, Task 3: Zod + preference actions + cookie helper, Task 4: Root layout `data-theme`, Task 5: XP CSS skin (tokens + chrome), Task 6: ThemeSwitcher + top bar + preference form (+3 more)

### Community 68 - "session-list.tsx"
Cohesion: 0.27
Nodes (10): ResetAllSessionsButton(), onClick(), ResetSessionButton(), onClick(), phaseLabel(), Props, SessionList(), ListedSession (+2 more)

### Community 69 - "session-phase-authz.test.ts"
Cohesion: 0.10
Nodes (19): assertCanLeadSession, assessmentQuestionAggregate, assessmentQuestionCreate, deleteMany, learningSessionCreate, learningSessionFindFirst, learningSessionFindMany, learningSessionFindUnique (+11 more)

### Community 70 - "status-timeline.tsx"
Cohesion: 0.17
Nodes (15): ACTION_LABEL, StatusActions(), onTransition(), cx(), FORWARD_ACTION, ICONS, PIPELINE, pipelineIndex() (+7 more)

### Community 71 - "dashboard-breadcrumbs.tsx"
Cohesion: 0.33
Nodes (6): DashboardBreadcrumbs(), DashboardBreadcrumbsProps, BreadcrumbCrumb, buildDashboardBreadcrumbs(), labelForSegment(), SEGMENT_LABEL

### Community 73 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.4.0, eslint, eslint-config-next

### Community 74 - "Setup Supabase — CERMIN"
Cohesion: 0.25
Nodes (8): 1. Buat proyek, 2. Connection string untuk Prisma, 3. Storage bucket private, 4. API keys, 5. Migrasi & seed (setelah `.env.local` siap), 6. Checklist keamanan, Checklist singkat, Setup Supabase — CERMIN

### Community 75 - "allowBuilds"
Cohesion: 0.22
Nodes (8): allowBuilds, esbuild, prisma, @prisma/engines, sharp, unrs-resolver, workerd, minimumReleaseAgeExclude

### Community 76 - "compressImage"
Cohesion: 0.18
Nodes (15): onUploadChoice(), onUploadPrompt(), uploadSharedImage(), StoryCoverUploader(), onRemove(), onUpload(), onFileChange(), onFileChange() (+7 more)

### Community 77 - "actions/audit.ts"
Cohesion: 0.14
Nodes (19): AuditPage(), toInput(), AuditLogList(), formatMetadata(), Props, ListQueryInput, firstParam(), listAuditLogsForAdmin() (+11 more)

### Community 78 - "[0.2.0] — 2026-10-15"
Cohesion: 0.29
Nodes (6): [0.1.0] — 2026-10-15, [0.2.0] — 2026-10-15, Catatan instalasi, Changelog, Ditambahkan, Ditambahkan

### Community 79 - "Docker — CERMIN (dev + hot reload)"
Cohesion: 0.29
Nodes (7): 1. Apa yang dijalankan Docker, 2. Prasyarat, 3. Perintah, 4. Hot reload, 5. Tanpa Docker (opsional), 6. Produksi, Docker — CERMIN (dev + hot reload)

### Community 80 - "avatars.ts"
Cohesion: 0.19
Nodes (14): IMAGE_MIMES, MIME_EXT, studentFamilyPhotoKey(), StudentPhotoSlot, uploadAvatarObject(), userAvatarKey(), validateAvatarFile(), ActionErr (+6 more)

### Community 81 - "guides.ts"
Cohesion: 0.10
Nodes (32): Task 10: Seed FAQ + integration authz tests, Task 8: FAQ panel UI, Task 9: Guide panel UI (list + preview + upload), 7. Server actions (ringkas), ActionErr, ActionOk, ActionResult, createFaq() (+24 more)

### Community 82 - "user-account-menu.test.tsx"
Cohesion: 0.20
Nodes (9): @testing-library/react@^16.3.3, @testing-library/user-event@^14.6.8, @testing-library/react, @testing-library/user-event, push, refresh, replace, signOut (+1 more)

### Community 83 - "CERMIN — CERita MIRip Aku"
Cohesion: 0.33
Nodes (6): CERMIN — CERita MIRip Aku, Docs, Jalankan lokal (Docker + hot reload), Stack, Tanpa Docker, Tes

### Community 84 - "queries/session-cohort.ts"
Cohesion: 0.19
Nodes (13): buildSessionCohortSummary(), COHORT_WINDOW_MS, CohortAnswer, CohortSession, score(), ScoreCount, SessionCohortSummary, activeStudentIdsForLeader() (+5 more)

### Community 85 - "access.ts"
Cohesion: 0.10
Nodes (30): Task 8: Private media upload + gated access, @prisma/client, prisma, assertCanAccessMedia(), canAccessStudent(), canEditStoryContent(), canLeadSession(), canPublishStory() (+22 more)

### Community 86 - "Prisma (CERMIN MVP)"
Cohesion: 0.40
Nodes (4): Apply migrations + seed, Prisma 7 notes, Prisma (CERMIN MVP), Private media bucket (`cermin-media`)

### Community 88 - "AGENTS — CERMIN"
Cohesion: 0.25
Nodes (7): AGENTS — CERMIN, Baca dulu (sesuai tugas), Invarian non-nego, Lokasi kode, Produk, Stack, This is NOT the Next.js you know

### Community 96 - "story-detail-client.tsx"
Cohesion: 0.23
Nodes (13): AUTHORING_TAB_IDS, AuthoringStepId, parseAuthoringTab(), AuthoringStepMeta, cx(), Props, STEP_ICONS, StoryAuthoringWizard() (+5 more)

### Community 98 - "branding-public.ts"
Cohesion: 0.17
Nodes (12): BrandMarkProps, LandingFooter(), LandingFooterProps, Props, brandingLogoSrc(), BrandingPublic, BrandingSocial, EMPTY_BRANDING (+4 more)

### Community 99 - "lib/audit.ts"
Cohesion: 0.28
Nodes (8): OPTIONAL_AUDIT_ACTIONS, REQUIRED_AUDIT_ACTIONS, RequiredAuditAction, isSensitiveAuditKey(), sanitizeAuditMetadata(), sanitizeValue(), SENSITIVE_KEY_EXACT, auditCreate

### Community 102 - "db.ts"
Cohesion: 0.21
Nodes (10): AsesmenPage(), loadOrNull(), createPool(), createPrismaClient(), dbRetry, discardPoolAndClient(), getPrismaClient(), globalForPrisma (+2 more)

### Community 103 - "assessments.ts"
Cohesion: 0.09
Nodes (23): assessmentChoiceKey(), assessmentPromptKey(), ActionErr, ActionOk, ActionResult, AssessmentQuestionAdmin, uploadAssessmentImage(), zUuid() (+15 more)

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
Nodes (19): Home(), HomeGate(), metadata, LandingFaq(), Props, LandingHeader(), LandingInstitutionBar(), CAROUSEL_SLIDES (+11 more)

### Community 108 - "session-reader.tsx"
Cohesion: 0.17
Nodes (20): FlipDir, prefersReducedMotion(), resolvePortrait(), SessionReader(), finishDomainAfterEval(), onBackToHub(), onEndSession(), onFinishStory() (+12 more)

### Community 109 - "murid/[id]/page.tsx"
Cohesion: 0.21
Nodes (10): ArchiveStudentButton(), EditStudentProfileForm(), onSubmit(), MuridDetailContent(), MuridDetailLoader(), MuridDetailPage(), STATUS_LABEL, ageYearsFromDob() (+2 more)

### Community 110 - "domain-grid.tsx"
Cohesion: 0.22
Nodes (9): DomainGrid(), openDomain(), domainSubtitle(), enterDomain(), listPublishedStoryCards(), learningSessionFindUnique, requireSession, revalidatePath (+1 more)

### Community 111 - "next"
Cohesion: 0.17
Nodes (25): next, react, CreateStoryForm(), ROADMAP, Props, StoryMetaForm(), AssignTherapistForm(), TherapistOption (+17 more)

### Community 112 - "student-report-panel.tsx"
Cohesion: 0.40
Nodes (14): AnswerCards(), DeltaChip(), deltaLabel(), pct(), PHASE_LABEL, PhaseScoreCard(), ScoreRing(), scoreText() (+6 more)

### Community 113 - "auth.ts"
Cohesion: 0.24
Nodes (8): better-auth, GET, POST, LogoutButtonProps, getAppUrl(), normalizeAppUrl(), auth, authClient

### Community 114 - "enter-domain-cursor.test.ts"
Cohesion: 0.22
Nodes (8): learningSessionFindUnique, learningSessionUpdate, requireSession, revalidatePath, sessionDomainProgressUpsert, storyFindMany, storyPageCount, transaction

### Community 115 - "session-start-entry.tsx"
Cohesion: 0.24
Nodes (12): SessionStartEntry(), onPickStudent(), statusLabel(), statusPillClass(), studentAvatarClass(), studentCardClass(), enterSessionFullscreen(), startOrResumeStudentSession() (+4 more)

### Community 116 - "lucide-react"
Cohesion: 0.14
Nodes (14): cn, lucide-react, ChangePasswordForm(), onSubmit(), SettingsSection(), DashboardHero(), DashboardHeroProps, ROLE_LABEL (+6 more)

### Community 117 - "query-performance-enhancement.test.ts"
Cohesion: 0.08
Nodes (32): GET(), GET(), parseSlot(), categoryIdSchema, GET(), GET(), createAvatarSignedUrl(), CATEGORY_BUCKET (+24 more)

### Community 118 - "student-report.ts"
Cohesion: 0.21
Nodes (11): bucketAnswers(), choiceLabel(), durationMinutes(), getStudentLearningReport, PhaseBucket, StudentLearningReport, StudentReportAnswer, StudentReportDomain (+3 more)

### Community 119 - "student-avatar-uploader.tsx"
Cohesion: 0.31
Nodes (6): initials(), StudentAvatarUploader(), StudentAvatarUploaderProps, Avatar(), AvatarFallback(), AvatarImage()

### Community 120 - "dashboard/page.tsx"
Cohesion: 0.17
Nodes (14): DashboardPage(), studentStatLabel(), ActionCard(), ActionCardProps, NextStepTip(), NextStepTipProps, SummaryStat(), SummaryStatProps (+6 more)

### Community 121 - "File map"
Cohesion: 0.18
Nodes (11): FAQ & Petunjuk (Bantuan) Implementation Plan, File map, Placeholder scan, Spec coverage (self-review), Task 11: Manual verification checklist, Task 1: Prisma schema + migration, Task 2: Zod validations + audit action names, Task 4: FAQ server actions (TDD authz) (+3 more)

### Community 122 - "toActionError"
Cohesion: 0.12
Nodes (33): Task 6: Students + assignments + parent links, onSubmit(), onSubmit(), TambahMuridContent(), TambahMuridPage(), CreateStudentForm(), onSubmit(), resetForm() (+25 more)

### Community 123 - "assessment-admin-client.tsx"
Cohesion: 0.22
Nodes (9): AssessmentBank, ChoiceDraft, FormState, PageMcqChoiceDraft, PageMcqDraft, PageMcqSeed, MCQ_MAX_CHOICES, MCQ_MIN_CHOICES (+1 more)

### Community 124 - "students.ts"
Cohesion: 0.24
Nodes (8): ListResult, sessionStartStatus(), StudentSessionStartStatus, ActionErr, ActionOk, ActionResult, StudentDetail, studentListSelect

### Community 125 - "dashboard.ts"
Cohesion: 0.33
Nodes (8): SessionUser, buildSessionWhere(), buildStudentWhere(), DashboardSummary, getDashboardSummary(), RecentSessionSummary, resolveAllowedStudentIds(), tipForRole()

### Community 126 - "assertCanAccessStudent"
Cohesion: 0.29
Nodes (6): Desain — Foto profil keluarga murid, Di luar lingkup, Keputusan, listSessionMcqSummary(), getStudentDetail(), assertCanAccessStudent()

### Community 127 - "story-list.tsx"
Cohesion: 0.33
Nodes (6): ContinueIcon(), Props, STATUS_LABEL, StoryList(), StoryListItem, ListedStory

### Community 128 - "story-versions-panel.tsx"
Cohesion: 0.47
Nodes (5): Props, StoryVersionsPanel(), onRestore(), ListedStoryVersion, restoreStoryVersion()

### Community 129 - "session-fullscreen.ts"
Cohesion: 0.50
Nodes (3): DocWithFs, ElWithFs, isSessionFullscreen()

## Knowledge Gaps
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `story-versions-panel.tsx`, `sesi/page.tsx`, `delete-story-dialog.tsx`, `next.config.ts`, `queries/session-review.ts`, `mulai/page.tsx`, `user-account-menu.tsx`, `SessionHubShell`, `invites.ts`, `package.json`, `actions/branding.ts`, `students.ts`, `evaluations.ts`, `stories.ts`, `sessions.ts`, `page-media.tsx`, `student-detail-tabs.tsx`, `dashboard-top-bar.tsx`, `dependencies`, `murid/page.tsx`, `requireSession`, `session-start-flow.tsx`, `query-performance-optimizations.test.ts`, `avatar-storage.ts`, `pratinjau/page.tsx`, `pengaturan/page.tsx`, `theme-switcher.tsx`, `dashboard-shell.ts`, `session-list.tsx`, `status-timeline.tsx`, `dashboard-breadcrumbs.tsx`, `actions/audit.ts`, `avatars.ts`, `guides.ts`, `access.ts`, `story-detail-client.tsx`, `branding-public.ts`, `db.ts`, `assessments.ts`, `landing-page.tsx`, `session-reader.tsx`, `murid/[id]/page.tsx`, `student-report-panel.tsx`, `auth.ts`, `session-start-entry.tsx`, `lucide-react`, `query-performance-enhancement.test.ts`, `student-avatar-uploader.tsx`, `dashboard/page.tsx`, `toActionError`, `assessment-admin-client.tsx`, `students.ts`, `story-list.tsx`?**
  _High betweenness centrality (0.137) - this node is a cross-community bridge._
- **Should `delete-story-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12025901942645699 - nodes in this community are weakly interconnected._
- **Why does `react` connect `next` to `story-versions-panel.tsx`, `delete-story-dialog.tsx`, `sesi/page.tsx`, `dashboard/template.tsx`, `login/template.tsx`, `user-account-menu.tsx`, `queries/session-review.ts`, `SessionHubShell`, `package.json`, `sessions.ts`, `page-media.tsx`, `assessment-phase.tsx`, `student-detail-tabs.tsx`, `dashboard-top-bar.tsx`, `dependencies`, `story-detail-client.tsx`, `card.tsx`, `story-preview-panel.tsx`, `session-start-flow.tsx`, `pratinjau/page.tsx`, `pengaturan/page.tsx`, `updateMyPreference`, `CalmSenseBackdrop`, `dashboard-shell.ts`, `select.tsx`, `session-list.tsx`, `status-timeline.tsx`, `table.tsx`, `queries/session-cohort.ts`, `access.ts`, `story-detail-client.tsx`, `branding-public.ts`, `landing-page.tsx`, `session-reader.tsx`, `auth.ts`, `session-start-entry.tsx`, `lucide-react`, `student-report.ts`, `student-avatar-uploader.tsx`, `dashboard/page.tsx`, `toActionError`, `assessment-admin-client.tsx`, `students.ts`, `story-list.tsx`?**
  _High betweenness centrality (0.135) - this node is a cross-community bridge._
- **Should `queries/session-review.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12962962962962962 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `access.ts` to `sesi/page.tsx`, `invites.ts`, `package.json`, `seed.ts`, `students.ts`, `stories.ts`, `sessions.ts`, `media-student-authz.test.ts`, `dependencies`, `AuthzError`, `requireSession`, `archive-story-authz.test.ts`, `pratinjau/page.tsx`, `actions/media.ts`, `updateMyPreference`, `helpers.ts`, `dotenv`, `theme-switcher.tsx`, `actions/audit.ts`, `guides.ts`, `lib/audit.ts`, `db.ts`, `assessments.ts`, `session-reader.tsx`, `students.ts`, `dashboard.ts`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `pages-editor.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Should `user-account-menu.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14666666666666667 - nodes in this community are weakly interconnected._