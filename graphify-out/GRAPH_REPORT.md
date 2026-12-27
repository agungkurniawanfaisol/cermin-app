# Graph Report - cermin-app  (2026-12-27)

## Corpus Check
- 356 files · ~144,897 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: .woff2 5, (none) 2, .ico 2)

## Summary
- 2165 nodes · 5299 edges · 135 communities (115 shown, 20 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 72 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3cdd4b69`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- delete-story-dialog.tsx
- preferences.ts
- sesi/page.tsx
- assessment-admin-client.tsx
- queries/session-review.ts
- faqs.ts
- user-account-menu.tsx
- invite-disable-authz.test.ts
- SessionHubShell
- auth-login.ts
- package.json
- 7. Bentuk laporan audit yang wajib dihasilkan
- assessment-admin-client.tsx
- seed.ts
- students.ts
- evaluations.ts
- Design System: CERMIN
- murid/[id]/page.tsx
- sessions.ts
- web
- page-media.tsx
- query-performance-optimizations.test.ts
- student-detail-tabs.tsx
- dashboard-top-bar.tsx
- media-student-authz.test.ts
- dependencies
- AuthzError
- components.json
- assignment-actions.tsx
- pages-editor.tsx
- Access Control — CERMIN
- PagesEditor
- ui-skin.ts
- PRD — CERMIN
- story.ts
- requireSession
- session-start-flow.tsx
- compilerOptions
- help-access.test.ts
- Dual UI skin (CERMIN / Windows XP) — Design
- FAQ & Petunjuk penggunaan (Bantuan) — Design
- scripts
- murid/page.tsx
- signed-url-cache.ts
- assessment-phase.tsx
- 3. Entity definitions
- transitionStoryStatus
- UI Design System — CERMIN
- actions/media.ts
- vitest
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
- status-timeline.tsx
- dashboard-breadcrumbs.tsx
- list-query.ts
- Setup Supabase — CERMIN
- allowBuilds
- student-report-panel.tsx
- actions/audit.ts
- [0.2.0] — 2026-10-15
- Docker — CERMIN (dev + hot reload)
- avatar-storage.ts
- guides.ts
- invites.ts
- CERMIN — CERita MIRip Aku
- queries/session-cohort.ts
- lib/audit.ts
- Prisma (CERMIN MVP)
- compress-image.ts
- AGENTS — CERMIN
- sw.js
- cerita/[id]/page.tsx
- branding-public.ts
- assessments.ts
- db.ts
- assessments.ts
- ERD — CERMIN
- vitest
- CERMIN — Redesign Mulai Sesi: Kategori → Cerita → Player
- landing-page.tsx
- session-reader.tsx
- CreateStudentForm
- domain-grid.tsx
- next
- ulasan/[sessionId]/page.tsx
- avatars.ts
- auth.ts
- session-start-entry.tsx
- lucide-react
- query-performance-enhancement.test.ts
- evaluation.ts
- zod
- dashboard/page.tsx
- dashboard.ts
- toActionError
- actions/password.ts
- archive-story-authz.test.ts
- install-hint.tsx
- assertCanAccessStudent
- eslint.config.mjs
- format-date.ts
- session-fullscreen.ts
- @testing-library/jest-dom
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
9. `lucide-react` - 52 edges
10. `requireRole()` - 51 edges

## Surprising Connections (you probably didn't know these)
- `Task 5: Invites + user management (Admin)` --references--> `writeAudit()`  [INFERRED]
  docs/superpowers/plans/2026-10-15-cermin-mvp.md → src/lib/audit.ts
- `4. Priority cases — Integration` --references--> `writeAudit()`  [INFERRED]
  docs/TEST-PLAN.md → src/lib/audit.ts
- `2. Keputusan yang disepakati` --references--> `updateSessionStudent()`  [INFERRED]
  docs/superpowers/specs/2026-10-16-sesi-category-story-player-design.md → src/server/actions/sessions.ts
- `7. Media access flow` --references--> `assertCanAccessMedia()`  [INFERRED]
  docs/ACCESS-CONTROL.md → src/server/policies/access.ts
- `Invarian non-nego` --references--> `assertCanAccessStudent()`  [INFERRED]
  AGENTS.md → src/server/policies/access.ts

## Import Cycles
- None detected.

## Communities (135 total, 20 thin omitted)

### Community 0 - "delete-story-dialog.tsx"
Cohesion: 0.10
Nodes (43): ChangeStoryDialog(), ChangeStoryDialogProps, answerImageMax(), answersGridClass(), Feedback, getAudioContextClass(), PageMcqBlock(), onSelect() (+35 more)

### Community 1 - "preferences.ts"
Cohesion: 0.16
Nodes (20): Task 3: Zod + preference actions + cookie helper, AsesmenPage(), CeritaContent(), CeritaPage(), toInput(), PengaturanContent(), PengaturanPage(), MulaiPanel() (+12 more)

### Community 2 - "sesi/page.tsx"
Cohesion: 0.29
Nodes (11): filterCacheKey(), parseTab(), RingkasPanel(), RiwayatPanel(), ScoreBar(), SesiBodySkeleton(), SesiContent(), SesiPage() (+3 more)

### Community 3 - "assessment-admin-client.tsx"
Cohesion: 0.19
Nodes (12): AssessmentAdminClient(), closeModal(), onDeactivate(), onUploadChoice(), onUploadPrompt(), openCreate(), resetForm(), blankChoices() (+4 more)

### Community 4 - "queries/session-review.ts"
Cohesion: 0.15
Nodes (16): answerBlock(), buildSessionReviewTimeline(), ReviewAnswer, ReviewBlockKind, ReviewGap, ReviewNote, ReviewPhase, ReviewStory (+8 more)

### Community 5 - "faqs.ts"
Cohesion: 0.12
Nodes (21): FAQ & Petunjuk (Bantuan) Implementation Plan, File map, Placeholder scan, Spec coverage (self-review), Task 10: Seed FAQ + integration authz tests, Task 11: Manual verification checklist, Task 1: Prisma schema + migration, Task 2: Zod validations + audit action names (+13 more)

### Community 6 - "user-account-menu.tsx"
Cohesion: 0.05
Nodes (51): @testing-library/react@^16.3.3, @testing-library/react, addChoice(), openEdit(), formFromQuestion(), defaultChoices(), draftFromSeed(), PageMcqEditor() (+43 more)

### Community 7 - "invite-disable-authz.test.ts"
Cohesion: 0.22
Nodes (8): checkRateLimit, getRequestIp, inviteCreate, requireRole, revalidatePath, userFindUnique, userUpdate, writeAudit

### Community 8 - "SessionHubShell"
Cohesion: 0.16
Nodes (18): EvaluationPanel(), ObservationItem, ObservationPanel(), onSave(), AssessPhase, Props, SessionHubShell(), ensureQuestions() (+10 more)

### Community 9 - "auth-login.ts"
Cohesion: 0.16
Nodes (14): onSubmit(), Bucket, buckets, checkRateLimit(), RATE_LIMIT_MESSAGE, RateLimitResult, getRequestIp(), ActionErr (+6 more)

### Community 10 - "package.json"
Cohesion: 0.08
Nodes (25): devDependencies, jsdom@^30.1.2, playwright@^1.64.1, @playwright/test@^1.64.1, tailwindcss@^4, @tailwindcss/turbopack@^4, @testing-library/user-event@^14.6.8, tsx@^4.23.15 (+17 more)

### Community 11 - "7. Bentuk laporan audit yang wajib dihasilkan"
Cohesion: 0.06
Nodes (34): 1. Pahami project yang sedang berjalan, 1. Prinsip umum storyboard, 2. Daftar 21 layar yang harus diperiksa, 2. Periksa UI aktual, 3. Alur navigasi utama yang diharapkan, 3. Bandingkan dengan 21 layar storyboard, 4. Audit alur sesi — fokus utama, 4. Catatan dan hal yang belum final dalam storyboard (+26 more)

### Community 12 - "assessment-admin-client.tsx"
Cohesion: 0.20
Nodes (10): AssessmentBank, ChoiceDraft, FormState, PageMcqChoiceDraft, PageMcqDraft, PageMcqSeed, AssessmentQuestionAdmin, MCQ_MAX_CHOICES (+2 more)

### Community 13 - "seed.ts"
Cohesion: 0.10
Nodes (37): COVER_PALETTES, crc32(), createAssessmentSeedQuestions(), DOMAIN_SEEDS, ensureAssessmentBank(), ensureAssignment(), ensureCategories(), ensureCategoryCover() (+29 more)

### Community 14 - "students.ts"
Cohesion: 0.09
Nodes (29): sessionStartStatus(), StudentSessionStartStatus, ActionErr, ActionOk, ActionResult, ActionErr, ActionOk, ActionResult (+21 more)

### Community 15 - "evaluations.ts"
Cohesion: 0.18
Nodes (15): createMcqImageSignedUrl(), pageMcqChoiceKey(), pageMcqPromptKey(), ActionErr, ActionOk, ActionResult, getPageMcq(), listSessionMcqSummary() (+7 more)

### Community 16 - "Design System: CERMIN"
Cohesion: 0.07
Nodes (26): Buttons, Cards / Containers, Child mode controls, Colors, Components, Design System: CERMIN, Do:, Do's and Don'ts (+18 more)

### Community 17 - "murid/[id]/page.tsx"
Cohesion: 0.16
Nodes (17): ArchiveStudentButton(), MuridDetailContent(), MuridDetailLoader(), MuridDetailPage(), STATUS_LABEL, isTransientDbError(), getStudentDetail(), bucketAnswers() (+9 more)

### Community 18 - "sessions.ts"
Cohesion: 0.07
Nodes (41): handleOpenChange(), resolveStoryCoverMediaId(), storyCoverMediaWhere, ActionErr, ActionOk, ActionResult, AdvanceSessionPhaseResult, countPublishedStoriesForSession (+33 more)

### Community 19 - "web"
Cohesion: 0.07
Nodes (26): context, dockerfile, path, required, BETTER_AUTH_URL, CHOKIDAR_USEPOLLING, CI, HOSTNAME (+18 more)

### Community 20 - "page-media.tsx"
Cohesion: 0.11
Nodes (27): PreviewEvaluation, PreviewPage, PreviewPageMedia, Props, resolvePageMedia(), StoryPreviewPanel(), CoverThumb(), estimateSpeechSeconds() (+19 more)

### Community 21 - "query-performance-optimizations.test.ts"
Cohesion: 0.22
Nodes (8): getStoryEditorShell(), assertCanAccessStudent, guideDocumentFindUnique, requireSession, storyFindUnique, storyPageCount, storyQueryRaw, studentFindUnique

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
Nodes (34): dependencies, @base-ui/react@^1.9.0, better-auth@^1.7.7, class-variance-authority@^0.7.1, @fontsource/comic-neue@^5.3.0, lucide-react@^1.57.0, nanoid@^6.0.2, next@16.5.2 (+26 more)

### Community 26 - "AuthzError"
Cohesion: 0.14
Nodes (19): onSubmit(), upsertSessionMcqResponse(), addObservation(), assertCanReadSession(), getSessionForReader(), getSessionHub(), listSessionDomains(), loadDomainCards() (+11 more)

### Community 27 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 28 - "assignment-actions.tsx"
Cohesion: 0.48
Nodes (6): EndAssignmentButton(), onEnd(), UnlinkParentButton(), onUnlink(), endTherapistAssignment(), unlinkParent()

### Community 29 - "pages-editor.tsx"
Cohesion: 0.18
Nodes (13): fetchSignedMediaUrl(), MediaPreview(), PageMediaItem, PageMediaUploader, PageMediaUploaderHandle, storyImageInputId(), UploadedMediaPayload, EditorCache (+5 more)

### Community 31 - "Access Control — CERMIN"
Cohesion: 0.13
Nodes (15): 10. Audit events (minimum), 11. Threat notes, 1. Principles, 2. Roles, 3. Relationship rules, 4. Permission matrix, 5. Server API surface (policy helpers), 6. Story status transitions (+7 more)

### Community 32 - "PagesEditor"
Cohesion: 0.15
Nodes (16): cx(), draftsFromPages(), hydrateFromCache(), mergeMedia(), mergePages(), normalizeDraft(), PagesEditor(), movePage() (+8 more)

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
Cohesion: 0.19
Nodes (11): categoryIdSchema, GET(), GET(), BantuanPage(), CARDS, PHASES, BuatCeritaContent(), BuatCeritaPage() (+3 more)

### Community 37 - "session-start-flow.tsx"
Cohesion: 0.18
Nodes (13): CategoryCard, CategoryCoverThumb(), excerpt(), isWizardStep(), Progress(), readWizardFromLocation(), SessionStartFlow(), onPopState() (+5 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 39 - "help-access.test.ts"
Cohesion: 0.29
Nodes (7): Task 3: Policy `assertCanAccessGuide` (TDD), assertCanAccessGuide(), canAccessGuideDocument(), admin, disabled, ortu, terapis

### Community 40 - "Dual UI skin (CERMIN / Windows XP) — Design"
Cohesion: 0.11
Nodes (18): 1. Goal, 2. Decisions (locked), 3. Architecture, 4.1 Prisma, 4.2 Cookie, 4.3 Validation / actions, 4. Data model, 5.1 Top bar (+10 more)

### Community 41 - "FAQ & Petunjuk penggunaan (Bantuan) — Design"
Cohesion: 0.12
Nodes (14): 10. Success criteria, 1. Goal, 2. Decisions (locked), 3.1 `FaqItem`, 3.2 `GuideDocument`, 3. Data model, 4. Storage & akses media, 5. Authz (+6 more)

### Community 42 - "scripts"
Cohesion: 0.12
Nodes (16): scripts, build, db:migrate, db:seed, db:studio, dev, lint, start (+8 more)

### Community 43 - "murid/page.tsx"
Cohesion: 0.17
Nodes (15): MuridContent(), MuridPage(), toInput(), ListFilters(), replaceParams(), updateParam(), hrefFor(), ListPagination() (+7 more)

### Community 44 - "signed-url-cache.ts"
Cohesion: 0.25
Nodes (10): GET(), SignMediaInput, signMediaUrls(), batchGetCachedSignedUrls(), batchSetCachedSignedUrls(), cache, CacheEntry, clearSignedUrlCache() (+2 more)

### Community 45 - "assessment-phase.tsx"
Cohesion: 0.18
Nodes (17): AssessmentPhase(), goQuestion(), reportProgress(), selectChoice(), kindLabel(), Props, getAudioContextClass(), getSharedContext() (+9 more)

### Community 46 - "3. Entity definitions"
Cohesion: 0.13
Nodes (15): 3. Entity definitions, InviteToken / UserPreference / AuditLog, LearningSession, MediaAsset, PageMcq / PageMcqChoice, ParentLink, SessionMcqResponse, SessionObservation (+7 more)

### Community 47 - "transitionStoryStatus"
Cohesion: 0.12
Nodes (16): CERMIN MVP Implementation Plan, File structure (lock-in), Out of plan (Phase 2 — do not implement in this plan), Self-review, Task 10: E2E Playwright + polish, Task 1: Scaffold Next.js + tooling, Task 2: Prisma schema + seed, Task 3: Better Auth + login page (+8 more)

### Community 48 - "UI Design System — CERMIN"
Cohesion: 0.14
Nodes (14): 10. Motion, 11. Copy & tone (ID), 12. Anti-patterns, 1. Tujuan desain, 2. Dua permukaan, 3. Prinsip, 4. Tipografi, 5. Warna (arah awal — CSS variables) (+6 more)

### Community 49 - "actions/media.ts"
Cohesion: 0.21
Nodes (10): ActionErr, ActionOk, ActionResult, AUDIO_MIMES, formString(), IMAGE_MIMES, MIME_EXT, mediaIdSchema (+2 more)

### Community 50 - "vitest"
Cohesion: 0.09
Nodes (15): vitest, auditCount, auditFindMany, requireRole, faqItemCreate, faqItemDelete, faqItemFindMany, faqItemFindUnique (+7 more)

### Community 51 - "pengaturan/page.tsx"
Cohesion: 0.28
Nodes (6): metadata, RootLayout(), viewport, ServiceWorkerRegister(), APP_NAME, APP_VERSION

### Community 52 - "updateMyPreference"
Cohesion: 0.39
Nodes (8): Task 6: ThemeSwitcher + top bar + preference form, PreferenceForm(), onSubmit(), ThemeApply(), ThemeSwitcher(), selectSkin(), applyUiSkinDom(), updateMyPreference()

### Community 53 - "helpers.ts"
Cohesion: 0.31
Nodes (11): adminEmail, adminPassword, ensureChildModeFixture(), ensureCredentialUser(), ensureDisabledUser(), ensureIsolationFixture(), expectDashboard(), getPrisma() (+3 more)

### Community 54 - "CalmSenseBackdrop"
Cohesion: 0.24
Nodes (12): BelajarLayout(), SesiFullscreenLayout(), CalmSenseBackdrop(), OpenBookCue(), Props, SoftHills(), Variant, SessionEnterFullscreen() (+4 more)

### Community 55 - "Product"
Cohesion: 0.17
Nodes (11): Accessibility & Inclusion, Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Positioning, Product (+3 more)

### Community 56 - "access.ts"
Cohesion: 0.12
Nodes (26): Task 8: Private media upload + gated access, @prisma/client, assertCanAccessMedia(), canAccessStudent(), canLeadSession(), canPublishStory(), canUserTransitionStoryStatus(), loadMediaForSignedUrl() (+18 more)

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
Cohesion: 0.20
Nodes (9): PreferenceSnapshot, SKINS, ThemeSwitcherProps, TEXT_SIZE_LABELS, textSizeSchema, UI_SKIN_LABELS, uiSkinSchema, UpdatePreferenceInput (+1 more)

### Community 63 - "update-session-student.test.ts"
Cohesion: 0.25
Nodes (7): assertCanLeadSession, learningSessionFindUnique, learningSessionUpdate, requireSession, revalidatePath, studentFindFirst, writeAudit

### Community 64 - "dashboard-shell.ts"
Cohesion: 0.57
Nodes (6): DashboardAside(), DashboardHeader(), DashboardLayout(), DashboardSidebarFallback(), DashboardTopBarFallback(), getDashboardShellData

### Community 65 - "select.tsx"
Cohesion: 0.24
Nodes (3): SelectContent(), SelectScrollDownButton(), SelectScrollUpButton()

### Community 67 - "Dual UI Skin (CERMIN / XP) Implementation Plan"
Cohesion: 0.18
Nodes (8): Dual UI Skin (CERMIN / XP) Implementation Plan, Self-review, Task 1: Create feature branch, Task 2: Prisma `UiSkin` + migration, Task 4: Root layout `data-theme`, Task 5: XP CSS skin (tokens + chrome), Task 7: Hex-fallback audit (critical paths), Task 8: Verification

### Community 68 - "session-list.tsx"
Cohesion: 0.27
Nodes (10): ResetAllSessionsButton(), onClick(), ResetSessionButton(), onClick(), phaseLabel(), Props, SessionList(), ListedSession (+2 more)

### Community 69 - "session-phase-authz.test.ts"
Cohesion: 0.10
Nodes (19): assertCanLeadSession, assessmentQuestionAggregate, assessmentQuestionCreate, deleteMany, learningSessionCreate, learningSessionFindFirst, learningSessionFindMany, learningSessionFindUnique (+11 more)

### Community 70 - "status-timeline.tsx"
Cohesion: 0.14
Nodes (16): StudentOption, cx(), FORWARD_ACTION, ICONS, PIPELINE, pipelineIndex(), STATUS_DESC, STATUS_LABEL (+8 more)

### Community 71 - "dashboard-breadcrumbs.tsx"
Cohesion: 0.33
Nodes (6): DashboardBreadcrumbs(), DashboardBreadcrumbsProps, BreadcrumbCrumb, buildDashboardBreadcrumbs(), labelForSegment(), SEGMENT_LABEL

### Community 73 - "list-query.ts"
Cohesion: 0.23
Nodes (15): DEFAULT_PAGE_SIZE, first(), ListResult, MAX_PAGE_SIZE, PaginationMeta, paginationMeta(), ParsedListQuery, parseListQuery() (+7 more)

### Community 74 - "Setup Supabase — CERMIN"
Cohesion: 0.25
Nodes (8): 1. Buat proyek, 2. Connection string untuk Prisma, 3. Storage bucket private, 4. API keys, 5. Migrasi & seed (setelah `.env.local` siap), 6. Checklist keamanan, Checklist singkat, Setup Supabase — CERMIN

### Community 75 - "allowBuilds"
Cohesion: 0.22
Nodes (8): allowBuilds, esbuild, prisma, @prisma/engines, sharp, unrs-resolver, workerd, minimumReleaseAgeExclude

### Community 76 - "student-report-panel.tsx"
Cohesion: 0.42
Nodes (13): AnswerCards(), DeltaChip(), deltaLabel(), pct(), PHASE_LABEL, PhaseScoreCard(), ScoreRing(), scoreText() (+5 more)

### Community 77 - "actions/audit.ts"
Cohesion: 0.18
Nodes (16): AuditPage(), toInput(), AuditLogList(), formatMetadata(), Props, ListQueryInput, firstParam(), listAuditLogsForAdmin() (+8 more)

### Community 78 - "[0.2.0] — 2026-10-15"
Cohesion: 0.29
Nodes (6): [0.1.0] — 2026-10-15, [0.2.0] — 2026-10-15, Catatan instalasi, Changelog, Ditambahkan, Ditambahkan

### Community 79 - "Docker — CERMIN (dev + hot reload)"
Cohesion: 0.29
Nodes (7): 1. Apa yang dijalankan Docker, 2. Prasyarat, 3. Perintah, 4. Hot reload, 5. Tanpa Docker (opsional), 6. Produksi, Docker — CERMIN (dev + hot reload)

### Community 80 - "avatar-storage.ts"
Cohesion: 0.14
Nodes (19): GET(), AVATAR_BUCKET, AVATAR_MAX_BYTES, AVATAR_SIGNED_TTL_SECONDS, createAvatarSignedUrl(), IMAGE_MIMES, MIME_EXT, uploadAvatarObject() (+11 more)

### Community 81 - "guides.ts"
Cohesion: 0.12
Nodes (23): Task 5: Guide actions + signed URL API, Task 9: Guide panel UI (list + preview + upload), 7. Server actions (ringkas), listFaqsForViewer(), ActionErr, ActionOk, ActionResult, deleteGuide() (+15 more)

### Community 82 - "invites.ts"
Cohesion: 0.25
Nodes (10): ActionErr, ActionOk, ActionResult, ListedUser, AcceptInviteInput, acceptInviteSchema, CreateInviteInput, createInviteSchema (+2 more)

### Community 83 - "CERMIN — CERita MIRip Aku"
Cohesion: 0.33
Nodes (6): CERMIN — CERita MIRip Aku, Docs, Jalankan lokal (Docker + hot reload), Stack, Tanpa Docker, Tes

### Community 84 - "queries/session-cohort.ts"
Cohesion: 0.19
Nodes (13): buildSessionCohortSummary(), COHORT_WINDOW_MS, CohortAnswer, CohortSession, score(), ScoreCount, SessionCohortSummary, activeStudentIdsForLeader() (+5 more)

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
Cohesion: 0.08
Nodes (37): BelajarLoading(), BelajarSessionContent(), BelajarSessionPage(), AUTHORING_TAB_IDS, AuthoringStepId, parseAuthoringTab(), allowedTargets(), canEditContent() (+29 more)

### Community 98 - "branding-public.ts"
Cohesion: 0.16
Nodes (13): BrandMarkProps, LandingFooter(), LandingFooterProps, LandingInstitutionBar(), Props, brandingLogoSrc(), BrandingPublic, BrandingSocial (+5 more)

### Community 99 - "assessments.ts"
Cohesion: 0.23
Nodes (8): onSubmit(), ActionErr, ActionOk, ActionResult, assertCanEditEvaluation(), createAssessmentQuestion(), deactivateAssessmentQuestion(), updateAssessmentQuestion()

### Community 102 - "db.ts"
Cohesion: 0.12
Nodes (17): GET(), CeritaPratinjauPage(), instant, createPool(), createPrismaClient(), dbRetry, discardPoolAndClient(), getPrismaClient() (+9 more)

### Community 103 - "assessments.ts"
Cohesion: 0.11
Nodes (16): ASSESSMENT_MAX_PROMPT_IMAGES, assessmentBankSchema, assessmentChoiceInputSchema, assessmentChoicesSchema, assessmentPhaseSchema, assessmentQuestionBodySchema, assessmentQuestionIdSchema, CreateAssessmentQuestionInput (+8 more)

### Community 104 - "ERD — CERMIN"
Cohesion: 0.29
Nodes (7): 1. Diagram (logical), 2. Cardinality summary, 4. Indexes (minimum), 5. Media storage mapping, 6. Seed data, 7. Out of schema (intentionally), ERD — CERMIN

### Community 105 - "vitest"
Cohesion: 0.17
Nodes (11): assertCanLeadSession, learningSessionCreate, parentLinkCreate, requireRole, requireSession, revalidatePath, storyFindUnique, studentCreate (+3 more)

### Community 106 - "CERMIN — Redesign Mulai Sesi: Kategori → Cerita → Player"
Cohesion: 0.13
Nodes (14): 1. Ringkasan masalah, 2. Keputusan yang disepakati, 3.1 Dashboard `/dashboard/sesi`, 3.2 Player `/belajar/[sessionId]`, 3.3 Data (reuse, extend select), 3. Arsitektur, 4. Komponen (usulan file), 5. UI / a11y (+6 more)

### Community 107 - "landing-page.tsx"
Cohesion: 0.15
Nodes (17): Home(), HomeGate(), metadata, LandingFaq(), LandingHeader(), CAROUSEL_SLIDES, LandingPage(), ROLES (+9 more)

### Community 108 - "session-reader.tsx"
Cohesion: 0.17
Nodes (20): FlipDir, prefersReducedMotion(), resolvePortrait(), SessionReader(), finishDomainAfterEval(), onBackToHub(), onEndSession(), onFinishStory() (+12 more)

### Community 109 - "CreateStudentForm"
Cohesion: 0.27
Nodes (11): TambahMuridContent(), TambahMuridPage(), CreateStudentForm(), onSubmit(), resetForm(), onSubmit(), dateOfBirthFromAgeYears(), createStudent() (+3 more)

### Community 110 - "domain-grid.tsx"
Cohesion: 0.10
Nodes (18): DomainGrid(), openDomain(), domainSubtitle(), applyDomainLocks(), enterDomain(), listPublishedStoryCards(), learningSessionFindUnique, learningSessionUpdate (+10 more)

### Community 111 - "next"
Cohesion: 0.16
Nodes (28): next, react, CreateStoryForm(), ROADMAP, ACTION_LABEL, Props, StoryMetaForm(), AssignTherapistForm() (+20 more)

### Community 112 - "ulasan/[sessionId]/page.tsx"
Cohesion: 0.36
Nodes (11): AnswerList(), BlockRow(), compareLine(), formatDuration(), gapAfter(), headingFor(), percent(), ScoreReadout() (+3 more)

### Community 113 - "avatars.ts"
Cohesion: 0.18
Nodes (9): studentFamilyPhotoKey(), StudentPhotoSlot, userAvatarKey(), ActionErr, ActionOk, ActionResult, parsePhotoSlot(), SLOT_LABEL (+1 more)

### Community 114 - "auth.ts"
Cohesion: 0.29
Nodes (7): better-auth, GET, POST, getAppUrl(), normalizeAppUrl(), auth, authClient

### Community 115 - "session-start-entry.tsx"
Cohesion: 0.24
Nodes (11): SessionStartEntry(), onPickStudent(), statusLabel(), statusPillClass(), studentAvatarClass(), studentCardClass(), SessionReviewLink(), startOrResumeStudentSession() (+3 more)

### Community 116 - "lucide-react"
Cohesion: 0.10
Nodes (16): cn@^0.4.0, cn, lucide-react, PreferenceFormProps, PREVIEW_CLASS, SIZES, SKINS, SettingsSection() (+8 more)

### Community 117 - "query-performance-enhancement.test.ts"
Cohesion: 0.11
Nodes (17): assertCanAccessStudent, assertCanReadSession, learningSessionCount, learningSessionFindMany, learningSessionFindUnique, listActiveStudentsForSessionMock, loadMediaForSignedUrl, mediaAssetFindMany (+9 more)

### Community 118 - "evaluation.ts"
Cohesion: 0.22
Nodes (9): DeletePageMcqInput, deletePageMcqSchema, MCQ_KEY_POOL, mcqKeySchema, pageMcqChoiceInputSchema, UpsertPageMcqInput, upsertPageMcqSchema, UpsertSessionMcqResponseInput (+1 more)

### Community 119 - "zod"
Cohesion: 0.20
Nodes (7): zod@^4.6.7, zod, InstitutionProfileInput, institutionProfileSchema, optionalHttpUrl, optionalWhatsapp, loginSchema

### Community 120 - "dashboard/page.tsx"
Cohesion: 0.24
Nodes (10): DashboardPage(), studentStatLabel(), ActionCard(), ActionCardProps, DashboardHero(), NextStepTip(), NextStepTipProps, SummaryStat() (+2 more)

### Community 121 - "dashboard.ts"
Cohesion: 0.33
Nodes (8): SessionUser, buildSessionWhere(), buildStudentWhere(), DashboardSummary, getDashboardSummary(), RecentSessionSummary, resolveAllowedStudentIds(), tipForRole()

### Community 122 - "toActionError"
Cohesion: 0.15
Nodes (34): Task 6: Students + assignments + parent links, onSubmit(), onSubmit(), onRestore(), onSubmit(), onSubmit(), toActionError(), writeAudit() (+26 more)

### Community 123 - "actions/password.ts"
Cohesion: 0.31
Nodes (6): ActionErr, ActionOk, ActionResult, invitePasswordSchema, ChangePasswordInput, changePasswordSchema

### Community 124 - "archive-story-authz.test.ts"
Cohesion: 0.25
Nodes (7): progressDeleteMany, requireRole, revalidatePath, sessionUpdateMany, storyDelete, storyFindUnique, writeAudit

### Community 125 - "install-hint.tsx"
Cohesion: 0.43
Nodes (5): BeforeInstallPromptEvent, getIosSnapshot(), getStandaloneSnapshot(), InstallHint(), subscribeDisplayMode()

### Community 126 - "assertCanAccessStudent"
Cohesion: 0.32
Nodes (6): Desain — Foto profil keluarga murid, Di luar lingkup, Keputusan, GET(), parseSlot(), assertCanAccessStudent()

### Community 127 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.4.0, eslint, eslint-config-next

### Community 129 - "session-fullscreen.ts"
Cohesion: 0.50
Nodes (3): DocWithFs, ElWithFs, isSessionFullscreen()

## Knowledge Gaps
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `delete-story-dialog.tsx`, `preferences.ts`, `next.config.ts`, `faqs.ts`, `mulai/page.tsx`, `user-account-menu.tsx`, `SessionHubShell`, `auth-login.ts`, `assessment-admin-client.tsx`, `students.ts`, `evaluations.ts`, `murid/[id]/page.tsx`, `sessions.ts`, `page-media.tsx`, `student-detail-tabs.tsx`, `dashboard-top-bar.tsx`, `dependencies`, `assignment-actions.tsx`, `story.ts`, `requireSession`, `session-start-flow.tsx`, `murid/page.tsx`, `signed-url-cache.ts`, `pengaturan/page.tsx`, `access.ts`, `dashboard-shell.ts`, `session-list.tsx`, `status-timeline.tsx`, `dashboard-breadcrumbs.tsx`, `student-report-panel.tsx`, `actions/audit.ts`, `avatar-storage.ts`, `guides.ts`, `cerita/[id]/page.tsx`, `branding-public.ts`, `assessments.ts`, `db.ts`, `landing-page.tsx`, `session-reader.tsx`, `CreateStudentForm`, `ulasan/[sessionId]/page.tsx`, `avatars.ts`, `session-start-entry.tsx`, `lucide-react`, `query-performance-enhancement.test.ts`, `dashboard/page.tsx`, `toActionError`, `actions/password.ts`, `assertCanAccessStudent`?**
  _High betweenness centrality (0.116) - this node is a cross-community bridge._
- **Should `delete-story-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10304789550072568 - nodes in this community are weakly interconnected._
- **Why does `react` connect `next` to `delete-story-dialog.tsx`, `sesi/page.tsx`, `dashboard/template.tsx`, `login/template.tsx`, `user-account-menu.tsx`, `queries/session-review.ts`, `SessionHubShell`, `assessment-admin-client.tsx`, `students.ts`, `evaluations.ts`, `murid/[id]/page.tsx`, `sessions.ts`, `page-media.tsx`, `student-detail-tabs.tsx`, `dashboard-top-bar.tsx`, `dependencies`, `assignment-actions.tsx`, `pages-editor.tsx`, `card.tsx`, `session-start-flow.tsx`, `assessment-phase.tsx`, `pengaturan/page.tsx`, `updateMyPreference`, `CalmSenseBackdrop`, `access.ts`, `theme-switcher.tsx`, `dashboard-shell.ts`, `select.tsx`, `session-list.tsx`, `status-timeline.tsx`, `table.tsx`, `queries/session-cohort.ts`, `cerita/[id]/page.tsx`, `branding-public.ts`, `db.ts`, `landing-page.tsx`, `session-reader.tsx`, `session-start-entry.tsx`, `lucide-react`, `install-hint.tsx`?**
  _High betweenness centrality (0.112) - this node is a cross-community bridge._
- **Should `faqs.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11688311688311688 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `vitest` to `delete-story-dialog.tsx`, `format-date.ts`, `session-fullscreen.ts`, `queries/session-review.ts`, `user-account-menu.tsx`, `invite-disable-authz.test.ts`, `SessionHubShell`, `auth-login.ts`, `package.json`, `students.ts`, `sessions.ts`, `query-performance-optimizations.test.ts`, `media-student-authz.test.ts`, `dependencies`, `AuthzError`, `story.ts`, `help-access.test.ts`, `actions/media.ts`, `pengaturan/page.tsx`, `access.ts`, `dotenv`, `theme-switcher.tsx`, `update-session-student.test.ts`, `session-phase-authz.test.ts`, `dashboard-breadcrumbs.tsx`, `list-query.ts`, `guides.ts`, `invites.ts`, `queries/session-cohort.ts`, `lib/audit.ts`, `cerita/[id]/page.tsx`, `db.ts`, `assessments.ts`, `vitest`, `session-reader.tsx`, `domain-grid.tsx`, `avatars.ts`, `session-start-entry.tsx`, `query-performance-enhancement.test.ts`, `evaluation.ts`, `zod`, `actions/password.ts`, `archive-story-authz.test.ts`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `user-account-menu.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05045045045045045 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08 - nodes in this community are weakly interconnected._