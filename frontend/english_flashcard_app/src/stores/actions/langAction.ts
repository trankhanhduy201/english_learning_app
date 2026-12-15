import type { Dispatch, UnknownAction } from "@reduxjs/toolkit";
import type { LanguageCode } from "../../types";
import { setLang } from "../slices/langSlice";
import { setLang as setLangLocalStorage } from "../../commons/localStorage";

export const setLangThunk = (lang: LanguageCode) =>
  (dispatch: Dispatch<UnknownAction>): void => {
    dispatch(setLang(lang));
    setLangLocalStorage(lang);
  };
