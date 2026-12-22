import * as yup from "yup";
import type { LanguageCode, TranslationType, UpdateTranslationRequest } from "../types";
import { LANGUAGES } from "../constants";
import { getDatas as getTransType } from "../constants/translationTypes";
import {
  validateWithSchema,
  withValidatedType,
  type ValidationResult,
} from "./base";

type TranslationFormItem = UpdateTranslationRequest;

export interface VocabularyDetailFormFields {
  word: string;
  descriptions: string | null;
  translations: Record<string, Record<string, TranslationFormItem>>;
}

const LANGUAGE_KEYS = Object.values(
  LANGUAGES as Record<string, { key: LanguageCode }>,
).map((item) => item.key);
const TRANS_TYPES = getTransType().map((item) => item.key);

const translationItemSchema = yup.object({
  language: yup
    .mixed<LanguageCode>()
    .oneOf(LANGUAGE_KEYS as LanguageCode[], "Invalid translation language.")
    .required("Translation language is required."),
  translation: yup
    .string()
    .transform((value) => (value ?? "").toString().trim())
    .required("Translation text is required."),
  type: yup
    .mixed<TranslationType>()
    .transform((_value, originalValue) => {
      const value = (originalValue ?? "").toString().trim();
      return value === "" ? null : value;
    })
    .oneOf(TRANS_TYPES as TranslationType[], "Type is invalid.")
    .nullable()
    .optional(),
  note: yup
    .string()
    .transform((value) => (value ?? "").toString().trim())
    .nullable()
    .optional(),
  id: yup.number().optional(),
});

export const vocabDetailSchema = yup
  .object({
    word: yup
      .string()
      .transform((value) => (value ?? "").toString().trim())
      .required("Word is required."),
    descriptions: yup
      .string()
      .transform((value) => (value ?? "").toString().trim())
      .nullable()
      .defined(),
    translations: yup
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
          LANGUAGE_KEYS.map((language) => [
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
      ),
  })
  .required();

export const validateVocabDetail = async (
  data: Partial<Record<keyof VocabularyDetailFormFields, unknown>>,
): Promise<ValidationResult<VocabularyDetailFormFields>> =>
  withValidatedType<VocabularyDetailFormFields>(
    await validateWithSchema(vocabDetailSchema, {
      word: data.word,
      descriptions: data.descriptions,
      translations: data.translations
    })
  );
