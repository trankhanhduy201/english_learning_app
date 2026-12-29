import * as yup from "yup";
import type {
  LanguageCode,
  TranslationType,
  UpdateTranslationRequest,
} from "../types";
import { normalizeStringValue } from "../utils";
import {
  validateWithSchema,
  withValidatedType,
  type ValidationResult,
} from "./base";

const LANGUAGE_CODES: readonly LanguageCode[] = ["en", "ja", "vn"];
const TRANSLATION_TYPES: readonly TranslationType[] = ["n", "v", "adj", "adv", "prep"];

export const translationSchema: yup.ObjectSchema<UpdateTranslationRequest> = 
  yup.object({
    translation: yup
      .string()
      .transform(normalizeStringValue)
      .required("Translation is required."),
    language: yup
      .mixed<UpdateTranslationRequest["language"]>()
      .oneOf([...LANGUAGE_CODES], "Language is invalid.")
      .required("Language is required."),
    type: yup
      .mixed<UpdateTranslationRequest["type"]>()
      .oneOf([...TRANSLATION_TYPES, null], "Type is invalid.")
      .nullable()
      .optional(),
    note: yup
      .string()
      .transform(normalizeStringValue)
      .nullable()
      .optional(),
    id: yup.number().optional(),
  })
  .required();

export const validateCreateTranslationTab = async (
  data: Partial<Record<keyof UpdateTranslationRequest, unknown>>,
): Promise<ValidationResult<UpdateTranslationRequest>> =>
  withValidatedType<UpdateTranslationRequest>(
    await validateWithSchema(translationSchema, {
      translation: data.translation,
      language: data.language,
      type: data.type,
      note: data.note
    })
  );
