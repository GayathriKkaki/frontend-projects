import { buildSchema, graphql, GraphQLError } from "graphql";
import { books, CATEGORIES } from "./books";

export const DEMO_ACCOUNT = { email: "reader@example.com", password: "demo-books" };
const DEMO_USER = { name: "Demo Reader", email: DEMO_ACCOUNT.email };
export const MAX_QUANTITY = 10;
const MAX_PAGE = 24;

const schema = buildSchema(`
  type Book {
    id: ID!
    title: String!
    author: String!
    category: String!
    price: Int!
    pages: Int!
    description: String!
  }

  type BookPage {
    total: Int!
    items: [Book!]!
  }

  enum BookSort { TITLE PRICE_LOW PRICE_HIGH }

  type User {
    name: String!
    email: String!
  }

  type Order {
    id: ID!
    itemCount: Int!
    total: Int!
  }

  input OrderItem {
    bookId: ID!
    quantity: Int!
  }

  type Query {
    categories: [String!]!
    books(search: String = "", category: String, sort: BookSort = TITLE, offset: Int = 0, limit: Int = 8): BookPage!
    booksById(ids: [ID!]!): [Book!]!
    book(id: ID!): Book
    me: User
  }

  type Mutation {
    signIn(email: String!, password: String!): User!
    signOut: Boolean!
    placeOrder(items: [OrderItem!]!): Order!
  }
`);

/** What each request needs to know about the visitor. */
export type Context = {
  signedIn: boolean;
  setSignedIn: (signedIn: boolean) => void;
};

type BooksArgs = { search: string; category?: string | null; sort: "TITLE" | "PRICE_LOW" | "PRICE_HIGH"; offset: number; limit: number };

const badInput = (message: string) => new GraphQLError(message, { extensions: { code: "BAD_USER_INPUT" } });

const resolvers = {
  categories: () => CATEGORIES,

  books({ search, category, sort, offset, limit }: BooksArgs) {
    if (offset < 0 || limit < 1 || limit > MAX_PAGE) throw badInput(`Ask for 1 to ${MAX_PAGE} books at a time.`);
    const words = search.trim().toLowerCase();
    const found = books.filter(
      (book) => (!category || book.category === category) && `${book.title} ${book.author}`.toLowerCase().includes(words),
    );
    found.sort((a, b) =>
      sort === "TITLE" ? a.title.localeCompare(b.title) : sort === "PRICE_LOW" ? a.price - b.price : b.price - a.price,
    );
    return { total: found.length, items: found.slice(offset, offset + limit) };
  },

  booksById: ({ ids }: { ids: string[] }) => books.filter(({ id }) => ids.includes(id)),
  book: ({ id }: { id: string }) => books.find((book) => book.id === id) ?? null,
  me: (_args: unknown, { signedIn }: Context) => (signedIn ? DEMO_USER : null),

  signIn({ email, password }: { email: string; password: string }, { setSignedIn }: Context) {
    if (email.trim().toLowerCase() !== DEMO_ACCOUNT.email || password !== DEMO_ACCOUNT.password) {
      throw badInput("That email and password don't match. Use the demo account.");
    }
    setSignedIn(true);
    return DEMO_USER;
  },

  signOut(_args: unknown, { setSignedIn }: Context) {
    setSignedIn(false);
    return true;
  },

  placeOrder({ items }: { items: { bookId: string; quantity: number }[] }, { signedIn }: Context) {
    if (!signedIn) throw new GraphQLError("Sign in to place an order.", { extensions: { code: "UNAUTHENTICATED" } });
    if (items.length === 0) throw badInput("Your cart is empty.");
    if (new Set(items.map(({ bookId }) => bookId)).size !== items.length) throw badInput("List each book once.");
    let total = 0;
    let itemCount = 0;
    for (const { bookId, quantity } of items) {
      const book = books.find(({ id }) => id === bookId);
      if (!book) throw badInput("One of these books is no longer sold.");
      if (quantity < 1 || quantity > MAX_QUANTITY) throw badInput(`Choose 1 to ${MAX_QUANTITY} copies of each book.`);
      // Prices always come from the server, never from the browser.
      total += book.price * quantity;
      itemCount += quantity;
    }
    return { id: crypto.randomUUID().slice(0, 8).toUpperCase(), itemCount, total };
  },
};

export const execute = (source: string, variables: Record<string, unknown> | undefined, context: Context) =>
  graphql({ schema, source, variableValues: variables, rootValue: resolvers, contextValue: context });
