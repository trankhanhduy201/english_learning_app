import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AlertItem, AlertState } from "../../types";
import { getNextMaxId } from "../../utils";

const initialState: AlertState = [];

const alertSlice = createSlice({
  name: "alerts",
  initialState,
  reducers: {
    setAlert: (state, action: PayloadAction<Omit<AlertItem, "idx">>) => {
      state.push({
        ...action.payload,
        idx: getNextMaxId(state, "idx"),
      });
    },
    clearAlert: (state, action: PayloadAction<number>) =>
      state.filter((value) => value.idx !== action.payload),
  },
});

export const { setAlert, clearAlert } = alertSlice.actions;
export default alertSlice.reducer;
