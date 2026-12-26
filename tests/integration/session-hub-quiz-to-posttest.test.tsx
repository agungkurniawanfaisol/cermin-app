/**
 * @vitest-environment jsdom
 */
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SessionHubShell } from "@/components/sesi/session-hub-shell";
import type { SessionHubPayload } from "@/server/actions/sessions";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: vi.fn(),
    push: pushMock,
  }),
}));

vi.mock("@/lib/session-fullscreen", () => ({
  exitSessionFullscreen: vi.fn().mockResolvedValue(undefined),
}));

const advanceSessionPhase = vi.fn();
vi.mock("@/server/actions/sessions", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/server/actions/sessions")>();
  return {
    ...actual,
    advanceSessionPhase: (...args: unknown[]) => advanceSessionPhase(...args),
  };
});

const posttestQuestion = {
  id: "q-post-1",
  prompt: "Soal posttest satu",
  promptImageUrls: [] as string[],
  sortOrder: 0,
  choices: [
    { key: "A", labelText: "Ya", imageUrl: null },
    { key: "B", labelText: "Tidak", imageUrl: null },
  ],
  selectedKey: null as string | null,
};

vi.mock("@/server/actions/assessments", () => ({
  listAssessmentQuestionsForSession: vi.fn(
    async (_sessionId: string, phase: string) => {
      if (phase === "POSTTEST") return [posttestQuestion];
      return [];
    },
  ),
  submitAssessmentAnswer: vi.fn(),
}));

vi.mock("@/components/belajar/evaluation-panel", () => ({
  EvaluationPanel: () => <div data-testid="evaluation-panel" />,
}));

vi.mock("@/components/belajar/observation-panel", () => ({
  ObservationPanel: () => <div data-testid="observation-panel" />,
}));

function hubCeritaDone(): SessionHubPayload {
  return {
    id: "session-1",
    phase: "DOMAIN",
    startedAt: new Date("2026-03-17T00:00:00Z"),
    endedAt: null,
    currentPageIndex: 0,
    currentCategoryId: null,
    storyId: null,
    student: { id: "stu-1", initials: "AB", displayName: "Ani" },
    domains: [
      {
        categoryId: "cat-1",
        name: "Domain 1",
        description: null,
        coverMediaId: null,
        hasCover: false,
        storyId: "story-1",
        storyTitle: "Cerita 1",
        lastPageIndex: 1,
        completed: true,
        locked: false,
      },
    ],
    allDomainsComplete: true,
    observations: [],
  };
}

describe("SessionHubShell Cerita → POSTTEST", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("after all cerita shows Posttest, not Catatan", async () => {
    advanceSessionPhase.mockImplementation(async (input: { phase: string }) => ({
      ok: true,
      data: {
        phase: input.phase,
        domains: hubCeritaDone().domains,
        allDomainsComplete: true,
      },
    }));

    render(
      <SessionHubShell
        hub={hubCeritaDone()}
        pretestQuestions={[]}
        posttestQuestions={[]}
      />,
    );

    expect(screen.getByText("Cerita")).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: "Lanjut ke Posttest" }),
    );

    await waitFor(() => {
      expect(screen.getByText("Posttest")).toBeTruthy();
    });

    expect(screen.queryByText("Catatan")).toBeNull();
    expect(screen.queryByText("Catatan terapis")).toBeNull();

    await waitFor(() => {
      expect(screen.getByText("Soal posttest satu")).toBeTruthy();
    });

    expect(advanceSessionPhase).toHaveBeenCalledWith(
      expect.objectContaining({ sessionId: "session-1", phase: "POSTTEST" }),
    );
    expect(advanceSessionPhase).not.toHaveBeenCalledWith(
      expect.objectContaining({ phase: "NOTES" }),
    );
  });
});
