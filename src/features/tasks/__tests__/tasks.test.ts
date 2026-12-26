import { MAX_TITLE, parseTaskForm, sortTasks, type Task } from "../lib/tasks";

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [name, value] of Object.entries({ title: "Write tests", notes: "", due: "", status: "todo", ...values })) data.set(name, value);
  return data;
}

describe("parseTaskForm", () => {
  it("accepts a valid task and trims its text", () => {
    expect(parseTaskForm(form({ title: "  Write tests ", due: "2028-02-29" }))).toEqual({
      values: { title: "Write tests", notes: "", due: "2028-02-29", status: "todo" },
      errors: {},
    });
  });

  it.each([
    ["title", "   "],
    ["title", "x".repeat(MAX_TITLE + 1)],
    ["notes", "x".repeat(301)],
    ["due", "2027-02-29"],
    ["due", "soon"],
    ["status", "toString"],
  ])("rejects %s set to %j", (name, value) => {
    expect(Object.keys(parseTaskForm(form({ [name]: value })).errors)).toEqual([name]);
  });
});

it("sorts by due date, with undated tasks last", () => {
  const task = (title: string, due: string): Task => ({ id: title, title, due, notes: "", status: "todo" });
  const sorted = sortTasks([task("b", ""), task("later", "2027-05-01"), task("a", ""), task("sooner", "2027-01-01")]);
  expect(sorted.map(({ title }) => title)).toEqual(["sooner", "later", "a", "b"]);
});
