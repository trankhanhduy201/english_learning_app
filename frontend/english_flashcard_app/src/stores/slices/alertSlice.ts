import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AlertItem, AlertState } from "../../types/redux/slices";
import * as utils from "../../utils/commons";

const initialState: AlertState = [];

const alertSlice = createSlice({
  name: "alerts",
  initialState,
  reducers: {
    setAlert: (state, action: PayloadAction<Omit<AlertItem, "idx">>) => {
      state.push({
        ...action.payload,
        idx: utils.getNextMaxId(state, "idx"),
      });
    },
    clearAlert: (state, action: PayloadAction<number>) =>
      state.filter((value) => value.idx !== action.payload),
  },
});

export const { setAlert, clearAlert } = alertSlice.actions;
export default alertSlice.reducer;
