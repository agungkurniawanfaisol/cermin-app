-- One question bank for Pretest + Posttest; answers stored per session phase.

-- 1) Response phase (backfill from question.kind when present)
ALTER TABLE "session_assessment_responses" ADD COLUMN "phase" "AssessmentKind";

UPDATE "session_assessment_responses" AS r
SET "phase" = q."kind"
FROM "assessment_questions" AS q
WHERE r."questionId" = q."id" AND r."phase" IS NULL;

UPDATE "session_assessment_responses" SET "phase" = 'PRETEST' WHERE "phase" IS NULL;

ALTER TABLE "session_assessment_responses" ALTER COLUMN "phase" SET NOT NULL;

DROP INDEX IF EXISTS "session_assessment_responses_sessionId_questionId_key";

CREATE UNIQUE INDEX "session_assessment_responses_sessionId_questionId_phase_key"
  ON "session_assessment_responses" ("sessionId", "questionId", "phase");

CREATE INDEX "session_assessment_responses_sessionId_phase_idx"
  ON "session_assessment_responses" ("sessionId", "phase");

-- 2) Drop kind from questions (single bank)
DROP INDEX IF EXISTS "assessment_questions_kind_isActive_sortOrder_idx";

ALTER TABLE "assessment_questions" DROP COLUMN "kind";

CREATE INDEX "assessment_questions_isActive_sortOrder_idx"
  ON "assessment_questions" ("isActive", "sortOrder");
