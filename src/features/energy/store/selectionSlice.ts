import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

/** The plant whose details are open on the map. */
const selectionSlice = createSlice({
  name: "selection",
  initialState: { plantId: null as string | null },
  reducers: {
    plantSelected(state, { payload }: PayloadAction<string | null>) {
      state.plantId = payload;
    },
  },
});

export const { plantSelected } = selectionSlice.actions;
export default selectionSlice.reducer;
