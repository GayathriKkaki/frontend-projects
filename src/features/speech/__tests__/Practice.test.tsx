import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Practice from "../components/Practice";
import Progress from "../components/Progress";
import Providers from "../components/Providers";
import type { Attempt } from "../store/attemptsSlice";

const KEY = "speech-attempts";
const attempt: Attempt = { at: 1_760_000_000_000, topicId: "place", seconds: 60, words: 130, wpm: 130, fillerCount: 2 };

const renderPage = () =>
  render(
    <Providers>
      <Practice />
      <Progress />
    </Providers>,
  );

beforeEach(() => localStorage.clear());

describe("Speech practice", () => {
  it("scores the sample, and again once its transcript is corrected", async () => {
    renderPage();
    await userEvent.click(screen.getByRole("button", { name: "Try a sample" }));
    for (const name of ["Verbal score", "Vocal score", "Transcript score"]) expect(screen.getByRole("region", { name })).toBeInTheDocument();
    expect(screen.getAllByText(/^(um|uh|actually|you know)$/i, { selector: "mark" })).toHaveLength(4);
    expect(screen.queryByRole("table")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Correct the transcript" }));
    await userEvent.clear(screen.getByRole("textbox"));
    expect(screen.getByRole("button", { name: "Submit for scoring" })).toBeDisabled();
    await userEvent.type(screen.getByRole("textbox"), "I teach science because children ask the best questions of all.");
    await userEvent.click(screen.getByRole("button", { name: "Submit for scoring" }));
    expect(screen.getByText("Very few fillers.")).toBeInTheDocument();
  });

  it("opens the transcript and scores of a saved talk", async () => {
    const transcript = "I went to the hills because, um, the view there is worth the climb.";
    localStorage.setItem(KEY, JSON.stringify([attempt, { ...attempt, at: attempt.at + 1, transcript, voice: null }]));
    renderPage();
    await userEvent.click(screen.getByRole("button", { name: /^View/ }));
    expect(screen.getByText("um", { selector: "mark" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Vocal score" })).toHaveTextContent("Pace only");
  });

  it("explains when the browser can't record", async () => {
    renderPage();
    await userEvent.click(screen.getByRole("button", { name: "Start recording" }));
    expect(screen.getByRole("alert")).toHaveTextContent("can't record audio");
    expect(screen.getByRole("button", { name: "Start recording" })).toBeEnabled();
  });

  it("loads saved talks, skips damaged ones, and deletes them when confirmed", async () => {
    localStorage.setItem(KEY, JSON.stringify([attempt, { at: "bad" }, null]));
    renderPage();
    expect(within(screen.getByRole("table")).getAllByRole("rowheader")).toHaveLength(1);

    const confirm = jest.spyOn(window, "confirm").mockReturnValue(false);
    await userEvent.click(screen.getByRole("button", { name: "Delete all talks" }));
    expect(screen.getByRole("table")).toBeInTheDocument();

    confirm.mockReturnValue(true);
    await userEvent.click(screen.getByRole("button", { name: "Delete all talks" }));
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(localStorage.getItem(KEY)).toBe("[]");
  });
});
