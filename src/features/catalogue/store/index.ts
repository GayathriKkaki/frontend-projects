import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Facets, Page } from "../lib/filters";

/** Both queries take the filters as URL text, which is also the key they are cached under. */
export const catalogueApi = createApi({
  reducerPath: "catalogueApi",
  baseQuery: fetchBaseQuery({ baseUrl: "/api/" }),
  // Pages scrolled out of view are forgotten after a minute, so memory doesn't keep growing.
  keepUnusedDataFor: 60,
  endpoints: (build) => ({
    getPage: build.query<Page, { filters: string; page: number }>({ query: ({ filters, page }) => `catalogue?${filters}&page=${page}` }),
    getFacets: build.query<Facets, string>({ query: (filters) => `catalogue/facets?${filters}` }),
  }),
});

export const { useGetPageQuery, useGetFacetsQuery } = catalogueApi;

const rootReducer = combineReducers({ [catalogueApi.reducerPath]: catalogueApi.reducer });

export const makeStore = () =>
  configureStore({ reducer: rootReducer, middleware: (getDefault) => getDefault().concat(catalogueApi.middleware) });
