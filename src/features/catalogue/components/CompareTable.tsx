import type { ReactNode } from "react";
import { formatCount, formatPrice, type Product } from "../lib/filters";

const ROWS: [label: string, render: (product: Product) => ReactNode][] = [
  ["Price", ({ price }) => formatPrice(price)],
  ["Rating", ({ rating }) => `${rating} out of 5`],
  ["Reviews", ({ reviews }) => formatCount(reviews)],
  ["Brand", ({ brand }) => brand],
  ["Category", ({ category }) => category],
  ["Stock", ({ stock }) => (stock ? `${stock} left` : "Out of stock")],
];

export default function CompareTable({ products, onRemove }: { products: Product[]; onRemove: (product: Product) => void }) {
  return (
    <section className="card" aria-labelledby="compare-heading">
      <h2 id="compare-heading">Compare</h2>
      {products.length === 1 && <p className="note">Choose one or two more products to compare.</p>}
      <div className="table-scroll" tabIndex={0} role="region" aria-label="Product comparison">
        <table>
          <thead>
            <tr>
              <th scope="col">Product</th>
              {products.map((product) => (
                <th key={product.id} scope="col">
                  {product.name}{" "}
                  <button type="button" className="link-button" onClick={() => onRemove(product)} aria-label={`Remove ${product.name}`}>
                    Remove
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([label, render]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {products.map((product) => (
                  <td key={product.id}>{render(product)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
