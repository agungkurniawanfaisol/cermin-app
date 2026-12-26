# Graph Report - cermin-app  (2026-12-26)

## Corpus Check
- 344 files · ~140,140 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: .woff2 5, (none) 2, .ico 2)

## Summary
- 2095 nodes · 5089 edges · 128 communities (112 shown, 16 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 72 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `723211ef`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- delete-story-dialog.tsx
- compressImage
- actions/branding.ts
- assessment-admin-client.tsx
- faqs.ts
- pages-editor.tsx
- user-account-menu.tsx
- sesi/page.tsx
- session-hub-shell.tsx
- actions/password.ts
- package.json
- 7. Bentuk laporan audit yang wajib dihasilkan
- evaluations.ts
- seed.ts
- students.ts
- evaluations.ts
- Design System: CERMIN
- access.ts
- sessions.ts
- web
- page-media.tsx
- assessment-phase.tsx
- student-avatar-uploader.tsx
- dashboard-top-bar.tsx
- media-student-authz.test.ts
- dependencies
- AuthzError
- components.json
- invites.ts
- story-detail-client.tsx
- Access Control — CERMIN
- student-detail-tabs.tsx
- ui-skin.ts
- PRD — CERMIN
- stories.ts
- stories.ts
- session-start-flow.tsx
- compilerOptions
- query-performance-optimizations.test.ts
- Dual UI skin (CERMIN / Windows XP) — Design
- FAQ & Petunjuk penggunaan (Bantuan) — Design
- scripts
- branding-storage.ts
- avatar-storage.ts
- PageLoading
- 3. Entity definitions
- students.ts
- UI Design System — CERMIN
- actions/media.ts
- avatar-storage.ts
- pengaturan/page.tsx
- murid/[id]/page.tsx
- helpers.ts
- CalmSenseBackdrop
- Product
- File structure (lock-in)
- BRD — CERMIN (CERita MIRip Aku)
- Roadmap — CERMIN
- CERMIN Platform Design
- Test Plan — CERMIN
- dotenv
- updateMyPreference
- session-start-entry.tsx
- dashboard-shell.ts
- domain-grid.tsx
- Dual UI Skin (CERMIN / XP) Implementation Plan
- session-list.tsx
- session-phase-authz.test.ts
- status-timeline.tsx
- dashboard-breadcrumbs.tsx
- help-actions.test.ts
- Setup Supabase — CERMIN
- allowBuilds
- invite-disable-authz.test.ts
- actions/audit.ts
- [0.2.0] — 2026-10-15
- Docker — CERMIN (dev + hot reload)
- media/[id]/route.ts
- guides.ts
- user-account-menu.test.tsx
- CERMIN — CERita MIRip Aku
- cerita/[id]/page.tsx
- landing-header.tsx
- Prisma (CERMIN MVP)
- compress-image.ts
- createStudent
- sw.js
- vitest
- landing-page.tsx
- lib/audit.ts
- db.ts
- assessments.ts
- ERD — CERMIN
- vitest
- CERMIN — Redesign Mulai Sesi: Kategori → Cerita → Player
- queries/branding.ts
- session-reader.tsx
- story-list.tsx
- react
- next
- help-access.test.ts
- sonner.tsx
- enter-domain-cursor.test.ts
- disabled-and-transitions.test.ts
- assignment-actions.tsx
- query-performance-enhancement.test.ts
- preferences.ts
- acceptInvite
- session-fullscreen.ts
- toActionError
- bantuan/page.tsx
- assessment-admin-client.tsx
- next.config.ts
- eslint.config.mjs
- story-status.test.ts

## God Nodes (most connected - your core abstractions)
1. `requireSession` - 95 edges
2. `next` - 92 edges
3. `react` - 88 edges
4. `AuthzError` - 81 edges
5. `toActionError()` - 68 edges
6. `writeAudit()` - 67 edges
7. `Button()` - 66 edges
8. `vitest` - 60 edges
9. `requireRole()` - 51 edges
10. `lucide-react` - 51 edges

## Surprising Connections (you probably didn't know these)
- `Task 5: Invites + user management (Admin)` --references--> `writeAudit()`  [INFERRED]
  docs/superpowers/plans/2026-10-15-cermin-mvp.md → src/lib/audit.ts
- `4. Priority cases — Integration` --references--> `writeAudit()`  [INFERRED]
  docs/TEST-PLAN.md → src/lib/audit.ts
- `7. Media access flow` --references--> `assertCanAccessMedia()`  [INFERRED]
  docs/ACCESS-CONTROL.md → src/server/policies/access.ts
- `2. Keputusan yang disepakati` --references--> `updateSessionStudent()`  [INFERRED]
  docs/superpowers/specs/2026-10-16-sesi-category-story-player-design.md → src/server/actions/sessions.ts
- `8. Child mode authorization` --references--> `assertCanLeadSession()`  [INFERRED]
  docs/ACCESS-CONTROL.md → src/server/policies/access.ts

## Import Cycles
- None detected.

## Communities (128 total, 16 thin omitted)

### Community 0 - "delete-story-dialog.tsx"
Cohesion: 0.12
Nodes (39): ChangeStoryDialog(), ChangeStoryDialogProps, answerImageMax(), answersGridClass(), Feedback, getAudioContextClass(), PageMcqBlock(), onSelect() (+31 more)

### Community 1 - "compressImage"
Cohesion: 0.19
Nodes (13): uploadSharedImage(), StoryCoverUploader(), onRemove(), onUpload(), onFileChange(), onFileChange(), compressImage(), CompressImageOptions (+5 more)

### Community 2 - "actions/branding.ts"
Cohesion: 0.21
Nodes (12): zod, brandingLogoKey(), safeRevalidateTag(), ActionResult, ensureBrandingRow(), removeInstitutionLogo(), updateInstitutionProfile(), uploadInstitutionLogo() (+4 more)

### Community 3 - "assessment-admin-client.tsx"
Cohesion: 0.16
Nodes (17): AssessmentAdminClient(), closeModal(), onDeactivate(), onSubmit(), onUploadChoice(), onUploadPrompt(), openCreate(), resetForm() (+9 more)

### Community 4 - "faqs.ts"
Cohesion: 0.11
Nodes (23): FAQ & Petunjuk (Bantuan) Implementation Plan, File map, Placeholder scan, Spec coverage (self-review), Task 10: Seed FAQ + integration authz tests, Task 11: Manual verification checklist, Task 1: Prisma schema + migration, Task 2: Zod validations + audit action names (+15 more)

### Community 5 - "pages-editor.tsx"
Cohesion: 0.14
Nodes (17): PageMediaUploaderHandle, cx(), draftsFromPages(), EditorCache, editorCache, hydrateFromCache(), mergeMedia(), mergePages() (+9 more)

### Community 6 - "user-account-menu.tsx"
Cohesion: 0.15
Nodes (11): initials(), shortName(), UserAccountMenu(), UserAccountMenuProps, DropdownMenu(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel() (+3 more)

### Community 7 - "sesi/page.tsx"
Cohesion: 0.08
Nodes (44): AsesmenPage(), CeritaContent(), CeritaPage(), toInput(), MuridContent(), MuridPage(), toInput(), DashboardPage() (+36 more)

### Community 8 - "session-hub-shell.tsx"
Cohesion: 0.12
Nodes (20): ObservationItem, ObservationPanel(), onSave(), AssessPhase, Props, SessionHubShell(), ensureQuestions(), goPhase() (+12 more)

### Community 9 - "actions/password.ts"
Cohesion: 0.09
Nodes (25): better-auth@^1.7.7, better-auth, GET, POST, getAppUrl(), normalizeAppUrl(), auth, authClient (+17 more)

### Community 10 - "package.json"
Cohesion: 0.08
Nodes (33): devDependencies, jsdom@^30.1.2, playwright@^1.64.1, @playwright/test@^1.64.1, tailwindcss@^4, @tailwindcss/turbopack@^4, @testing-library/jest-dom@^7.0.1, @testing-library/user-event@^14.6.8 (+25 more)

### Community 11 - "7. Bentuk laporan audit yang wajib dihasilkan"
Cohesion: 0.06
Nodes (34): 1. Pahami project yang sedang berjalan, 1. Prinsip umum storyboard, 2. Daftar 21 layar yang harus diperiksa, 2. Periksa UI aktual, 3. Alur navigasi utama yang diharapkan, 3. Bandingkan dengan 21 layar storyboard, 4. Audit alur sesi — fokus utama, 4. Catatan dan hal yang belum final dalam storyboard (+26 more)

### Community 12 - "evaluations.ts"
Cohesion: 0.19
Nodes (17): addChoice(), openEdit(), formFromQuestion(), defaultChoices(), draftFromSeed(), PageMcqEditor(), ensureDraft(), onAddChoice() (+9 more)

### Community 13 - "seed.ts"
Cohesion: 0.10
Nodes (38): COVER_PALETTES, crc32(), createAssessmentSeedQuestions(), DOMAIN_SEEDS, ensureAssessmentBank(), ensureAssignment(), ensureCategories(), ensureCategoryCover() (+30 more)

### Community 14 - "students.ts"
Cohesion: 0.09
Nodes (29): sessionStartStatus(), StudentSessionStartStatus, ActionErr, ActionOk, ActionResult, ActionErr, ActionOk, ActionResult (+21 more)

### Community 15 - "evaluations.ts"
Cohesion: 0.13
Nodes (20): createMcqImageSignedUrl(), pageMcqChoiceKey(), pageMcqPromptKey(), ActionErr, ActionOk, ActionResult, getPageMcq(), PageMcqChoiceView (+12 more)

### Community 16 - "Design System: CERMIN"
Cohesion: 0.07
Nodes (26): Buttons, Cards / Containers, Child mode controls, Colors, Components, Design System: CERMIN, Do:, Do's and Don'ts (+18 more)

### Community 17 - "access.ts"
Cohesion: 0.15
Nodes (17): Task 3: Policy `assertCanAccessGuide` (TDD), GET(), assertCanAccessGuide(), assertCanAccessMedia(), canAccessGuideDocument(), loadGuideForDownload(), loadMediaForSignedUrl(), loadStudentAccessCtx() (+9 more)

### Community 18 - "sessions.ts"
Cohesion: 0.09
Nodes (32): handleOpenChange(), ActionErr, ActionOk, ActionResult, AdvanceSessionPhaseResult, DomainProgressRow, getCachedPublishedStories, listPublishedStoriesForSession (+24 more)

### Community 19 - "web"
Cohesion: 0.07
Nodes (26): context, dockerfile, path, required, BETTER_AUTH_URL, CHOKIDAR_USEPOLLING, CI, HOSTNAME (+18 more)

### Community 20 - "page-media.tsx"
Cohesion: 0.14
Nodes (17): PreviewEvaluation, PreviewPage, PreviewPageMedia, Props, resolvePageMedia(), StoryPreviewPanel(), estimateSpeechSeconds(), fetchMediaUrl() (+9 more)

### Community 21 - "assessment-phase.tsx"
Cohesion: 0.20
Nodes (16): AssessmentFeedbackOverlay(), dropStyle(), Props, starStyle(), AssessmentPhase(), goQuestion(), reportProgress(), selectChoice() (+8 more)

### Community 22 - "student-avatar-uploader.tsx"
Cohesion: 0.31
Nodes (6): initials(), StudentAvatarUploader(), StudentAvatarUploaderProps, Avatar(), AvatarFallback(), AvatarImage()

### Community 23 - "dashboard-top-bar.tsx"
Cohesion: 0.17
Nodes (18): DashboardNav(), DashboardNavItem, DashboardNavProps, ICONS, NavPendingHint(), DashboardSidebar(), toggleCollapsed(), Props (+10 more)

### Community 24 - "media-student-authz.test.ts"
Cohesion: 0.08
Nodes (23): assertCanAccessStudent, assertCanEditStoryContent, assertCanReadSession, learningSessionFindUnique, listActiveStudentsForSessionMock, mediaAssetAggregate, mediaAssetCreate, mediaAssetDelete (+15 more)

### Community 25 - "dependencies"
Cohesion: 0.08
Nodes (25): dependencies, @base-ui/react@^1.9.0, class-variance-authority@^0.7.1, cn@^0.4.0, @fontsource/comic-neue@^5.3.0, lucide-react@^1.57.0, nanoid@^6.0.2, next@16.5.2 (+17 more)

### Community 26 - "AuthzError"
Cohesion: 0.11
Nodes (21): 3.3 Data (reuse, extend select), upsertSessionMcqResponse(), PublishedStoryOption, updateSessionStudent(), assertCanLeadSession(), AuthzError, readSessionUser(), assertCanManageSession() (+13 more)

### Community 27 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 28 - "invites.ts"
Cohesion: 0.18
Nodes (13): ActionErr, ActionOk, ActionResult, ListedUser, AcceptInviteInput, acceptInviteSchema, CreateInviteInput, createInviteSchema (+5 more)

### Community 29 - "story-detail-client.tsx"
Cohesion: 0.10
Nodes (27): class-variance-authority, AUTHORING_TAB_IDS, AuthoringStepId, parseAuthoringTab(), fetchSignedMediaUrl(), MediaPreview(), PageMediaItem, PageMediaUploader (+19 more)

### Community 31 - "Access Control — CERMIN"
Cohesion: 0.13
Nodes (15): 10. Audit events (minimum), 11. Threat notes, 1. Principles, 2. Roles, 3. Relationship rules, 4. Permission matrix, 5. Server API surface (policy helpers), 6. Story status transitions (+7 more)

### Community 32 - "student-detail-tabs.tsx"
Cohesion: 0.17
Nodes (17): parseTab(), Props, StudentDetailTabs(), onPopState(), TAB_OPTIONS, TabValue, Props, SesiPageTabs() (+9 more)

### Community 33 - "ui-skin.ts"
Cohesion: 0.39
Nodes (4): UI_SKIN_COOKIE, UiSkinDb, UiSkinDom, uiSkinToDom()

### Community 34 - "PRD — CERMIN"
Cohesion: 0.11
Nodes (19): 10. Fase setelah MVP, 1. Ringkasan produk, 2. Persona & peran, 3. Functional requirements, 4. Non-functional requirements, 5.1 Invite terapis/ortu, 5.2 Kelola murid & assignment, 5.3 Buat cerita (+11 more)

### Community 35 - "stories.ts"
Cohesion: 0.11
Nodes (21): ALLOWED_TRANSITIONS, ArchiveStoryInput, archiveStorySchema, CreatePageInput, createPageSchema, CreateStoryInput, createStorySchema, pageIdSchema (+13 more)

### Community 36 - "stories.ts"
Cohesion: 0.10
Nodes (22): resolveStoryCoverMediaId(), storyCoverMediaWhere, ActionErr, ActionOk, ActionResult, excerptText(), getCachedCategoriesForFilter, getStoryListPreview() (+14 more)

### Community 37 - "session-start-flow.tsx"
Cohesion: 0.16
Nodes (16): CategoryCard, CategoryCoverThumb(), CoverThumb(), excerpt(), isWizardStep(), Progress(), readWizardFromLocation(), SessionStartFlow() (+8 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 39 - "query-performance-optimizations.test.ts"
Cohesion: 0.25
Nodes (7): assertCanAccessStudent, guideDocumentFindUnique, requireSession, storyFindUnique, storyPageCount, storyQueryRaw, studentFindUnique

### Community 40 - "Dual UI skin (CERMIN / Windows XP) — Design"
Cohesion: 0.11
Nodes (18): 1. Goal, 2. Decisions (locked), 3. Architecture, 4.1 Prisma, 4.2 Cookie, 4.3 Validation / actions, 4. Data model, 5.1 Top bar (+10 more)

### Community 41 - "FAQ & Petunjuk penggunaan (Bantuan) — Design"
Cohesion: 0.12
Nodes (14): 10. Success criteria, 1. Goal, 2. Decisions (locked), 3.1 `FaqItem`, 3.2 `GuideDocument`, 3. Data model, 4. Storage & akses media, 5. Authz (+6 more)

### Community 42 - "scripts"
Cohesion: 0.12
Nodes (16): scripts, build, db:migrate, db:seed, db:studio, dev, lint, start (+8 more)

### Community 43 - "branding-storage.ts"
Cohesion: 0.27
Nodes (8): GET(), AVATAR_MAX_BYTES, AVATAR_SIGNED_TTL_SECONDS, BRANDING_ID, BRANDING_MAX_BYTES, BRANDING_SIGNED_TTL_SECONDS, createBrandingSignedUrl(), downloadBrandingObject()

### Community 44 - "avatar-storage.ts"
Cohesion: 0.16
Nodes (17): deleteAvatarObject(), studentFamilyPhotoKey(), uploadAvatarObject(), userAvatarKey(), validateAvatarFile(), Bucket, buckets, checkRateLimit() (+9 more)

### Community 45 - "PageLoading"
Cohesion: 0.19
Nodes (15): BelajarLoading(), BelajarSessionContent(), BelajarSessionPage(), JalankanContent(), JalankanSesiPage(), PageLoading(), PageLoadingProps, ProgressBar() (+7 more)

### Community 46 - "3. Entity definitions"
Cohesion: 0.13
Nodes (15): 3. Entity definitions, InviteToken / UserPreference / AuditLog, LearningSession, MediaAsset, PageMcq / PageMcqChoice, ParentLink, SessionMcqResponse, SessionObservation (+7 more)

### Community 47 - "students.ts"
Cohesion: 0.25
Nodes (14): DEFAULT_PAGE_SIZE, first(), MAX_PAGE_SIZE, PaginationMeta, paginationMeta(), ParsedListQuery, parseListQuery(), ParseListQueryOptions (+6 more)

### Community 48 - "UI Design System — CERMIN"
Cohesion: 0.14
Nodes (14): 10. Motion, 11. Copy & tone (ID), 12. Anti-patterns, 1. Tujuan desain, 2. Dua permukaan, 3. Prinsip, 4. Tipografi, 5. Warna (arah awal — CSS variables) (+6 more)

### Community 49 - "actions/media.ts"
Cohesion: 0.17
Nodes (11): ActionErr, ActionOk, ActionResult, AUDIO_MIMES, formString(), IMAGE_MIMES, MIME_EXT, uploadMedia() (+3 more)

### Community 50 - "avatar-storage.ts"
Cohesion: 0.16
Nodes (12): GET(), GET(), parseSlot(), categoryIdSchema, GET(), AVATAR_BUCKET, createAvatarSignedUrl(), IMAGE_MIMES (+4 more)

### Community 51 - "pengaturan/page.tsx"
Cohesion: 0.22
Nodes (10): PengaturanContent(), PengaturanPage(), metadata, RootLayout(), viewport, ServiceWorkerRegister(), APP_NAME, APP_VERSION (+2 more)

### Community 52 - "murid/[id]/page.tsx"
Cohesion: 0.06
Nodes (50): AGENTS — CERMIN, Baca dulu (sesuai tugas), Invarian non-nego, Lokasi kode, Produk, Stack, This is NOT the Next.js you know, Desain — Foto profil keluarga murid (+42 more)

### Community 53 - "helpers.ts"
Cohesion: 0.31
Nodes (11): adminEmail, adminPassword, ensureChildModeFixture(), ensureCredentialUser(), ensureDisabledUser(), ensureIsolationFixture(), expectDashboard(), getPrisma() (+3 more)

### Community 54 - "CalmSenseBackdrop"
Cohesion: 0.24
Nodes (12): BelajarLayout(), SesiFullscreenLayout(), CalmSenseBackdrop(), OpenBookCue(), Props, SoftHills(), Variant, SessionEnterFullscreen() (+4 more)

### Community 55 - "Product"
Cohesion: 0.17
Nodes (11): Accessibility & Inclusion, Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Positioning, Product (+3 more)

### Community 56 - "File structure (lock-in)"
Cohesion: 0.22
Nodes (9): File structure (lock-in), Task 10: E2E Playwright + polish, Task 1: Scaffold Next.js + tooling, Task 2: Prisma schema + seed, Task 3: Better Auth + login page, Task 4: Access policy helpers + unit tests (TDD), Task 5: Invites + user management (Admin), Task 7: Stories, pages, status workflow (+1 more)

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

### Community 62 - "updateMyPreference"
Cohesion: 0.31
Nodes (10): PreferenceForm(), onSubmit(), PreferenceSnapshot, SKINS, ThemeSwitcher(), selectSkin(), ThemeSwitcherProps, applyUiSkinDom() (+2 more)

### Community 63 - "session-start-entry.tsx"
Cohesion: 0.23
Nodes (11): SessionStartEntry(), onPickStudent(), statusLabel(), statusPillClass(), studentAvatarClass(), studentCardClass(), startOrResumeStudentSession(), StudentForSessionStart (+3 more)

### Community 64 - "dashboard-shell.ts"
Cohesion: 0.27
Nodes (9): DashboardAside(), DashboardHeader(), DashboardLayout(), DashboardSidebarFallback(), DashboardTopBarFallback(), DashboardShellPreference, DashboardShellUser, getDashboardShellData (+1 more)

### Community 65 - "domain-grid.tsx"
Cohesion: 0.23
Nodes (10): DomainCover(), DomainGrid(), openDomain(), domainSubtitle(), Props, applyDomainLocks(), enterDomain(), listPublishedStoryCards() (+2 more)

### Community 67 - "Dual UI Skin (CERMIN / XP) Implementation Plan"
Cohesion: 0.14
Nodes (11): Dual UI Skin (CERMIN / XP) Implementation Plan, Self-review, Task 1: Create feature branch, Task 2: Prisma `UiSkin` + migration, Task 3: Zod + preference actions + cookie helper, Task 4: Root layout `data-theme`, Task 5: XP CSS skin (tokens + chrome), Task 6: ThemeSwitcher + top bar + preference form (+3 more)

### Community 68 - "session-list.tsx"
Cohesion: 0.36
Nodes (7): ResetSessionButton(), onClick(), phaseLabel(), Props, SessionList(), ListedSession, resetLearningSession()

### Community 69 - "session-phase-authz.test.ts"
Cohesion: 0.14
Nodes (13): assertCanLeadSession, assessmentQuestionAggregate, assessmentQuestionCreate, learningSessionCreate, learningSessionFindFirst, learningSessionFindUnique, learningSessionUpdate, requireRole (+5 more)

### Community 70 - "status-timeline.tsx"
Cohesion: 0.17
Nodes (15): ACTION_LABEL, StatusActions(), onTransition(), cx(), FORWARD_ACTION, ICONS, PIPELINE, pipelineIndex() (+7 more)

### Community 71 - "dashboard-breadcrumbs.tsx"
Cohesion: 0.33
Nodes (6): DashboardBreadcrumbs(), DashboardBreadcrumbsProps, BreadcrumbCrumb, buildDashboardBreadcrumbs(), labelForSegment(), SEGMENT_LABEL

### Community 73 - "help-actions.test.ts"
Cohesion: 0.20
Nodes (9): faqItemCreate, faqItemDelete, faqItemFindMany, faqItemFindUnique, faqItemUpdate, requireRole, requireSession, revalidatePath (+1 more)

### Community 74 - "Setup Supabase — CERMIN"
Cohesion: 0.25
Nodes (8): 1. Buat proyek, 2. Connection string untuk Prisma, 3. Storage bucket private, 4. API keys, 5. Migrasi & seed (setelah `.env.local` siap), 6. Checklist keamanan, Checklist singkat, Setup Supabase — CERMIN

### Community 75 - "allowBuilds"
Cohesion: 0.22
Nodes (8): allowBuilds, esbuild, prisma, @prisma/engines, sharp, unrs-resolver, workerd, minimumReleaseAgeExclude

### Community 76 - "invite-disable-authz.test.ts"
Cohesion: 0.22
Nodes (8): checkRateLimit, getRequestIp, inviteCreate, requireRole, revalidatePath, userFindUnique, userUpdate, writeAudit

### Community 77 - "actions/audit.ts"
Cohesion: 0.14
Nodes (20): AuditPage(), toInput(), AuditLogList(), formatMetadata(), Props, ListQueryInput, ListResult, firstParam() (+12 more)

### Community 78 - "[0.2.0] — 2026-10-15"
Cohesion: 0.29
Nodes (6): [0.1.0] — 2026-10-15, [0.2.0] — 2026-10-15, Catatan instalasi, Changelog, Ditambahkan, Ditambahkan

### Community 79 - "Docker — CERMIN (dev + hot reload)"
Cohesion: 0.29
Nodes (7): 1. Apa yang dijalankan Docker, 2. Prasyarat, 3. Perintah, 4. Hot reload, 5. Tanpa Docker (opsional), 6. Produksi, Docker — CERMIN (dev + hot reload)

### Community 80 - "media/[id]/route.ts"
Cohesion: 0.21
Nodes (13): GET(), createMcqImagesSignedUrlMap(), MCQ_BUCKET, batchGetCachedSignedUrls(), batchSetCachedSignedUrls(), cache, CacheEntry, clearSignedUrlCache() (+5 more)

### Community 81 - "guides.ts"
Cohesion: 0.15
Nodes (19): Task 9: Guide panel UI (list + preview + upload), 7. Server actions (ringkas), listFaqsForViewer(), ActionErr, ActionOk, ActionResult, deleteGuide(), formString() (+11 more)

### Community 82 - "user-account-menu.test.tsx"
Cohesion: 0.25
Nodes (7): @testing-library/react@^16.3.3, @testing-library/react, push, refresh, replace, signOut, uploadUserAvatar

### Community 83 - "CERMIN — CERita MIRip Aku"
Cohesion: 0.33
Nodes (6): CERMIN — CERita MIRip Aku, Docs, Jalankan lokal (Docker + hot reload), Stack, Tanpa Docker, Tes

### Community 84 - "cerita/[id]/page.tsx"
Cohesion: 0.20
Nodes (19): allowedTargets(), canEditContent(), CeritaDetailContent(), CeritaDetailPage(), instant, resolveActiveTab(), STATUS_LABEL, CeritaPratinjauPage() (+11 more)

### Community 85 - "landing-header.tsx"
Cohesion: 0.31
Nodes (6): BrandMark(), BrandMarkProps, LandingHeader(), LandingHeaderProps, NAV, brandingLogoSrc()

### Community 86 - "Prisma (CERMIN MVP)"
Cohesion: 0.40
Nodes (4): Apply migrations + seed, Prisma 7 notes, Prisma (CERMIN MVP), Private media bucket (`cermin-media`)

### Community 88 - "createStudent"
Cohesion: 0.39
Nodes (7): TambahMuridContent(), TambahMuridPage(), CreateStudentForm(), onSubmit(), resetForm(), onSubmit(), dateOfBirthFromAgeYears()

### Community 96 - "vitest"
Cohesion: 0.12
Nodes (9): vitest, auditCreate, learningSessionFindUnique, requireSession, revalidatePath, storyFindMany, loginSchema, MediaRef (+1 more)

### Community 98 - "landing-page.tsx"
Cohesion: 0.14
Nodes (19): LandingFaq(), LandingFooter(), LandingFooterProps, LandingInstitutionBar(), Props, CAROUSEL_SLIDES, LandingPage(), ROLES (+11 more)

### Community 99 - "lib/audit.ts"
Cohesion: 0.36
Nodes (7): OPTIONAL_AUDIT_ACTIONS, REQUIRED_AUDIT_ACTIONS, RequiredAuditAction, isSensitiveAuditKey(), sanitizeAuditMetadata(), sanitizeValue(), SENSITIVE_KEY_EXACT

### Community 102 - "db.ts"
Cohesion: 0.13
Nodes (16): @prisma/client, createPool(), createPrismaClient(), dbRetry, discardPoolAndClient(), getPrismaClient(), globalForPrisma, isTransientDbError() (+8 more)

### Community 103 - "assessments.ts"
Cohesion: 0.10
Nodes (24): ActionErr, ActionOk, ActionResult, assertCanManageSession(), bankForSessionPhase(), kindForSessionPhase(), listAssessmentQuestionsForSession(), submitAssessmentAnswer() (+16 more)

### Community 104 - "ERD — CERMIN"
Cohesion: 0.29
Nodes (7): 1. Diagram (logical), 2. Cardinality summary, 4. Indexes (minimum), 5. Media storage mapping, 6. Seed data, 7. Out of schema (intentionally), ERD — CERMIN

### Community 105 - "vitest"
Cohesion: 0.17
Nodes (11): assertCanLeadSession, learningSessionCreate, parentLinkCreate, requireRole, requireSession, revalidatePath, storyFindUnique, studentCreate (+3 more)

### Community 106 - "CERMIN — Redesign Mulai Sesi: Kategori → Cerita → Player"
Cohesion: 0.15
Nodes (12): 1. Ringkasan masalah, 2. Keputusan yang disepakati, 3.1 Dashboard `/dashboard/sesi`, 3.2 Player `/belajar/[sessionId]`, 3. Arsitektur, 4. Komponen (usulan file), 5. UI / a11y, 6. Error & edge (+4 more)

### Community 107 - "queries/branding.ts"
Cohesion: 0.21
Nodes (9): Home(), HomeGate(), metadata, Props, cachedQuery(), getBrandingPublic, getCachedBrandingPublic, listPublishedFaqsPublic (+1 more)

### Community 108 - "session-reader.tsx"
Cohesion: 0.14
Nodes (23): EvaluationPanel(), FlipDir, prefersReducedMotion(), resolvePortrait(), SessionReader(), finishDomainAfterEval(), onBackToHub(), onEndSession() (+15 more)

### Community 109 - "story-list.tsx"
Cohesion: 0.33
Nodes (6): ContinueIcon(), Props, STATUS_LABEL, StoryList(), StoryListItem, ListedStory

### Community 110 - "react"
Cohesion: 0.09
Nodes (15): @base-ui/react, cn, lucide-react, PreferenceFormProps, PREVIEW_CLASS, SIZES, SKINS, SettingsSection() (+7 more)

### Community 111 - "next"
Cohesion: 0.13
Nodes (29): next, react, BuatCeritaContent(), BuatCeritaPage(), CreateStoryForm(), ROADMAP, Props, StoryMetaForm() (+21 more)

### Community 112 - "help-access.test.ts"
Cohesion: 0.40
Nodes (4): admin, disabled, ortu, terapis

### Community 113 - "sonner.tsx"
Cohesion: 0.33
Nodes (4): next-themes@^0.4.6, sonner@^2.0.8, next-themes, sonner

### Community 114 - "enter-domain-cursor.test.ts"
Cohesion: 0.22
Nodes (8): learningSessionFindUnique, learningSessionUpdate, requireSession, revalidatePath, sessionDomainProgressUpsert, storyFindMany, storyPageCount, transaction

### Community 115 - "disabled-and-transitions.test.ts"
Cohesion: 0.14
Nodes (15): CERMIN MVP Implementation Plan, Out of plan (Phase 2 — do not implement in this plan), Self-review, Task 8: Private media upload + gated access, canAccessStudent(), canLeadSession(), canPublishStory(), PolicyUser (+7 more)

### Community 116 - "assignment-actions.tsx"
Cohesion: 0.48
Nodes (6): EndAssignmentButton(), onEnd(), UnlinkParentButton(), onUnlink(), endTherapistAssignment(), unlinkParent()

### Community 117 - "query-performance-enhancement.test.ts"
Cohesion: 0.11
Nodes (17): assertCanAccessStudent, assertCanReadSession, learningSessionCount, learningSessionFindMany, learningSessionFindUnique, listActiveStudentsForSessionMock, loadMediaForSignedUrl, mediaAssetFindMany (+9 more)

### Community 118 - "preferences.ts"
Cohesion: 0.21
Nodes (9): ActionErr, ActionOk, ActionResult, preferenceSelect, TEXT_SIZE_LABELS, textSizeSchema, uiSkinSchema, UpdatePreferenceInput (+1 more)

### Community 119 - "acceptInvite"
Cohesion: 0.36
Nodes (7): AcceptInviteForm(), onSubmit(), instant, TerimaUndanganContent(), TerimaUndanganPage(), acceptInvite(), hashToken()

### Community 120 - "session-fullscreen.ts"
Cohesion: 0.38
Nodes (5): leaveWithoutEnding(), DocWithFs, ElWithFs, exitSessionFullscreen(), isSessionFullscreen()

### Community 121 - "toActionError"
Cohesion: 0.18
Nodes (29): Task 6: Students + assignments + parent links, Task 4: FAQ server actions (TDD authz), onSubmit(), onSubmit(), onSubmit(), onSubmit(), toActionError(), writeAudit() (+21 more)

### Community 122 - "bantuan/page.tsx"
Cohesion: 0.50
Nodes (3): BantuanPage(), CARDS, PHASES

### Community 123 - "assessment-admin-client.tsx"
Cohesion: 0.20
Nodes (10): AssessmentBank, ChoiceDraft, FormState, PageMcqChoiceDraft, PageMcqDraft, PageMcqSeed, AssessmentQuestionAdmin, MCQ_MAX_CHOICES (+2 more)

### Community 127 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.4.0, eslint, eslint-config-next

### Community 130 - "story-status.test.ts"
Cohesion: 0.40
Nodes (3): canTransitionStoryStatus(), STORY_STATUSES, LEGAL

## Knowledge Gaps
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `delete-story-dialog.tsx`, `actions/branding.ts`, `faqs.ts`, `user-account-menu.tsx`, `sesi/page.tsx`, `session-hub-shell.tsx`, `actions/password.ts`, `package.json`, `students.ts`, `evaluations.ts`, `access.ts`, `sessions.ts`, `student-avatar-uploader.tsx`, `dashboard-top-bar.tsx`, `dependencies`, `story-detail-client.tsx`, `student-detail-tabs.tsx`, `stories.ts`, `session-start-flow.tsx`, `branding-storage.ts`, `avatar-storage.ts`, `PageLoading`, `avatar-storage.ts`, `pengaturan/page.tsx`, `murid/[id]/page.tsx`, `session-start-entry.tsx`, `dashboard-shell.ts`, `domain-grid.tsx`, `session-list.tsx`, `status-timeline.tsx`, `dashboard-breadcrumbs.tsx`, `actions/audit.ts`, `media/[id]/route.ts`, `guides.ts`, `cerita/[id]/page.tsx`, `landing-header.tsx`, `createStudent`, `landing-page.tsx`, `assessments.ts`, `queries/branding.ts`, `session-reader.tsx`, `story-list.tsx`, `react`, `assignment-actions.tsx`, `query-performance-enhancement.test.ts`, `preferences.ts`, `bantuan/page.tsx`, `assessment-admin-client.tsx`, `next.config.ts`, `mulai/page.tsx`?**
  _High betweenness centrality (0.131) - this node is a cross-community bridge._
- **Should `delete-story-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11702127659574468 - nodes in this community are weakly interconnected._
- **Why does `react` connect `next` to `delete-story-dialog.tsx`, `pages-editor.tsx`, `user-account-menu.tsx`, `sesi/page.tsx`, `session-hub-shell.tsx`, `package.json`, `students.ts`, `access.ts`, `sessions.ts`, `page-media.tsx`, `assessment-phase.tsx`, `student-avatar-uploader.tsx`, `dashboard-top-bar.tsx`, `dependencies`, `story-detail-client.tsx`, `card.tsx`, `student-detail-tabs.tsx`, `session-start-flow.tsx`, `PageLoading`, `pengaturan/page.tsx`, `murid/[id]/page.tsx`, `CalmSenseBackdrop`, `updateMyPreference`, `session-start-entry.tsx`, `dashboard-shell.ts`, `domain-grid.tsx`, `session-list.tsx`, `status-timeline.tsx`, `table.tsx`, `landing-header.tsx`, `queries/branding.ts`, `session-reader.tsx`, `story-list.tsx`, `react`, `assignment-actions.tsx`, `acceptInvite`, `assessment-admin-client.tsx`?**
  _High betweenness centrality (0.122) - this node is a cross-community bridge._
- **Should `faqs.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10507246376811594 - nodes in this community are weakly interconnected._
- **Why does `requireSession` connect `cerita/[id]/page.tsx` to `assessment-admin-client.tsx`, `faqs.ts`, `sesi/page.tsx`, `session-hub-shell.tsx`, `actions/password.ts`, `evaluations.ts`, `students.ts`, `evaluations.ts`, `access.ts`, `sessions.ts`, `AuthzError`, `stories.ts`, `session-start-flow.tsx`, `avatar-storage.ts`, `PageLoading`, `students.ts`, `avatar-storage.ts`, `pengaturan/page.tsx`, `murid/[id]/page.tsx`, `updateMyPreference`, `session-start-entry.tsx`, `dashboard-shell.ts`, `domain-grid.tsx`, `session-list.tsx`, `status-timeline.tsx`, `media/[id]/route.ts`, `guides.ts`, `db.ts`, `assessments.ts`, `session-reader.tsx`, `next`, `preferences.ts`, `toActionError`, `bantuan/page.tsx`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `pages-editor.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Should `user-account-menu.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14666666666666667 - nodes in this community are weakly interconnected._