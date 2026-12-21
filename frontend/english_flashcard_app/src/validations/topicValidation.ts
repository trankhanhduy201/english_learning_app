import * as yup from "yup";
import type { LanguageCode } from "../types";
import type { TopicStatus } from "../types/topics";
import { LANGUAGES } from "../configs/langConfig";
import { TOPIC_STATUS } from "../configs/appConfig";
import type { TopicFormFields } from "../types/routes";
import {
  isImageFile,
  validateWithSchema,
  withValidatedType,
  type ValidationResult,
} from "./base";

const MAX_TOPIC_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const LANGUAGE_KEYS = Object.values(
  LANGUAGES as Record<string, { key: LanguageCode }>,
).map((item) => item.key);
const TOPIC_STATUS_KEYS = Object.values(
  TOPIC_STATUS as Record<string, { key: TopicStatus }>,
).map((item) => item.key);

export const topicDetailSchema: yup.ObjectSchema<TopicFormFields> = yup
  .object({
    name: yup
      .string()
      .transform((value) => (value ?? "").toString().trim())
      .required("Topic name is required."),
    learning_language: yup
      .mixed<LanguageCode>()
      .oneOf(LANGUAGE_KEYS as LanguageCode[], "Learning language is invalid.")
      .required("Learning language is required."),
    descriptions: yup
      .string()
      .transform((value) => (value ?? "").toString().trim())
      .nullable()
      .defined(),
    status: yup
      .mixed<TopicStatus>()
      .oneOf(TOPIC_STATUS_KEYS as TopicStatus[], "Status is invalid.")
      .required("Status is required."),
    image_remove: yup
      .boolean()
      .transform((_value, originalValue) => {
        const raw = (originalValue ?? "").toString();
        return raw === "1" || raw.toLowerCase() === "true";
      })
      .default(false),
    upload_image: yup
      .mixed<File>()
      .transform((_value, originalValue) => {
        if (originalValue instanceof File && originalValue.size === 0) return null;
        return originalValue;
      })
      .nullable()
      .defined()
      .test("fileType", "Only image files are allowed.", (value) => {
        if (value == null) return true;
        return isImageFile(value);
      })
      .test("fileSize", "Image file is too large (max 5MB).", (value) => {
        if (value == null) return true;
        if (!(value instanceof File)) return false;
        return value.size <= MAX_TOPIC_IMAGE_SIZE_BYTES;
      }),
  })
  .required();

export const validateTopicDetail = async (
  data: Partial<Record<keyof TopicFormFields | "image", unknown>>,
): Promise<ValidationResult<TopicFormFields>> =>
  withValidatedType<TopicFormFields>(
    await validateWithSchema(topicDetailSchema, {
      name: data.name,
      learning_language: data.learning_language,
      descriptions: data.descriptions,
      status: data.status,
      image_remove: data.image_remove,
      upload_image: data.upload_image ?? data.image
    })
  );
