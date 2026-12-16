-- CreateEnum
CREATE TYPE "SessionPhase" AS ENUM ('PRETEST', 'DOMAIN', 'POSTTEST', 'DONE');

-- CreateEnum
CREATE TYPE "AssessmentKind" AS ENUM ('PRETEST', 'POSTTEST');

-- AlterTable LearningSession: nullable storyId + phase cursor
ALTER TABLE "learning_sessions" ALTER COLUMN "storyId" DROP NOT NULL;

ALTER TABLE "learning_sessions"
  ADD COLUMN "phase" "SessionPhase" NOT NULL DEFAULT 'PRETEST',
  ADD COLUMN "currentPageIndex" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "currentCategoryId" UUID;

-- Backfill: ended sessions → DONE; open sessions with story → DOMAIN
UPDATE "learning_sessions"
SET "phase" = 'DONE'
WHERE "endedAt" IS NOT NULL;

UPDATE "learning_sessions"
SET "phase" = 'DOMAIN'
WHERE "endedAt" IS NULL AND "storyId" IS NOT NULL;

-- FK current category
ALTER TABLE "learning_sessions"
  ADD CONSTRAINT "learning_sessions_currentCategoryId_fkey"
  FOREIGN KEY ("currentCategoryId") REFERENCES "story_categories"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

-- Resume lookup
CREATE INDEX "learning_sessions_studentId_endedAt_idx"
  ON "learning_sessions"("studentId", "endedAt");

CREATE INDEX "learning_sessions_phase_idx"
  ON "learning_sessions"("phase");

-- SessionDomainProgress
CREATE TABLE "session_domain_progress" (
  "id" UUID NOT NULL,
  "sessionId" UUID NOT NULL,
  "categoryId" UUID NOT NULL,
  "storyId" UUID NOT NULL,
  "lastPageIndex" INTEGER NOT NULL DEFAULT 0,
  "completedAt" TIMESTAMP(3),
  CONSTRAINT "session_domain_progress_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "session_domain_progress_sessionId_categoryId_key"
  ON "session_domain_progress"("sessionId", "categoryId");

CREATE INDEX "session_domain_progress_sessionId_idx"
  ON "session_domain_progress"("sessionId");

CREATE INDEX "session_domain_progress_categoryId_idx"
  ON "session_domain_progress"("categoryId");

ALTER TABLE "session_domain_progress"
  ADD CONSTRAINT "session_domain_progress_sessionId_fkey"
  FOREIGN KEY ("sessionId") REFERENCES "learning_sessions"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "session_domain_progress"
  ADD CONSTRAINT "session_domain_progress_categoryId_fkey"
  FOREIGN KEY ("categoryId") REFERENCES "story_categories"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "session_domain_progress"
  ADD CONSTRAINT "session_domain_progress_storyId_fkey"
  FOREIGN KEY ("storyId") REFERENCES "stories"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

-- AssessmentQuestion
CREATE TABLE "assessment_questions" (
  "id" UUID NOT NULL,
  "kind" "AssessmentKind" NOT NULL,
  "prompt" TEXT NOT NULL DEFAULT '',
  "correctKey" TEXT NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "assessment_questions_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "assessment_questions_kind_isActive_sortOrder_idx"
  ON "assessment_questions"("kind", "isActive", "sortOrder");

-- AssessmentChoice
CREATE TABLE "assessment_choices" (
  "id" UUID NOT NULL,
  "questionId" UUID NOT NULL,
  "key" TEXT NOT NULL,
  "labelText" TEXT NOT NULL DEFAULT '',
  CONSTRAINT "assessment_choices_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "assessment_choices_questionId_key_key"
  ON "assessment_choices"("questionId", "key");

ALTER TABLE "assessment_choices"
  ADD CONSTRAINT "assessment_choices_questionId_fkey"
  FOREIGN KEY ("questionId") REFERENCES "assessment_questions"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

-- SessionAssessmentResponse
CREATE TABLE "session_assessment_responses" (
  "id" UUID NOT NULL,
  "sessionId" UUID NOT NULL,
  "questionId" UUID NOT NULL,
  "selectedKey" TEXT NOT NULL,
  "answeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "session_assessment_responses_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "session_assessment_responses_sessionId_questionId_key"
  ON "session_assessment_responses"("sessionId", "questionId");

CREATE INDEX "session_assessment_responses_questionId_idx"
  ON "session_assessment_responses"("questionId");

CREATE INDEX "session_assessment_responses_sessionId_idx"
  ON "session_assessment_responses"("sessionId");

ALTER TABLE "session_assessment_responses"
  ADD CONSTRAINT "session_assessment_responses_sessionId_fkey"
  FOREIGN KEY ("sessionId") REFERENCES "learning_sessions"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "session_assessment_responses"
  ADD CONSTRAINT "session_assessment_responses_questionId_fkey"
  FOREIGN KEY ("questionId") REFERENCES "assessment_questions"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
