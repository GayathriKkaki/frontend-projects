import { ApolloClient, CombinedGraphQLErrors, HttpLink, InMemoryCache, type Reference } from "@apollo/client";

type CachedPage = { total: number; items: Reference[] };

export function makeClient() {
  return new ApolloClient({
    link: new HttpLink({ uri: "/api/graphql" }),
    cache: new InMemoryCache({
      typePolicies: {
        Query: {
          fields: {
            books: {
              // Each search keeps its own list. "Show more" adds the next page to the end of it.
              keyArgs: ["search", "category", "sort"],
              merge(existing: CachedPage | undefined, incoming: CachedPage, { args }) {
                const items = existing ? existing.items.slice() : [];
                const offset: number = args?.offset ?? 0;
                incoming.items.forEach((item, i) => (items[offset + i] = item));
                return { ...incoming, items };
              },
            },
          },
        },
      },
    }),
  });
}

/** Messages from our own API are written for the visitor. Anything else gets a general one. */
export const errorMessage = (error: unknown) =>
  CombinedGraphQLErrors.is(error) ? error.errors[0].message : "The shop couldn't be reached. Check your connection and try again.";
