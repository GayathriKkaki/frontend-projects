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
  it("gives feedback on the sample and updates it as the words change", async () => {
    renderPage();
    await userEvent.click(screen.getByRole("button", { name: "Try a sample" }));
    expect(screen.getByText("um (1), uh (1), actually (1), you know (1)")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save to progress" })).not.toBeInTheDocument();

    await userEvent.clear(screen.getByRole("textbox"));
    expect(screen.getByText(/Add at least 10 words/)).toBeInTheDocument();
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
