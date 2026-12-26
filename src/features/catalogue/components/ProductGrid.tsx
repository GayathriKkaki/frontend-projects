import { memo } from "react";
import { useVirtualRows } from "@/components/useVirtualRows";
import { formatCount, formatPrice, PAGE_SIZE, type Product } from "../lib/filters";
import { useGetPageQuery } from "../store";

const CARD_WIDTH = 210;
const ROW_HEIGHT = 264;

type Props = { query: string; compared: Product[]; full: boolean; onCompare: (product: Product) => void };

/** The scrollbar covers every result, but only the products in view exist on the page. */
export default function ProductGrid({ query, compared, full, onCompare }: Props) {
  const { data, isError, refetch } = useGetPageQuery({ filters: query, page: 0 });
  const { ref, width, onScroll, range } = useVirtualRows(1);

  const total = data?.total ?? 0;
  const columns = Math.max(1, Math.floor(width / CARD_WIDTH));
  const rows = Math.ceil(total / columns);
  const { start, end } = range(rows, ROW_HEIGHT);
  const first = start * columns;
  const last = Math.min(total, end * columns);
  const pages = [];
  for (let page = Math.floor(first / PAGE_SIZE); page * PAGE_SIZE < last; page++) pages.push(page);

  if (isError) {
    return (
      <div className="card message" role="alert">
        <p>The products didn&apos;t load. Check your connection and try again.</p>
        <button type="button" className="button" onClick={refetch}>
          Try again
        </button>
      </div>
    );
  }

  return (
    <section aria-labelledby="products-heading">
      <div className="report-heading">
        <h2 id="products-heading">Products</h2>
        <p className="note" role="status">
          {data ? `${formatCount(total)} found, ${last - first} on the page` : "Loading…"}
        </p>
      </div>
      {data && total === 0 && <p className="card">Nothing matches. Try removing a filter.</p>}
      <div className="product-scroll" ref={ref} onScroll={onScroll} tabIndex={0} role="region" aria-label="Product results">
        <ul style={{ height: rows * ROW_HEIGHT }}>
          {pages.map((page) => (
            <ProductPage
              key={page}
              query={query}
              page={page}
              from={Math.max(first, page * PAGE_SIZE)}
              to={Math.min(last, (page + 1) * PAGE_SIZE)}
              total={total}
              columns={columns}
              compared={compared}
              full={full}
              onCompare={onCompare}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}

type PageProps = Props & { page: number; from: number; to: number; total: number; columns: number };

/** Asks for its own page of results. Scrolling away before it arrives shows nothing out of place. */
function ProductPage({ query, page, from, to, total, columns, compared, full, onCompare }: PageProps) {
  const { data, isError, refetch } = useGetPageQuery({ filters: query, page });
  const slots = Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i);

  return slots.map((index) => {
    const product = data?.products[index - page * PAGE_SIZE];
    const selected = compared.some(({ id }) => id === product?.id);
    return (
      <li
        key={index}
        aria-setsize={total}
        aria-posinset={index + 1}
        style={{
          height: ROW_HEIGHT,
          width: `${100 / columns}%`,
          left: `${((index % columns) * 100) / columns}%`,
          transform: `translateY(${Math.floor(index / columns) * ROW_HEIGHT}px)`,
        }}
      >
        {product ? (
          <ProductCard product={product} selected={selected} disabled={full && !selected} onCompare={onCompare} />
        ) : (
          <div className="product product-empty">
            {isError && (
              <button type="button" className="link-button" onClick={refetch}>
                Try again
              </button>
            )}
          </div>
        )}
      </li>
    );
  });
}

type CardProps = { product: Product; selected: boolean; disabled: boolean; onCompare: (product: Product) => void };

const ProductCard = memo(function ProductCard({ product, selected, disabled, onCompare }: CardProps) {
  const { name, category, price, rating, reviews, stock } = product;
  return (
    <article className="product">
      <div className="product-art" data-category={category} aria-hidden="true">
        {category}
      </div>
      <h3>{name}</h3>
      <p className="note">
        {rating} out of 5 ({formatCount(reviews)})
      </p>
      <p>
        <strong>{formatPrice(price)}</strong> {stock === 0 && <span className="note">Out of stock</span>}
      </p>
      <label className="checkbox">
        <input type="checkbox" checked={selected} disabled={disabled} onChange={() => onCompare(product)} />
        Compare<span className="visually-hidden"> {name}</span>
      </label>
    </article>
  );
});
