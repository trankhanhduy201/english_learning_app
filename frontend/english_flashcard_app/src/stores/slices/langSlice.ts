import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { LanguageCode, LangState } from "../../types";
import { DEFAULT_LANG, LANG_KEY } from "../../constants/languages";
import { createStorage } from "../../storages";

const languageStorage = createStorage("local");

const langSlice = createSlice({
  name: "lang",
  initialState: DEFAULT_LANG as LangState,
  reducers: {
    setLang: (_state, action: PayloadAction<LanguageCode>) => {
      void languageStorage
        .set(LANG_KEY, action.payload)
        .catch((error: unknown) => {
          console.error("Failed to persist language preference", error);
        });
      return action.payload;
    },
  },
});

export const { setLang } = langSlice.actions;
export default langSlice.reducer;
