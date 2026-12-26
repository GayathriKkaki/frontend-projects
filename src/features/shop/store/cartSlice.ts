import { createSelector, createSlice, type PayloadAction } from "@reduxjs/toolkit";

export const MAX_QUANTITY = 10;
/** The number of copies of each book, by book ID. */
export type Cart = Record<string, number>;

const cartSlice = createSlice({
  name: "cart",
  initialState: {} as Cart,
  reducers: {
    bookAdded(state, { payload: id }: PayloadAction<string>) {
      state[id] = Math.min((state[id] ?? 0) + 1, MAX_QUANTITY);
    },
    quantityChanged(state, { payload: { id, quantity } }: PayloadAction<{ id: string; quantity: number }>) {
      if (quantity < 1) delete state[id];
      else state[id] = Math.min(quantity, MAX_QUANTITY);
    },
    cartLoaded: (_state, { payload }: PayloadAction<Cart>) => payload,
    cartEmptied: () => ({}),
  },
});

export const { bookAdded, quantityChanged, cartLoaded, cartEmptied } = cartSlice.actions;
export default cartSlice.reducer;

type State = { cart: Cart };
export const selectCart = (state: State) => state.cart;
export const selectCount = createSelector([selectCart], (cart) => Object.values(cart).reduce((sum, quantity) => sum + quantity, 0));
/** Sorted, so changing a quantity doesn't fetch the same books again. */
export const selectIds = createSelector([selectCart], (cart) => Object.keys(cart).sort());

/** Reads a saved cart, leaving out anything that isn't a whole number of copies. */
export function parseCart(text: string | null): Cart {
  try {
    const saved: unknown = JSON.parse(text ?? "{}");
    if (typeof saved !== "object" || saved === null || Array.isArray(saved)) return {};
    return Object.fromEntries(
      Object.entries(saved).filter(([, quantity]) => Number.isInteger(quantity) && quantity >= 1 && quantity <= MAX_QUANTITY),
    );
  } catch {
    return {};
  }
}
