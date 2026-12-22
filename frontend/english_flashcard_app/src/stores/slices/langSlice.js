import { createSlice } from "@reduxjs/toolkit";
import { DEFAULT_LANG, LANG_KEY } from "../../constants/languages";
import { createStorage } from "../../storages";

const languageStorage = createStorage("local");

const langSlice = createSlice({
  name: "lang",
  initialState: DEFAULT_LANG,
  reducers: {
    setLang: (_state, action) => {
      void languageStorage
        .set(LANG_KEY, action.payload)
        .catch((error) => {
          console.error("Failed to persist language preference", error);
        });
      return action.payload;
    },
  },
});

export const { setLang } = langSlice.actions;
export default langSlice.reducer;
