-- AlterTable
ALTER TABLE "assessment_questions" ADD COLUMN "promptImageKeys" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "assessment_choices" ADD COLUMN "imageKey" TEXT;
