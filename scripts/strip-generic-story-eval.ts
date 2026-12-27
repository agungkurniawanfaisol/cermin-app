/**
 * Hapus soal Evaluasi yang disalin seed ke setiap cerita.
 * Hanya prompt yang persis dua kalimat benih. Soal yang diketik sendiri tetap.
 *
 * docker compose exec web pnpm exec tsx scripts/strip-generic-story-eval.ts
 */
import { config } from "dotenv";
import { resolve } from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

config({ path: resolve(process.cwd(), ".env.local") });
config();

const GENERIC_PROMPTS = [
  "Temanmu sedang menunggu giliran. Apa yang kamu lakukan?",
  "Kamu kalah dalam permainan. Apa yang paling tepat?",
];

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  const rows = await prisma.assessmentQuestion.findMany({
    where: {
      bank: "QUIZ",
      prompt: { in: GENERIC_PROMPTS },
    },
    select: {
      id: true,
      prompt: true,
      story: { select: { title: true } },
    },
  });

  if (rows.length === 0) {
    console.log("Tidak ada soal benih yang perlu dihapus.");
    return;
  }

  const deleted = await prisma.assessmentQuestion.deleteMany({
    where: { id: { in: rows.map((row) => row.id) } },
  });

  for (const row of rows) {
    console.log(`  - ${row.story?.title ?? "(tanpa cerita)"}: ${row.prompt}`);
  }
  console.log(`Dihapus ${deleted.count} soal benih.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
