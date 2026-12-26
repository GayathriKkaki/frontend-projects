import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { MixRow, Plant } from "@/features/energy/lib/types";

export const plantsApi = createApi({
  reducerPath: "plantsApi",
  baseQuery: fetchBaseQuery({ baseUrl: "/api/energy/" }),
  endpoints: (build) => ({
    getPlants: build.query<Plant[], void>({ query: () => "plants" }),
    getMix: build.query<MixRow[], void>({ query: () => "mix" }),
  }),
});

export const { useGetPlantsQuery, useGetMixQuery } = plantsApi;
