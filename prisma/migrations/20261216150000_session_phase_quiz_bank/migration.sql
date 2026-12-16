-- SessionPhase.QUIZ (setelah Domain, sebelum Posttest)
ALTER TYPE "SessionPhase" ADD VALUE IF NOT EXISTS 'QUIZ';

-- AssessmentKind.QUIZ (fase jawaban Tes)
ALTER TYPE "AssessmentKind" ADD VALUE IF NOT EXISTS 'QUIZ';

-- Bank soal: STANDARD (Pretest+Posttest) vs QUIZ (Tes setelah Domain)
DO $$ BEGIN
  CREATE TYPE "AssessmentBank" AS ENUM ('STANDARD', 'QUIZ');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "assessment_questions"
  ADD COLUMN IF NOT EXISTS "bank" "AssessmentBank" NOT NULL DEFAULT 'STANDARD';

DROP INDEX IF EXISTS "assessment_questions_isActive_sortOrder_idx";

CREATE INDEX IF NOT EXISTS "assessment_questions_bank_isActive_sortOrder_idx"
  ON "assessment_questions" ("bank", "isActive", "sortOrder");
