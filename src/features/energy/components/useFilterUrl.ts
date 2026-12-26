import { useEffect } from "react";
import { useStore } from "react-redux";
import { parseFilters, serializeFilters } from "@/features/energy/lib/filterParams";
import type { AppStore } from "@/features/energy/store";
import { filtersReplaced } from "@/features/energy/store/filtersSlice";

/** Keeps the filters and the page URL in step, so a filtered view can be shared. */
export function useFilterUrl() {
  const store = useStore() as AppStore;

  useEffect(() => {
    const readUrl = () => store.dispatch(filtersReplaced(parseFilters(window.location.search)));
    readUrl();

    let last = store.getState().filters;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = store.subscribe(() => {
      const { filters } = store.getState();
      if (filters === last) return;
      last = filters;
      // Browsers limit how often the URL can change, so wait for a pause in typing.
      clearTimeout(timer);
      timer = setTimeout(() => {
        const search = serializeFilters(filters);
        const { pathname, hash } = window.location;
        window.history.replaceState(null, "", `${pathname}${search && `?${search}`}${hash}`);
      }, 250);
    });

    window.addEventListener("popstate", readUrl);
    return () => {
      clearTimeout(timer);
      unsubscribe();
      window.removeEventListener("popstate", readUrl);
    };
  }, [store]);
}
