import { findUser } from "../server/users";

describe("findUser", () => {
  it("finds a sample user by email", () => expect(findUser(" ASHA@example.com ")).toMatchObject({ name: "Asha Demo", role: "Admin" }));
  it("welcomes anyone else as a guest", () => expect(findUser("whoever")).toEqual({ name: "whoever", email: "", role: "Guest" }));
  it("needs a name", () => expect(findUser("  ")).toBeNull());
});
