import { safeNext } from "../session";

it.each([
  ["/tasks?status=done", "/tasks?status=done"],
  ["https://evil.example/", "/"],
  ["//evil.example", "/"],
  ["/\\evil.example", "/"],
  ["/.//evil.example", "/"],
  ["javascript:alert(1)", "/"],
  [undefined, "/"],
])("after login, %s leads to %s", (next, path) => expect(safeNext(next)).toBe(path));
