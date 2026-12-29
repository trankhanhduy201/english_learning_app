import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { getAuthManager } from "auth";
import type { User } from "../../types";

const initialState: User | null =
  getAuthManager().getUserManager().getUser() ?? null;

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (_state, action: PayloadAction<User>) => action.payload,
    clearUser: () => null,
  },
});

export const { setUser, clearUser } = userSlice.actions;
export default userSlice.reducer;
