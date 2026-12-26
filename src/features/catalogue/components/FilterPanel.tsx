import { useEffect, useRef, useState } from "react";
import { BRANDS, CATEGORIES, formatCount, SORTS, type Filters, type Sort } from "../lib/filters";
import { useGetFacetsQuery } from "../store";

const PRICES = [1000, 5000, 10000, 20000];

type Props = { filters: Filters; query: string; onChange: (next: Partial<Filters>) => void };

export default function FilterPanel({ filters, query, onChange }: Props) {
  const { data: facets } = useGetFacetsQuery(query);
  const anything = query !== "" && query !== `sort=${filters.sort}`;

  return (
    <form className="card catalogue-filters" aria-label="Filters" onSubmit={(event) => event.preventDefault()}>
      <SearchField value={filters.search} onChange={(search) => onChange({ search })} />
      <label className="field">
        Sort by
        <select value={filters.sort} onChange={(event) => onChange({ sort: event.target.value as Sort })}>
          {Object.entries(SORTS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Highest price
        <select value={filters.maxPrice ?? ""} onChange={(event) => onChange({ maxPrice: Number(event.target.value) || null })}>
          <option value="">Any</option>
          {/* A price typed into the URL still shows here. */}
          {[...new Set([...PRICES, ...(filters.maxPrice ? [filters.maxPrice] : [])])]
            .sort((a, b) => a - b)
            .map((price) => (
              <option key={price} value={price}>
                ₹{formatCount(price)}
              </option>
            ))}
        </select>
      </label>
      <label className="checkbox">
        <input type="checkbox" checked={filters.inStock} onChange={(event) => onChange({ inStock: event.target.checked })} />
        In stock only
      </label>
      <Choices title="Category" names={CATEGORIES} chosen={filters.categories} counts={facets?.categories} onChange={(categories) => onChange({ categories })} />
      <Choices title="Brand" names={BRANDS} chosen={filters.brands} counts={facets?.brands} onChange={(brands) => onChange({ brands })} />
      {anything && (
        <button
          type="button"
          className="button"
          onClick={() => {
            onChange({ categories: [], brands: [], maxPrice: null, inStock: false });
            onChange({ search: "" });
          }}
        >
          Clear filters
        </button>
      )}
    </form>
  );
}

/** Keeps typing instant, and changes the URL after a short pause. */
function SearchField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [text, setText] = useState(value);
  const [seen, setSeen] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // The URL changed some other way, such as the Back button.
  if (seen !== value) {
    setSeen(value);
    if (text.trim() !== value) setText(value);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <label className="field">
      Search
      <input
        type="search"
        maxLength={80}
        value={text}
        onChange={(event) => {
          const next = event.target.value;
          setText(next);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => onChange(next.trim()), 250);
        }}
      />
    </label>
  );
}

type ChoicesProps = {
  title: string;
  names: readonly string[];
  chosen: string[];
  counts: Record<string, number> | undefined;
  onChange: (chosen: string[]) => void;
};

function Choices({ title, names, chosen, counts, onChange }: ChoicesProps) {
  return (
    <fieldset className="choices">
      <legend>{title}</legend>
      {names.map((name) => (
        <label key={name} className="checkbox">
          <input
            type="checkbox"
            checked={chosen.includes(name)}
            onChange={(event) => onChange(event.target.checked ? [...chosen, name] : chosen.filter((item) => item !== name))}
          />
          <span>{name}</span>
          <span className="choices-count">{counts ? formatCount(counts[name]) : ""}</span>
        </label>
      ))}
    </fieldset>
  );
}
