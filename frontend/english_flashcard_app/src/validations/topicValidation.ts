import * as yup from "yup";
import type { LanguageCode, TopicFormFields, TopicStatus } from "../types";
import {
  LANGUAGES,
  TOPIC_STATUS,
} from "../constants";
import {
  MAX_TOPIC_IMAGE_SIZE_BYTES,
} from "../configs";
import {
  isImageFile,
  validateWithSchema,
  withValidatedType,
  type ValidationResult,
} from "./base";

const LANGUAGE_KEYS = Object.values(LANGUAGES).map(
  (item) => item.key,
);

const TOPIC_STATUS_KEYS = Object.values(TOPIC_STATUS).map(
  (item) => item.key,
);

type TopicDetailValidationInput = Partial<
  Record<keyof TopicFormFields, unknown>
>;

export const topicDetailSchema: yup.ObjectSchema<TopicFormFields> =
  yup
    .object({
      name: yup
        .string()
        .transform((value) => (value ?? "").trim())
        .required("Topic name is required."),

      learning_language: yup
        .mixed<LanguageCode>()
        .oneOf(
          LANGUAGE_KEYS,
          "Learning language is invalid.",
        )
        .required("Learning language is required."),

      descriptions: yup
        .string()
        .transform((value) => (value ?? "").toString().trim())
        .nullable()
        .defined(),

      status: yup
        .mixed<TopicStatus>()
        .oneOf(
          TOPIC_STATUS_KEYS,
          "Status is invalid.",
        )
        .required("Status is required."),

      image_remove: yup
        .boolean()
        .transform((_value, originalValue) => {
          const raw = (originalValue ?? "").toString().toLowerCase();
          return raw === "1" || raw === "true";
        })
        .default(false),

      upload_image: yup
        .mixed<File>()
        .transform((_value, originalValue) => {
          if (
            originalValue instanceof File &&
            originalValue.size === 0
          ) {
            return null;
          }

          return originalValue;
        })
        .nullable()
        .defined()
        .test(
          "fileType",
          "Only image files are allowed.",
          (value) => value == null || isImageFile(value),
        )
        .test(
          "fileSize",
          "Image file is too large (max 5MB).",
          (value) =>
            value == null ||
            (value instanceof File &&
              value.size <= MAX_TOPIC_IMAGE_SIZE_BYTES),
        ),
    })
    .required();

export const validateTopicDetail = async (
  data: TopicDetailValidationInput,
): Promise<ValidationResult<TopicFormFields>> => {
  const validatedData = await validateWithSchema(
    topicDetailSchema,
    data,
  );

  return withValidatedType<TopicFormFields>(validatedData);
};