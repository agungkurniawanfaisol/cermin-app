-- Evaluasi per cerita: soal bank QUIZ terikat storyId.
ALTER TABLE "assessment_questions"
  ADD COLUMN IF NOT EXISTS "storyId" UUID;

DO $$ BEGIN
  ALTER TABLE "assessment_questions"
    ADD CONSTRAINT "assessment_questions_storyId_fkey"
    FOREIGN KEY ("storyId") REFERENCES "stories"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE INDEX IF NOT EXISTS "assessment_questions_storyId_isActive_sortOrder_idx"
  ON "assessment_questions" ("storyId", "isActive", "sortOrder");
