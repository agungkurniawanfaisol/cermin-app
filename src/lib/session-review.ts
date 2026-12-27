export type ReviewPhase = "PRETEST" | "POSTTEST" | "QUIZ";

export type ReviewAnswer = {
  phase: ReviewPhase;
  storyId: string | null;
  storyTitle: string | null;
  prompt: string;
  selectedLabel: string;
  isCorrect: boolean;
  answeredAt: Date;
};

export type ReviewStory = {
  storyId: string;
  title: string;
  completedAt: Date | null;
};

export type ReviewNote = {
  id: string;
  note: string;
  recordedAt: Date;
  recordedByName: string;
};

export type ReviewBlockKind = "pretest" | "story" | "posttest" | "notes";

export type ReviewBlock = {
  id: string;
  kind: ReviewBlockKind;
  title: string;
  startedAt: Date | null;
  endedAt: Date | null;
  durationMs: number | null;
  correct: number;
  total: number;
  answers: ReviewAnswer[];
  notes: ReviewNote[];
};

export type ReviewGap = {
  afterBlockId: string;
  durationMs: number;
};

export type SessionReviewTimeline = {
  blocks: ReviewBlock[];
  gaps: ReviewGap[];
  /** endedAt − startedAt, atau sekarang − startedAt bila sesi masih terbuka. */
  durationMs: number;
  open: boolean;
};

function span(dates: Date[]): {
  startedAt: Date | null;
  endedAt: Date | null;
  durationMs: number | null;
} {
  const times = dates
    .map((date) => date.getTime())
    .filter((time) => Number.isFinite(time));
  if (times.length === 0) {
    return { startedAt: null, endedAt: null, durationMs: null };
  }
  const started = Math.min(...times);
  const ended = Math.max(...times);
  return {
    startedAt: new Date(started),
    endedAt: new Date(ended),
    durationMs: ended - started,
  };
}

function answerBlock(
  id: string,
  kind: ReviewBlockKind,
  title: string,
  answers: ReviewAnswer[],
): ReviewBlock {
  const range = span(answers.map((answer) => answer.answeredAt));
  return {
    id,
    kind,
    title,
    ...range,
    correct: answers.filter((answer) => answer.isCorrect).length,
    total: answers.length,
    answers,
    notes: [],
  };
}

/** Urutan tetap: Pretest, cerita (menurut waktu), Posttest, Catatan. Jeda = selesai blok sampai mulai blok berikutnya. */
export function buildSessionReviewTimeline(input: {
  startedAt: Date;
  endedAt: Date | null;
  now: Date;
  answers: ReviewAnswer[];
  stories: ReviewStory[];
  notes: ReviewNote[];
}): SessionReviewTimeline {
  const pretest = input.answers.filter((answer) => answer.phase === "PRETEST");
  const posttest = input.answers.filter((answer) => answer.phase === "POSTTEST");
  const quiz = input.answers.filter((answer) => answer.phase === "QUIZ");

  const storyIds = new Set<string>();
  for (const story of input.stories) storyIds.add(story.storyId);
  for (const answer of quiz) {
    if (answer.storyId) storyIds.add(answer.storyId);
  }

  const stories = Array.from(storyIds).map((storyId) => {
    const story = input.stories.find((item) => item.storyId === storyId);
    const answers = quiz.filter((answer) => answer.storyId === storyId);
    const title =
      story?.title ??
      answers.find((answer) => answer.storyTitle)?.storyTitle ??
      "Cerita";
    const times = [
      ...answers.map((answer) => answer.answeredAt),
      ...(story?.completedAt ? [story.completedAt] : []),
    ];
    const range = span(times);
    return {
      id: `story-${storyId}`,
      kind: "story" as const,
      title,
      ...range,
      correct: answers.filter((answer) => answer.isCorrect).length,
      total: answers.length,
      answers,
      notes: [] as ReviewNote[],
      sortAt: range.startedAt?.getTime() ?? Number.POSITIVE_INFINITY,
    };
  });
  stories.sort((a, b) => a.sortAt - b.sortAt || a.title.localeCompare(b.title, "id"));

  const orphanQuiz = quiz.filter((answer) => !answer.storyId);
  const notesRange = span(input.notes.map((note) => note.recordedAt));

  const blocks: ReviewBlock[] = [
    answerBlock("pretest", "pretest", "Pretest", pretest),
    ...stories.map(({ sortAt: _sortAt, ...block }) => block),
    ...(orphanQuiz.length > 0
      ? [answerBlock("quiz-orphan", "story", "Evaluasi tanpa cerita", orphanQuiz)]
      : []),
    answerBlock("posttest", "posttest", "Posttest", posttest),
    {
      id: "notes",
      kind: "notes",
      title: "Catatan",
      ...notesRange,
      correct: 0,
      total: 0,
      answers: [],
      notes: [...input.notes].sort(
        (a, b) => a.recordedAt.getTime() - b.recordedAt.getTime(),
      ),
    },
  ];

  const timed = blocks.filter(
    (block): block is ReviewBlock & { startedAt: Date; endedAt: Date } =>
      block.startedAt != null && block.endedAt != null,
  );
  const gaps: ReviewGap[] = [];
  for (let i = 0; i < timed.length - 1; i++) {
    const current = timed[i]!;
    const next = timed[i + 1]!;
    const durationMs = next.startedAt.getTime() - current.endedAt.getTime();
    if (durationMs > 0) {
      gaps.push({ afterBlockId: current.id, durationMs });
    }
  }

  const end = input.endedAt ?? input.now;
  const durationMs = Math.max(0, end.getTime() - input.startedAt.getTime());

  return {
    blocks,
    gaps,
    durationMs,
    open: input.endedAt == null,
  };
}
