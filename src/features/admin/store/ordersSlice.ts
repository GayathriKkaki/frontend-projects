import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { ApiError, getOrders, getSummary, patchStatus } from "../api";
import type { Order, OrderPage, OrderQuery, Status, Summary } from "../types";

type State = {
  query: OrderQuery;
  result: OrderPage | null;
  loading: boolean;
  /** The newest request. Answers to older ones are ignored. */
  requestId: string | null;
  loadError: string | null;
  saveError: string | null;
  summary: Summary | null;
  summaryError: string | null;
};

const initialState: State = {
  query: { search: "", status: "", sort: "date", descending: true, page: 1 },
  result: null,
  loading: true,
  requestId: null,
  loadError: null,
  saveError: null,
  summary: null,
  summaryError: null,
};

type Config = { state: { orders: State }; rejectValue: string };
const messageOf = (error: unknown) =>
  error instanceof ApiError ? error.message : "The server couldn't be reached. Check your connection and try again.";

export const fetchOrders = createAsyncThunk<OrderPage, void, Config>("orders/fetch", async (_, { getState, signal, rejectWithValue }) => {
  try {
    return await getOrders(getState().orders.query, signal);
  } catch (error) {
    return rejectWithValue(messageOf(error));
  }
});

export const fetchSummary = createAsyncThunk<Summary, void, Config>("orders/summary", async (_, { signal, rejectWithValue }) => {
  try {
    return await getSummary(signal);
  } catch (error) {
    return rejectWithValue(messageOf(error));
  }
});

type StatusChange = { id: string; from: Status; to: Status };

export const updateStatus = createAsyncThunk<Order, StatusChange, Config>(
  "orders/updateStatus",
  async ({ id, to }, { dispatch, rejectWithValue }) => {
    try {
      const order = await patchStatus(id, to);
      void dispatch(fetchSummary());
      return order;
    } catch (error) {
      return rejectWithValue(messageOf(error));
    }
  },
);

function setStatus(state: State, id: string, status: Status) {
  const order = state.result?.orders.find((item) => item.id === id);
  if (order) order.status = status;
}

const ordersSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    queryChanged(state, { payload }: PayloadAction<Partial<OrderQuery>>) {
      // A new search, filter or sort starts from the first page.
      state.query = { ...state.query, page: 1, ...payload };
    },
  },
  extraReducers: (builder) =>
    builder
      .addCase(fetchOrders.pending, (state, { meta }) => {
        state.loading = true;
        state.requestId = meta.requestId;
      })
      .addCase(fetchOrders.fulfilled, (state, { payload, meta }) => {
        if (meta.requestId !== state.requestId) return;
        state.loading = false;
        state.loadError = null;
        state.result = payload;
      })
      .addCase(fetchOrders.rejected, (state, { payload, meta }) => {
        if (meta.requestId !== state.requestId || meta.aborted) return;
        state.loading = false;
        state.loadError = payload ?? messageOf(null);
      })
      // The new status shows straight away, and goes back if it can't be saved.
      .addCase(updateStatus.pending, (state, { meta }) => {
        state.saveError = null;
        setStatus(state, meta.arg.id, meta.arg.to);
      })
      .addCase(updateStatus.rejected, (state, { payload, meta }) => {
        setStatus(state, meta.arg.id, meta.arg.from);
        state.saveError = `${meta.arg.id} wasn't updated. ${payload ?? messageOf(null)}`;
      })
      .addCase(fetchSummary.fulfilled, (state, { payload }) => {
        state.summary = payload;
        state.summaryError = null;
      })
      .addCase(fetchSummary.rejected, (state, { payload, meta }) => {
        if (!meta.aborted) state.summaryError = payload ?? messageOf(null);
      }),
});

export const { queryChanged } = ordersSlice.actions;
export default ordersSlice.reducer;
