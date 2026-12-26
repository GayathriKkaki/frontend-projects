/** @jest-environment node */
import { execute, type Context } from "../server/schema";

const visitor = (signedIn = false): Context => ({ signedIn, setSignedIn: jest.fn() });
const ORDER = "mutation ($items: [OrderItem!]!) { placeOrder(items: $items) { itemCount total } }";

describe("shop API", () => {
  it("searches, filters, sorts and pages through books", async () => {
    const query = `{
      page: books(category: "Cooking", sort: PRICE_LOW, offset: 1, limit: 2) { total items { title price } }
      search: books(search: " MIRA ") { items { title } }
    }`;
    const { data, errors } = await execute(query, undefined, visitor());
    expect(errors).toBeUndefined();
    expect(data).toMatchObject({
      page: { total: 4, items: [{ title: "One Pot, Seven Days", price: 699 }, { title: "Bread Before Breakfast", price: 749 }] },
      search: { items: [{ title: "The Lighthouse Ledger" }] },
    });
  });

  it("signs in only with the demo account", async () => {
    const context = visitor();
    const signIn = (password: string) =>
      execute("mutation ($p: String!) { signIn(email: \"reader@example.com\", password: $p) { name } }", { p: password }, context);

    expect((await signIn("wrong")).errors?.[0].extensions.code).toBe("BAD_USER_INPUT");
    expect(context.setSignedIn).not.toHaveBeenCalled();
    expect((await signIn("demo-books")).data).toMatchObject({ signIn: { name: "Demo Reader" } });
    expect(context.setSignedIn).toHaveBeenCalledWith(true);
  });

  it("works out the order total from its own prices", async () => {
    const items = [{ bookId: "hill-roads", quantity: 2 }, { bookId: "island-time", quantity: 1 }];
    expect((await execute(ORDER, { items }, visitor(true))).data).toMatchObject({ placeOrder: { itemCount: 3, total: 1477 } });
    expect((await execute(ORDER, { items }, visitor())).errors?.[0].extensions.code).toBe("UNAUTHENTICATED");
  });

  it.each([[[]], [[{ bookId: "hill-roads", quantity: 0 }]], [[{ bookId: "hill-roads", quantity: 11 }]], [[{ bookId: "none", quantity: 1 }]]])(
    "rejects an order for %j",
    async (items) => expect((await execute(ORDER, { items }, visitor(true))).errors?.[0].extensions.code).toBe("BAD_USER_INPUT"),
  );
});
