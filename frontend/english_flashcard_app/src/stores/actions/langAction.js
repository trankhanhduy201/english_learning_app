import { LANG_KEY } from "../../constants/languages";
import { createStorage } from "../../storages";
import { setLang } from "../slices/langSlice";

const languageStorage = createStorage("local");

const isLanguageCode = (value) =>
  value === "en" || value === "vn" || value === "ja";

export const setLangThunk = (lang) => (dispatch) => {
  dispatch(setLang(lang));
};

export const loadLangThunk = () => async (dispatch) => {
  const storedLang = await languageStorage.get(LANG_KEY);
  if (isLanguageCode(storedLang)) dispatch(setLang(storedLang));
};
