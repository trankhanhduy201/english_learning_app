import { setLang } from "../slices/langSlice";
import { setLang as setLangLocalStorage } from "../../commons/localStorage";

export const setLangThunk = (lang) => (dispatch) => {
  dispatch(setLang(lang));
  setLangLocalStorage(lang);
};
