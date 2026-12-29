import type { Dispatch, UnknownAction } from "@reduxjs/toolkit";
import type { LanguageCode } from "../../types";
import { LANG_KEY } from "../../configs";
import { createStorage } from "../../storages";
import { setLang } from "../slices/langSlice";

const languageStorage = createStorage("local");

const isLanguageCode = (value: unknown): value is LanguageCode =>
  value === "en" || value === "vn" || value === "ja";

export const setLangThunk = (lang: LanguageCode) =>
  (dispatch: Dispatch<UnknownAction>): void => {
    dispatch(setLang(lang));
  };

export const loadLangThunk = () =>
  (dispatch: Dispatch<UnknownAction>): void => {
    const storedLang = languageStorage.get<unknown>(LANG_KEY);
    if (isLanguageCode(storedLang)) {
      dispatch(setLang(storedLang));
    }
  };
