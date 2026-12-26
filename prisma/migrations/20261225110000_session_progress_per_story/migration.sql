-- Progres sesi unik per cerita, bukan per kategori.
DROP INDEX IF EXISTS "session_domain_progress_sessionId_categoryId_key";

CREATE UNIQUE INDEX IF NOT EXISTS "session_domain_progress_sessionId_storyId_key"
  ON "session_domain_progress"("sessionId", "storyId");
