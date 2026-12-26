import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Voice } from "../lib/voice";

export type Attempt = {
  /** When it was saved, in milliseconds. Also identifies the attempt. */
  at: number;
  topicId: string;
  seconds: number;
  words: number;
  wpm: number;
  fillerCount: number;
  /** Missing from talks saved before scores were added. */
  transcript?: string;
  voice?: Voice | null;
};

export const MAX_ATTEMPTS = 50;

/** Oldest first. */
const attemptsSlice = createSlice({
  name: "attempts",
  initialState: [] as Attempt[],
  reducers: {
    attemptSaved: (state, { payload }: PayloadAction<Attempt>) => 
      // Submitting a corrected transcript replaces the earlier version of that talk.
      [...state.filter(({ at }) => at !== payload.at), payload].slice(-MAX_ATTEMPTS),
    attemptsLoaded: (_state, { payload }: PayloadAction<Attempt[]>) => payload,
    attemptsCleared: () => [],
  },
});

export const { attemptSaved, attemptsLoaded, attemptsCleared } = attemptsSlice.actions;
export default attemptsSlice.reducer;
