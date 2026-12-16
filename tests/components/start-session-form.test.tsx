/**
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SessionStartEntry } from "@/app/dashboard/sesi/session-start-entry";
import { SessionStartFlow } from "@/app/dashboard/sesi/session-start-flow";
import * as sessionsModule from "@/server/actions/sessions";

const pushMock = vi.fn();
const historyPushState = vi.fn();
const startOrResumeStudentSession = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    replace: vi.fn(),
  }),
  usePathname: () => "/sesi/mulai",
}));

vi.mock("@/server/actions/sessions", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/server/actions/sessions")>();
  return {
    ...actual,
    startOrResumeStudentSession: (...args: unknown[]) =>
      startOrResumeStudentSession(...args),
  };
});

describe("Session start — entry + fullscreen wizard", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  beforeEach(() => {
    vi.stubGlobal("history", {
      ...window.history,
      pushState: historyPushState,
    });
  });

  const students = [
    { id: "student-1", initials: "ALY", displayName: "Alya" },
    { id: "student-2", initials: "BUD", displayName: "Budi" },
  ];

  const stories: sessionsModule.PublishedStoryOption[] = [
    {
      id: "story-1",
      title: "Antre di Kantin",
      description: "",
      categoryId: "cat-1",
      categoryName: "Bergiliran",
      categoryDescription: "Belajar menunggu giliran",
      categoryCoverUrl: null,
      pageCount: 3,
      coverMediaId: null,
    },
    {
      id: "story-2",
      title: "Giliran Bermain",
      description: "Cerita bergiliran.",
      categoryId: "cat-1",
      categoryName: "Bergiliran",
      categoryDescription: "Belajar menunggu giliran",
      categoryCoverUrl: null,
      pageCount: 4,
      coverMediaId: null,
    },
    {
      id: "story-3",
      title: "Mengenal Rasa Marah",
      description: "Emosi",
      categoryId: "cat-2",
      categoryName: "Emosi & Regulasi",
      categoryDescription: null,
      categoryCoverUrl: null,
      pageCount: 5,
      coverMediaId: null,
    },
  ];

  it("entry card initials calls startOrResume then hub", async () => {
    startOrResumeStudentSession.mockResolvedValue({
      ok: true,
      data: { id: "session-hub-1", resumed: false },
    });

    render(
      <SessionStartEntry
        hasStudents
        hasPublishedStories
        students={students}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Mulai sesi untuk BUD/i }));
    await waitFor(() => {
      expect(startOrResumeStudentSession).toHaveBeenCalledWith({
        studentId: "student-2",
      });
      expect(pushMock).toHaveBeenCalledWith("/sesi/jalankan/session-hub-1");
    });
  });

  it("category click jumps to preview with first story and keeps studentId", () => {
    render(
      <SessionStartFlow
        students={students}
        stories={stories}
        initialStudentId="student-2"
        initialStep="category"
        fullscreen
      />,
    );

    expect(screen.getByRole("region", { name: "Pilih kategori cerita" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Bergiliran/i }));
    const nav = String(historyPushState.mock.calls.at(-1)?.[2] ?? "");
    expect(nav).toContain("step=preview");
    expect(nav).toContain("categoryId=cat-1");
    // title asc: "Antre di Kantin" = story-1 first in list order as provided
    expect(nav).toContain("storyId=story-1");
    expect(nav).toContain("studentId=student-2");
    expect(nav).not.toContain("step=story");

    expect(
      screen.getByRole("region", { name: "Konfirmasi cerita" }),
    ).toBeTruthy();
  });

  it("starts session from preview with selected student", async () => {
    const startLearningSessionSpy = vi
      .spyOn(sessionsModule, "startLearningSession")
      .mockResolvedValue({
        ok: true,
        data: { id: "session-123" },
      });

    render(
      <SessionStartFlow
        students={students}
        stories={stories}
        initialStudentId="student-2"
        initialStep="preview"
        initialCategoryId="cat-2"
        initialStoryId="story-3"
        fullscreen
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Mulai Cerita/i }));

    await waitFor(() => {
      expect(startLearningSessionSpy).toHaveBeenCalledWith({
        studentId: "student-2",
        storyId: "story-3",
      });
    });
    expect(pushMock).toHaveBeenCalledWith("/belajar/session-123");
  });

  it("paginates categories in short landscape viewport when categories > 2", () => {
    window.innerWidth = 844;
    window.innerHeight = 390;

    const manyStories: sessionsModule.PublishedStoryOption[] = [
      ...stories,
      {
        id: "story-4",
        title: "Menyapa Teman",
        description: "Sosialisasi",
        categoryId: "cat-3",
        categoryName: "Komunikasi",
        categoryDescription: "Berbicara santun",
        categoryCoverUrl: null,
        pageCount: 3,
        coverMediaId: null,
      },
    ];

    render(
      <SessionStartFlow
        students={students}
        stories={manyStories}
        initialStudentId="student-1"
        initialStep="category"
        fullscreen
      />,
    );

    expect(screen.getByRole("button", { name: /Bergiliran/i })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Emosi & Regulasi/i })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Komunikasi/i })).toBeNull();

    const nextBtn = screen.getByRole("button", { name: /Kategori berikutnya/i });
    expect(nextBtn).toBeTruthy();
    fireEvent.click(nextBtn);

    expect(screen.getByRole("button", { name: /Komunikasi/i })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Bergiliran/i })).toBeNull();
  });

  it("handles cancel button navigation to /dashboard/sesi", () => {
    render(
      <SessionStartFlow
        students={students}
        stories={stories}
        initialStudentId="student-1"
        initialStep="category"
        fullscreen
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(pushMock).toHaveBeenCalledWith("/dashboard/sesi");
  });
});
