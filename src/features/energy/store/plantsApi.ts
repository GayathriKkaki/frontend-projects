import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Plant } from "@/features/energy/lib/types";

export const plantsApi = createApi({
  reducerPath: "plantsApi",
  baseQuery: fetchBaseQuery({ baseUrl: "/data/" }),
  endpoints: (build) => ({
    getPlants: build.query<Plant[], void>({ query: () => "plants.json" }),
  }),
});

export const { useGetPlantsQuery } = plantsApi;
