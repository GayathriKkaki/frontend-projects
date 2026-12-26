"use client";

import { useAppDispatch, useAppSelector } from "../store";
import { bookAdded, MAX_QUANTITY } from "../store/cartSlice";

export default function AddToCart({ id, title }: { id: string; title: string }) {
  const dispatch = useAppDispatch();
  const quantity = useAppSelector((state) => state.cart[id] ?? 0);

  return (
    <button
      type="button"
      className="button"
      disabled={quantity >= MAX_QUANTITY}
      aria-label={quantity ? `Add another copy of ${title}. ${quantity} in cart` : `Add ${title} to cart`}
      onClick={() => dispatch(bookAdded(id))}
    >
      {quantity ? `Add another (${quantity} in cart)` : "Add to cart"}
    </button>
  );
}
