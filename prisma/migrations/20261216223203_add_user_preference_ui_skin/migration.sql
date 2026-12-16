-- CreateEnum
CREATE TYPE "UiSkin" AS ENUM ('CERMIN', 'XP');

-- DropForeignKey
ALTER TABLE "learning_sessions" DROP CONSTRAINT "learning_sessions_storyId_fkey";

-- DropIndex
DROP INDEX "session_assessment_responses_sessionId_idx";

-- AlterTable
ALTER TABLE "user_preferences" ADD COLUMN     "uiSkin" "UiSkin" NOT NULL DEFAULT 'CERMIN';

-- AddForeignKey
ALTER TABLE "learning_sessions" ADD CONSTRAINT "learning_sessions_storyId_fkey" FOREIGN KEY ("storyId") REFERENCES "stories"("id") ON DELETE SET NULL ON UPDATE CASCADE;
