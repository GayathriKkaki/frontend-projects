"use client";

import { useMutation, useQuery } from "@apollo/client/react";
import Link from "next/link";
import { errorMessage } from "../client/client";
import { CART_BOOKS, ME, PLACE_ORDER } from "../client/queries";
import { formatPrice } from "../format";
import { useAppDispatch, useAppSelector } from "../store";
import { cartEmptied, MAX_QUANTITY, quantityChanged, selectCart, selectIds } from "../store/cartSlice";
import SignIn from "./SignIn";

export default function CartView({ demo }: { demo: { email: string; password: string } }) {
  const dispatch = useAppDispatch();
  const cart = useAppSelector(selectCart);
  const ids = useAppSelector(selectIds);
  const { data, previousData, error, refetch } = useQuery(CART_BOOKS, { variables: { ids }, skip: ids.length === 0, ssr: false });
  const { data: visitor } = useQuery(ME, { ssr: false });
  const [placeOrder, order] = useMutation(PLACE_ORDER);

  // Keeps the rows on screen while a removed book's list is fetched again.
  const lines = (data ?? previousData)?.booksById.filter(({ id }) => cart[id]).map((book) => ({ ...book, quantity: cart[book.id] }));
  const total = lines?.reduce((sum, { price, quantity }) => sum + price * quantity, 0) ?? 0;

  function checkOut() {
    if (!lines) return;
    placeOrder({ variables: { items: lines.map(({ id, quantity }) => ({ bookId: id, quantity })) } }).then(
      () => dispatch(cartEmptied()),
      () => {}, // Shown through order.error.
    );
  }

  if (ids.length === 0) {
    const placed = order.data?.placeOrder;
    return (
      <section aria-labelledby="cart-heading">
        <h2 id="cart-heading">{placed ? "Order placed" : "Your cart is empty"}</h2>
        {placed && (
          <p role="status">
            Order {placed.id}: {placed.itemCount} {placed.itemCount === 1 ? "book" : "books"} for {formatPrice(placed.total)}. This
            is a demo, so nothing will be charged or sent.
          </p>
        )}
        <p>
          <Link href="/shop">Browse books</Link>
        </p>
      </section>
    );
  }

  return (
    <div className="cart-grid">
      <section aria-labelledby="cart-heading">
        <h2 id="cart-heading">Your cart</h2>
        {error ? (
          <div className="card message" role="alert">
            <p>{errorMessage(error)}</p>
            <button type="button" className="button" onClick={() => void refetch().catch(() => {})}>
              Try again
            </button>
          </div>
        ) : !lines ? (
          <p role="status">Loading your cart…</p>
        ) : (
          <ul className="task-list">
            {lines.map(({ id, title, price, quantity }) => (
              <li key={id} className="card task">
                <div>
                  <h3>
                    <Link href={`/shop/${id}`}>{title}</Link>
                  </h3>
                  <p className="note">{formatPrice(price)} each</p>
                </div>
                <div className="actions">
                  <select
                    aria-label={`Copies of ${title}`}
                    value={quantity}
                    onChange={(event) => dispatch(quantityChanged({ id, quantity: Number(event.target.value) }))}
                  >
                    {Array.from({ length: MAX_QUANTITY }, (_, i) => (
                      <option key={i}>{i + 1}</option>
                    ))}
                  </select>
                  <strong>{formatPrice(price * quantity)}</strong>
                  <button
                    type="button"
                    className="link-button"
                    aria-label={`Remove ${title}`}
                    onClick={() => dispatch(quantityChanged({ id, quantity: 0 }))}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="checkout-heading">
        <h2 id="checkout-heading">Checkout</h2>
        <SignIn demo={demo} />
        <div className="card practice-card">
          <p>
            Total: <strong>{lines ? formatPrice(total) : "…"}</strong>
          </p>
          <div className="actions">
            <button
              type="button"
              className="button button-primary"
              disabled={!visitor?.me || !lines?.length || order.loading}
              onClick={checkOut}
            >
              {order.loading ? "Placing order…" : "Place order"}
            </button>
          </div>
          {!visitor?.me && <p className="note">Sign in first to place the order.</p>}
          {order.error && (
            <p className="error" role="alert">
              {errorMessage(order.error)}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
