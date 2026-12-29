import * as yup from "yup";
import type {
  CreateTranslationRequest,
  LanguageCode,
  TranslationType,
  UpdateVocabularyFormFields,
} from "../types";
import { LANGUAGES, translationTypes } from "../constants";
import { normalizeStringValue } from "../utils";
import {
  validateWithSchema,
  withValidatedType,
  type ValidationResult,
} from "./base";
import { createVocabTranslationsSchema } from "./vocabTranslationsSchema";

const LANGUAGE_KEYS = Object.values(LANGUAGES).map((item) => item.key);
const TRANS_TYPES = translationTypes.getDatas().map((item) => item.key);

const translationItemSchema: yup.ObjectSchema<UpdateVocabularyFormFields['translations']> = 
  yup.object({
    id: yup
      .number()
      .optional(),
    language: yup
      .mixed<LanguageCode>()
      .oneOf(LANGUAGE_KEYS as LanguageCode[], "Invalid translation language.")
      .required("Translation language is required."),
    translation: yup
      .string()
      .transform(normalizeStringValue)
      .required("Translation text is required."),
    type: yup
      .mixed<TranslationType>()
      .transform((_value, originalValue) => {
        const value = normalizeStringValue(originalValue);
        return value === "" ? null : value;
      })
      .oneOf(TRANS_TYPES as TranslationType[], "Type is invalid.")
      .nullable()
      .optional(),
    note: yup
      .string()
      .transform(normalizeStringValue)
      .nullable()
      .optional(),
  });

export const updateVocabSchema: yup.ObjectSchema<UpdateVocabularyFormFields> = 
  yup.object({
    word: yup
      .string()
      .transform(normalizeStringValue)
      .required("Word is required."),
    descriptions: yup
      .string()
      .transform(normalizeStringValue)
      .nullable()
      .defined(),
    translations: createVocabTranslationsSchema(
      LANGUAGE_KEYS,
      translationItemSchema,
    ),
  })
  .required();

export const validateUpdateVocab = async (
  rawData: Partial<Record<keyof UpdateVocabularyFormFields, unknown>>,
): Promise<ValidationResult<UpdateVocabularyFormFields>> =>
  withValidatedType<UpdateVocabularyFormFields>(
    await validateWithSchema(updateVocabSchema, rawData),
  );
