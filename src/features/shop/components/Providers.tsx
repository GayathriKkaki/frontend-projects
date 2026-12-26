"use client";

import { ApolloProvider } from "@apollo/client/react";
import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { makeClient } from "../client/client";
import { makeStore } from "../store";
import { cartLoaded, parseCart } from "../store/cartSlice";

const KEY = "shop-cart";

export default function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(makeClient);
  const [store] = useState(makeStore);
  // Parts of the page can start up after the saved cart has loaded. Each one first
  // draws this empty cart, so it matches the HTML from the server.
  const [serverState] = useState(() => store.getState());

  // The saved cart exists only in the browser, so it loads after the page appears.
  useEffect(() => {
    let last = store.getState().cart;
    try {
      store.dispatch(cartLoaded(parseCart(localStorage.getItem(KEY))));
      last = store.getState().cart;
    } catch {
      // Storage can be blocked. The cart still works for this visit.
    }
    return store.subscribe(() => {
      const { cart } = store.getState();
      if (cart === last) return;
      last = cart;
      try {
        localStorage.setItem(KEY, JSON.stringify(cart));
      } catch {
        // As above.
      }
    });
  }, [store]);

  return (
    <ApolloProvider client={client}>
      <Provider store={store} serverState={serverState}>{children}</Provider>
    </ApolloProvider>
  );
}
