import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Chat from "../chat/Chat";
import { parseMessages } from "../chat/protocol";
import { DEFAULT_VIEW } from "../lib/weather";
import { sampleWeather } from "./sampleWeather";

const onView = jest.fn();
beforeAll(() => {
  Element.prototype.scrollTo = jest.fn();
});
beforeEach(() => jest.clearAllMocks());

async function openChat(aiEnabled: boolean) {
  render(<Chat data={sampleWeather()} view={DEFAULT_VIEW} onView={onView} aiEnabled={aiEnabled} />);
  await userEvent.click(screen.getByRole("button", { name: "Ask about this data" }));
}

describe("Chat", () => {
  it("answers suggested questions from the data and updates the charts", async () => {
    await openChat(false);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Where did it rain the most?" }));
    expect(screen.getByRole("log")).toHaveTextContent("Mumbai had the most rain, with 1,095 mm in total");
    expect(onView).toHaveBeenCalledWith({ measure: "rain", focus: "Mumbai" });
  });

  it("puts a question back in the box when the assistant fails", async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, json: async () => ({ error: "The assistant is busy." }) });
    await openChat(true);
    await userEvent.type(screen.getByRole("textbox"), "How windy was it?{Enter}");
    expect(await screen.findByRole("alert")).toHaveTextContent("The assistant is busy.");
    expect(screen.getByRole("textbox")).toHaveValue("How windy was it?");
  });
});

describe("parseMessages", () => {
  const user = { role: "user", content: "Hi" };
  const assistant = { role: "assistant", content: "Hello" };

  it("accepts turns that alternate", () => expect(parseMessages([user, assistant, user])).toHaveLength(3));
  it.each([[[]], [[user, assistant]], [[assistant]], [[user, user, user]], [[{ role: "user", content: "x".repeat(501) }]], ["Hi"]])(
    "rejects %j",
    (value) => expect(parseMessages(value)).toBeNull(),
  );
});
