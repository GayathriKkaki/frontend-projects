"use client";

import { useQuery } from "@apollo/client/react";
import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { errorMessage } from "../client/client";
import { BOOKS, type BookSort } from "../client/queries";
import { formatPrice } from "../format";
import AddToCart from "./AddToCart";
import BookCover from "./BookCover";

export default function BookList() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [sort, setSort] = useState<BookSort>("TITLE");
  // Lets typing stay smooth while the results catch up.
  const deferredSearch = useDeferredValue(search.trim());

  const { data, previousData, loading, error, fetchMore, refetch } = useQuery(BOOKS, {
    variables: { search: deferredSearch, category, sort },
    ssr: false,
  });
  // Keeps the last results on screen while new ones load.
  const shown = data ?? previousData;
  const [moreError, setMoreError] = useState<string | null>(null);

  async function showMore() {
    setMoreError(null);
    try {
      await fetchMore({ variables: { offset: shown?.books.items.length } });
    } catch (cause) {
      setMoreError(errorMessage(cause));
    }
  }

  return (
    <section aria-labelledby="books-heading">
      <h2 id="books-heading">Books</h2>
      <div className="filters">
        <label className="field field-search">
          Title or author
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <label className="field">
          Category
          <select value={category ?? ""} onChange={(event) => setCategory(event.target.value || null)}>
            <option value="">All</option>
            {shown?.categories.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Sort by
          <select value={sort} onChange={(event) => setSort(event.target.value as BookSort)}>
            <option value="TITLE">Title</option>
            <option value="PRICE_LOW">Price, low to high</option>
            <option value="PRICE_HIGH">Price, high to low</option>
          </select>
        </label>
      </div>

      {error ? (
        <div className="card message" role="alert">
          <p>{errorMessage(error)}</p>
          <button type="button" className="button" onClick={() => void refetch().catch(() => {})}>
            Try again
          </button>
        </div>
      ) : !shown ? (
        <p role="status">Loading books…</p>
      ) : (
        <>
          <p className="note" role="status">
            {shown.books.total === 0
              ? "No books match. Try another word or category."
              : `Showing ${shown.books.items.length} of ${shown.books.total} books`}
          </p>
          <ul className="book-grid" aria-busy={loading}>
            {shown.books.items.map((book) => (
              <li key={book.id} className="card book">
                <BookCover {...book} />
                <h3>
                  <Link href={`/shop/${book.id}`}>{book.title}</Link>
                </h3>
                <p className="note">{book.author}</p>
                <p>{formatPrice(book.price)}</p>
                <AddToCart id={book.id} title={book.title} />
              </li>
            ))}
          </ul>
          {moreError && (
            <p className="error" role="alert">
              {moreError}
            </p>
          )}
          {shown.books.items.length < shown.books.total && (
            <div className="actions">
              <button type="button" className="button" disabled={loading} onClick={showMore}>
                Show more
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
