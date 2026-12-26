import { gql, type TypedDocumentNode } from "@apollo/client";

export type BookSummary = { __typename: "Book"; id: string; title: string; author: string; category: string; price: number };
export type BookSort = "TITLE" | "PRICE_LOW" | "PRICE_HIGH";
export type User = { __typename: "User"; name: string; email: string };

const BOOK_SUMMARY = gql`
  fragment BookSummary on Book {
    id
    title
    author
    category
    price
  }
`;

type BooksData = { categories: string[]; books: { __typename: "BookPage"; total: number; items: BookSummary[] } };
type BooksVariables = { search: string; category: string | null; sort: BookSort; offset?: number };

export const BOOKS: TypedDocumentNode<BooksData, BooksVariables> = gql`
  query Books($search: String, $category: String, $sort: BookSort, $offset: Int) {
    categories
    books(search: $search, category: $category, sort: $sort, offset: $offset) {
      total
      items {
        ...BookSummary
      }
    }
  }
  ${BOOK_SUMMARY}
`;

export const CART_BOOKS: TypedDocumentNode<{ booksById: BookSummary[] }, { ids: string[] }> = gql`
  query CartBooks($ids: [ID!]!) {
    booksById(ids: $ids) {
      ...BookSummary
    }
  }
  ${BOOK_SUMMARY}
`;

export const ME: TypedDocumentNode<{ me: User | null }, Record<string, never>> = gql`
  query Me {
    me {
      name
      email
    }
  }
`;

export const SIGN_IN: TypedDocumentNode<{ signIn: User }, { email: string; password: string }> = gql`
  mutation SignIn($email: String!, $password: String!) {
    signIn(email: $email, password: $password) {
      name
      email
    }
  }
`;

export const SIGN_OUT: TypedDocumentNode<{ signOut: boolean }, Record<string, never>> = gql`
  mutation SignOut {
    signOut
  }
`;

type Order = { __typename: "Order"; id: string; itemCount: number; total: number };
export const PLACE_ORDER: TypedDocumentNode<{ placeOrder: Order }, { items: { bookId: string; quantity: number }[] }> = gql`
  mutation PlaceOrder($items: [OrderItem!]!) {
    placeOrder(items: $items) {
      id
      itemCount
      total
    }
  }
`;
