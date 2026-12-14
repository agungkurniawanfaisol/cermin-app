-- Student.initials: public code (not real name) for list/session UI.
ALTER TABLE "students" ADD COLUMN IF NOT EXISTS "initials" VARCHAR(12);

-- Backfill unique initials from displayName (letters/digits, uppercased).
DO $$
DECLARE
  r RECORD;
  base TEXT;
  candidate TEXT;
  n INT;
BEGIN
  FOR r IN
    SELECT id, "displayName"
    FROM "students"
    WHERE "initials" IS NULL OR btrim("initials") = ''
    ORDER BY "createdAt" ASC
  LOOP
    base := upper(regexp_replace(coalesce(r."displayName", ''), '[^A-Za-z0-9]', '', 'g'));
    IF length(base) < 2 THEN
      base := 'M' || substr(replace(r.id::text, '-', ''), 1, 6);
    END IF;
    base := left(base, 12);
    candidate := base;
    n := 1;
    WHILE EXISTS (
      SELECT 1 FROM "students" s
      WHERE s."initials" = candidate AND s.id <> r.id
    ) LOOP
      n := n + 1;
      candidate := left(base, greatest(1, 12 - length('-' || n::text))) || '-' || n::text;
    END LOOP;
    UPDATE "students" SET "initials" = candidate WHERE id = r.id;
  END LOOP;
END $$;

ALTER TABLE "students" ALTER COLUMN "initials" SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS "students_initials_key" ON "students"("initials");
CREATE INDEX IF NOT EXISTS "students_status_initials_idx" ON "students"("status", "initials");
