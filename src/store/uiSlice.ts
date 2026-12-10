import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type Snack = { id: number; text: string };
type UiState = {
  snack: Snack | null;
  onboarded: boolean;
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState: { snack: null, onboarded: false } as UiState,
  reducers: {
    snack: (s, a: PayloadAction<string>) => {
      s.snack = { id: Date.now(), text: a.payload };
    },
    snackDismissed: (s) => {
      s.snack = null;
    },
    onboarded: (s, a: PayloadAction<boolean>) => {
      s.onboarded = a.payload;
    },
  },
});
export const uiActions = uiSlice.actions;
