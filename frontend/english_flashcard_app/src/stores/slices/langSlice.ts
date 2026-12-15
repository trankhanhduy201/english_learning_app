import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { LangState } from "../../types/redux/slices";
import type { LanguageCode } from "../../types";
import { getLang } from "../../commons/localStorage";

const langSlice = createSlice({
  name: "lang",
  initialState: getLang() as LangState,
  reducers: {
    setLang: (_state, action: PayloadAction<LanguageCode>) => action.payload,
  },
});

export const { setLang } = langSlice.actions;
export default langSlice.reducer;
