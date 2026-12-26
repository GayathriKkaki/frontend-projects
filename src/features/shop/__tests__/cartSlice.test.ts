import { makeStore } from "../store";
import { bookAdded, MAX_QUANTITY, parseCart, quantityChanged, selectCount } from "../store/cartSlice";

describe("cart", () => {
  it("adds, changes and removes books within the limit", () => {
    const store = makeStore();
    for (let i = 0; i < MAX_QUANTITY + 2; i++) store.dispatch(bookAdded("a"));
    store.dispatch(bookAdded("b"));
    store.dispatch(quantityChanged({ id: "b", quantity: 3 }));
    expect(store.getState().cart).toEqual({ a: MAX_QUANTITY, b: 3 });
    expect(selectCount(store.getState())).toBe(MAX_QUANTITY + 3);

    store.dispatch(quantityChanged({ id: "a", quantity: 0 }));
    expect(store.getState().cart).toEqual({ b: 3 });
  });

  it.each([
    [null, {}],
    ["not json", {}],
    ["[1]", {}],
    ['{"a":2,"b":0,"c":"3","d":1.5,"e":99}', { a: 2 }],
  ])("reads the saved cart %j", (text, cart) => expect(parseCart(text)).toEqual(cart));
});
