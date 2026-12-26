"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { Provider } from "react-redux";
import { parseFilters, serializeFilters, type Filters, type Product } from "../lib/filters";
import { makeStore } from "../store";
import FilterPanel from "./FilterPanel";
import ProductGrid from "./ProductGrid";

// Few visitors compare products, so its code is only downloaded when someone does.
const CompareTable = dynamic(() => import("./CompareTable"), { loading: () => <p className="card">Loading comparison…</p> });

const MAX_COMPARED = 3;

export default function Catalogue() {
  const [store] = useState(makeStore);
  const params = useSearchParams();
  // The URL is the only place filters are kept, so links and the Back button just work.
  const query = serializeFilters(parseFilters(new URLSearchParams(params.toString())));
  const filters = useMemo(() => parseFilters(new URLSearchParams(query)), [query]);
  const [compared, setCompared] = useState<Product[]>([]);

  const change = useCallback((next: Partial<Filters>) => {
    const merged = serializeFilters({ ...parseFilters(new URLSearchParams(window.location.search)), ...next });
    const url = `${window.location.pathname}${merged && `?${merged}`}`;
    // A new entry for each choice, but not for each pause in typing.
    if ("search" in next) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
  }, []);

  const toggleCompared = useCallback((product: Product) => {
    setCompared((list) =>
      list.some(({ id }) => id === product.id)
        ? list.filter(({ id }) => id !== product.id)
        : list.length < MAX_COMPARED
          ? [...list, product]
          : list,
    );
  }, []);

  return (
    <Provider store={store}>
      {compared.length > 0 && <CompareTable products={compared} onRemove={toggleCompared} />}
      <div className="catalogue">
        <FilterPanel filters={filters} query={query} onChange={change} />
        <ProductGrid key={query} query={query} compared={compared} full={compared.length === MAX_COMPARED} onCompare={toggleCompared} />
      </div>
    </Provider>
  );
}
