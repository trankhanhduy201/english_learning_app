import * as yup from "yup";
import type {
  CreateTopicFormFields,
  CreateTopicRequest,
  LanguageCode,
  TopicStatus,
} from "../types";
import { LANGUAGES, TOPIC_STATUS } from "../constants";
import { MAX_TOPIC_IMAGE_SIZE_BYTES } from "../configs";
import { blobToBase64, normalizeStringValue } from "../utils";
import {
  createImageFileSchema,
  validateWithSchema,
  withValidatedType,
  type ValidationResult,
} from "./base";

const LANGUAGE_KEYS = Object.values(LANGUAGES).map((item) => item.key);
const TOPIC_STATUS_KEYS = Object.values(TOPIC_STATUS).map((item) => item.key);

export const createTopicSchema: yup.ObjectSchema<CreateTopicFormFields> =
  yup.object({
    name: yup
      .string()
      .transform(normalizeStringValue)
      .required("Topic name is required."),
    learning_language: yup
      .mixed<LanguageCode>()
      .oneOf(LANGUAGE_KEYS, "Learning language is invalid.")
      .required("Learning language is required."),
    descriptions: yup
      .string()
      .transform(normalizeStringValue)
      .nullable()
      .defined(),
    status: yup
      .mixed<TopicStatus>()
      .oneOf(TOPIC_STATUS_KEYS, "Status is invalid.")
      .required("Status is required."),
    upload_image: createImageFileSchema(MAX_TOPIC_IMAGE_SIZE_BYTES),
  }).required();

export const validateCreateTopic = async (
  rawData: Partial<Record<keyof CreateTopicFormFields, unknown>>,
): Promise<ValidationResult<CreateTopicRequest>> => {
  const result = await validateWithSchema(createTopicSchema, rawData);
  if (result.errors) {
    return withValidatedType<CreateTopicRequest>(result);
  }
  
  if (!result.validatedData) {
    throw new Error("Topic validation returned no data");
  }

  const {
    upload_image: image,
    ...topicFields
  } = result.validatedData;

  let encodedImage: string | null = null;
  if (image) {
    const encoded = await blobToBase64(image);
    if (typeof encoded !== "string") {
      throw new Error("Topic image could not be encoded");
    }
    encodedImage = encoded;
  }

  return {
    validatedData: {
      ...topicFields,
      upload_image: encodedImage,
    },
    errors: null,
  };
};
