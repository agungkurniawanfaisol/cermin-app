export const COHORT_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

export type CohortSession = {
  id: string;
  studentId: string;
  initials: string;
  startedAt: Date;
  endedAt: Date | null;
};

export type CohortAnswer = {
  sessionId: string;
  phase: "PRETEST" | "POSTTEST" | "QUIZ";
  storyTitle: string | null;
  isCorrect: boolean;
};

export type ScoreCount = { correct: number; total: number; percent: number };

export type SessionCohortSummary = {
  started: number;
  finished: number;
  open: number;
  pretest: ScoreCount;
  posttest: ScoreCount;
  ranking: Array<ScoreCount & { studentId: string; initials: string }>;
  hardestStories: Array<ScoreCount & { title: string }>;
};

function score(correct: number, total: number): ScoreCount {
  return {
    correct,
    total,
    percent: total > 0 ? Math.round((correct / total) * 100) : 0,
  };
}

export function buildSessionCohortSummary(input: {
  now: Date;
  sessions: CohortSession[];
  answers: CohortAnswer[];
}): SessionCohortSummary {
  const since = input.now.getTime() - COHORT_WINDOW_MS;
  const sessions = input.sessions.filter(
    (session) => session.startedAt.getTime() >= since,
  );
  const openIds = new Set(sessions.map((session) => session.id));
  const answers = input.answers.filter((answer) => openIds.has(answer.sessionId));

  const pretest = answers.filter((answer) => answer.phase === "PRETEST");
  const posttest = answers.filter((answer) => answer.phase === "POSTTEST");

  const latest = new Map<string, CohortSession>();
  for (const session of sessions) {
    if (session.endedAt == null) continue;
    const current = latest.get(session.studentId);
    if (
      !current ||
      session.endedAt.getTime() > (current.endedAt?.getTime() ?? 0)
    ) {
      latest.set(session.studentId, session);
    }
  }

  const ranking = [...latest.values()]
    .map((session) => {
      const rows = answers.filter(
        (answer) =>
          answer.sessionId === session.id && answer.phase === "POSTTEST",
      );
      if (rows.length === 0) return null;
      return {
        studentId: session.studentId,
        initials: session.initials,
        ...score(rows.filter((row) => row.isCorrect).length, rows.length),
      };
    })
    .filter((row) => row != null)
    .sort(
      (a, b) =>
        b.percent - a.percent || a.initials.localeCompare(b.initials, "id"),
    );

  const byStory = new Map<string, { correct: number; total: number }>();
  for (const answer of answers) {
    if (answer.phase !== "QUIZ" || !answer.storyTitle) continue;
    const row = byStory.get(answer.storyTitle) ?? { correct: 0, total: 0 };
    row.total += 1;
    if (answer.isCorrect) row.correct += 1;
    byStory.set(answer.storyTitle, row);
  }
  const hardestStories = [...byStory.entries()]
    .map(([title, row]) => ({ title, ...score(row.correct, row.total) }))
    .sort((a, b) => a.percent - b.percent || a.title.localeCompare(b.title, "id"))
    .slice(0, 5);

  return {
    started: sessions.length,
    finished: sessions.filter((session) => session.endedAt != null).length,
    open: sessions.filter((session) => session.endedAt == null).length,
    pretest: score(
      pretest.filter((row) => row.isCorrect).length,
      pretest.length,
    ),
    posttest: score(
      posttest.filter((row) => row.isCorrect).length,
      posttest.length,
    ),
    ranking,
    hardestStories,
  };
}
