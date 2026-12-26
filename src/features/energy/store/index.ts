import { combineReducers, configureStore, createSelector } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import { filterPlants, summarize } from "@/features/energy/lib/plants";
import type { Plant } from "@/features/energy/lib/types";
import filters from "./filtersSlice";
import { plantsApi } from "./plantsApi";
import selection from "./selectionSlice";

const rootReducer = combineReducers({
  filters,
  selection,
  [plantsApi.reducerPath]: plantsApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export const makeStore = (preloadedState?: Partial<RootState>) =>
  configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefault) => getDefault().concat(plantsApi.middleware),
  });

export type AppStore = ReturnType<typeof makeStore>;
export const useAppDispatch = useDispatch.withTypes<AppStore["dispatch"]>();
export const useAppSelector = useSelector.withTypes<RootState>();

const NO_PLANTS: Plant[] = [];
const selectPlantsResult = plantsApi.endpoints.getPlants.select();
const selectPlants = (state: RootState) => selectPlantsResult(state).data ?? NO_PLANTS;

export const selectFilters = (state: RootState) => state.filters;
export const selectVisiblePlants = createSelector([selectPlants, selectFilters], filterPlants);
export const selectSummary = createSelector([selectVisiblePlants], summarize);
