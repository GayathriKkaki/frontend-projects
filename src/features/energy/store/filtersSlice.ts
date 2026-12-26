import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { FUELS, type Fuel } from "@/features/energy/lib/fuels";
import { NO_FILTERS, type Filters } from "@/features/energy/lib/types";

const filtersSlice = createSlice({
  name: "filters",
  initialState: NO_FILTERS,
  reducers: {
    fuelToggled(state, { payload }: PayloadAction<Fuel>) {
      const next = new Set(state.fuels);
      if (!next.delete(payload)) next.add(payload);
      // Choosing every fuel is the same as choosing none.
      state.fuels = next.size === FUELS.length ? [] : FUELS.filter((fuel) => next.has(fuel));
    },
    minMwChanged(state, { payload }: PayloadAction<number | null>) {
      state.minMw = payload;
    },
    maxMwChanged(state, { payload }: PayloadAction<number | null>) {
      state.maxMw = payload;
    },
    queryChanged(state, { payload }: PayloadAction<string>) {
      state.query = payload;
    },
    filtersReplaced: (_state, { payload }: PayloadAction<Filters>) => payload,
    filtersCleared: () => NO_FILTERS,
  },
});

export const {
  fuelToggled,
  minMwChanged,
  maxMwChanged,
  queryChanged,
  filtersReplaced,
  filtersCleared,
} = filtersSlice.actions;
export default filtersSlice.reducer;
