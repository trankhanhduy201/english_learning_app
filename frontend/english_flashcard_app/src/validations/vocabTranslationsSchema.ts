import * as yup from "yup";
import type { LanguageCode } from "../types";

export const createVocabTranslationsSchema = (
  languageKeys: readonly LanguageCode[],
  translationItemSchema: yup.AnySchema,
): yup.AnyObjectSchema =>
  yup
    .object()
    .required("Translations are required.")
    .test("notEmpty", "At least one translation is required.", (value) => {
      if (!value || typeof value !== "object") return false;
      return Object.values(value).some(
        (languageTranslations) =>
          languageTranslations
          && typeof languageTranslations === "object"
          && Object.keys(languageTranslations).length > 0,
      );
    })
    .shape(
      Object.fromEntries(
        languageKeys.map((language) => [
          language,
          yup.lazy((value: unknown) => {
            if (!value || typeof value !== "object") {
              return yup.object().optional();
            }

            const keys = Object.keys(value);
            if (keys.length === 0) {
              return yup.object().test(
                "notEmpty",
                `${language} must have at least one translation`,
                () => false,
              );
            }

            const shape = keys.reduce<Record<string, yup.AnySchema>>(
              (result, key) => {
                result[key] = translationItemSchema;
                return result;
              },
              {},
            );
            return yup.object().shape(shape);
          }),
        ]),
      ),
    );
