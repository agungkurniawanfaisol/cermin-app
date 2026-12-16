/**
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SessionReader } from "@/components/belajar/session-reader";
import type { SessionForReader } from "@/server/actions/sessions";

const refreshMock = vi.fn();
const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: refreshMock,
    push: pushMock,
  }),
}));

vi.mock("@/server/actions/sessions", () => ({
  updateSessionStudent: vi.fn().mockResolvedValue({ ok: true, data: {} }),
  endLearningSession: vi.fn().mockResolvedValue({ ok: true, data: {} }),
  addObservation: vi.fn().mockResolvedValue({ ok: true, data: {} }),
  saveSessionCursor: vi.fn().mockResolvedValue({ ok: true, data: { pageIndex: 0 } }),
  completeDomain: vi.fn().mockResolvedValue({ ok: true, data: { categoryId: "cat-1" } }),
}));

vi.mock("@/server/actions/evaluations", () => ({
  upsertSessionMcqResponse: vi.fn().mockResolvedValue({
    ok: true,
    data: { isCorrect: true, correctKey: "A" },
  }),
  listSessionMcqSummary: vi.fn().mockResolvedValue([]),
}));

describe("Belajar fullscreen book layout", () => {
  const scrollIntoViewMock = vi.fn();
  const scrollToMock = vi.fn();

  beforeEach(() => {
    Element.prototype.scrollIntoView = scrollIntoViewMock;
    Element.prototype.scrollTo = scrollToMock;
    window.scrollTo = scrollToMock;
    // Flip animasi di-skip → ganti halaman sinkron di tes.
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  const mockSession: SessionForReader = {
    id: "session-123",
    startedAt: new Date("2025-01-01T08:00:00Z"),
    endedAt: null,
    phase: "DOMAIN",
    currentPageIndex: 0,
    currentCategoryId: "cat-1",
    student: { id: "student-1", initials: "BS", displayName: "Budi Santoso" },
    studentOptions: [
      { id: "student-1", initials: "BS", displayName: "Budi Santoso" },
      { id: "student-2", initials: "SR", displayName: "Siti Rahma" },
    ],
    story: {
      id: "story-abc",
      title: "Belajar Mengantre",
      categoryName: "Kemandirian",
      categoryId: "cat-1",
    },
    availableStories: [],
    preference: {
      textSize: "MD",
      audioEnabled: true,
      uiSkin: "CERMIN",
    },
    observations: [],
    pages: [
      {
        id: "page-1",
        sortOrder: 0,
        title: "",
        bodyText: "Budi berdiri rapi di belakang teman-temannya.",
        portraitImage: null,
        portraitsByStudentId: {},
        storyImages: [],
        storyAudios: [{ id: "audio-1", altText: "Narasi Halaman 1", sortOrder: 0, url: "/audio1.mp3" }],
        mcq: null,
      },
      {
        id: "page-2",
        sortOrder: 1,
        title: "",
        bodyText: "Budi menunggu dengan sabar sampai gilirannya tiba.",
        portraitImage: null,
        portraitsByStudentId: {},
        storyImages: [],
        storyAudios: [],
        mcq: null,
      },
    ],
  };

  it("renders locked story screen without portrait placeholder", () => {
    const { container } = render(<SessionReader session={mockSession} />);

    const main = container.querySelector("main");
    expect(main).toHaveClass("belajar-viewport-container");

    const storyScreen = screen.getByRole("region", { name: "Layar cerita" });
    expect(storyScreen).toHaveClass("belajar-snap-page");
    expect(storyScreen).toHaveClass("h-dvh");
    expect(storyScreen).toHaveClass("overflow-hidden");

    expect(screen.getByText("Belajar Mengantre")).toBeInTheDocument();
    expect(screen.getByText("Kemandirian")).toBeInTheDocument();
    expect(screen.getByText("1/2")).toBeInTheDocument();
    expect(
      screen.getByText("Budi berdiri rapi di belakang teman-temannya."),
    ).toBeInTheDocument();
    // Kiri foto / placeholder; kanan teks saja
    expect(
      screen.getByText(/Belum ada foto untuk halaman ini/i),
    ).toBeInTheDocument();

    const nav = screen.getByRole("navigation", { name: "Navigasi halaman" });
    expect(nav).toHaveClass("belajar-nav-docked");

    const prevButton = screen.getByRole("button", { name: "Sebelumnya" });
    expect(prevButton).toBeDisabled();

    const nextButton = within(nav).getByRole("button", { name: "Berikutnya" });
    expect(nextButton).toBeEnabled();

    expect(
      screen.getByRole("button", { name: "Putar suara" }),
    ).toBeInTheDocument();
  });

  it("hub mode: back in header, no adult section, locked overflow", () => {
    const { container } = render(
      <SessionReader session={mockSession} hubMode />,
    );

    const main = container.querySelector("main");
    expect(main).toHaveClass("belajar-viewport-container--hub");

    expect(
      screen.getByRole("button", { name: /Kembali ke hub/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("region", { name: "Untuk orang dewasa" }),
    ).not.toBeInTheDocument();
  });

  it("non-hub keeps adult notes section", () => {
    render(<SessionReader session={mockSession} />);

    const adultScreen = screen.getByRole("region", {
      name: "Untuk orang dewasa",
    });
    expect(adultScreen).toHaveClass("belajar-snap-page");
    expect(adultScreen).toHaveClass("min-h-dvh");
    expect(
      screen.getByRole("link", { name: /Kembali ke dasbor/i }),
    ).toBeInTheDocument();
  });

  it("navigates pages with icon buttons and finishes story", () => {
    render(<SessionReader session={mockSession} />);

    const nextButton = screen.getByRole("button", { name: "Berikutnya" });
    fireEvent.click(nextButton);

    expect(
      screen.getByText("Budi menunggu dengan sabar sampai gilirannya tiba."),
    ).toBeInTheDocument();
    expect(screen.getByText("2/2")).toBeInTheDocument();

    expect(
      screen.queryByRole("region", { name: "Layar soal pilihan" }),
    ).not.toBeInTheDocument();

    const finishButton = screen.getByRole("button", {
      name: /Selesaikan Cerita/i,
    });
    expect(finishButton).toBeInTheDocument();

    const prevButton = screen.getByRole("button", { name: "Sebelumnya" });
    expect(prevButton).toBeEnabled();

    fireEvent.click(finishButton);
    expect(
      screen.getByText(/Cerita selesai\. Terima kasih sudah membaca bersama\./i),
    ).toBeInTheDocument();
  });
});
