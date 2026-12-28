import * as yup from "yup";
import type {
  LanguageCode,
  TopicStatus,
  UpdateTopicFormFields,
  UpdateTopicRequest,
} from "../types";
import { LANGUAGES, TOPIC_STATUS } from "../constants";
import { MAX_TOPIC_IMAGE_SIZE_BYTES } from "../configs";
import { blobToBase64 } from "../utils";
import {
  isImageFile,
  validateWithSchema,
  withValidatedType,
  type ValidationResult,
} from "./base";

const LANGUAGE_KEYS = Object.values(LANGUAGES).map((item) => item.key);
const TOPIC_STATUS_KEYS = Object.values(TOPIC_STATUS).map((item) => item.key);

export const updateTopicSchema: yup.ObjectSchema<UpdateTopicFormFields> =
  yup.object({
    name: yup
      .string()
      .transform((value) => (value ?? "").trim())
      .required("Topic name is required."),
    descriptions: yup
      .string()
      .transform((value) => (value ?? "").toString().trim())
      .nullable()
      .defined(),
    status: yup
      .mixed<TopicStatus>()
      .oneOf(TOPIC_STATUS_KEYS, "Status is invalid.")
      .required("Status is required."),
    upload_image_remove: yup
      .boolean()
      .transform((_value, originalValue) => {
        const raw = (originalValue ?? "").toString().toLowerCase();
        return raw === "1" || raw === "true";
      })
      .default(false),
    upload_image: yup
      .mixed<File>()
      .transform((_value, originalValue) => {
        if (originalValue instanceof File && originalValue.size === 0) {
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
          value == null || (
            value instanceof File
            && value.size <= MAX_TOPIC_IMAGE_SIZE_BYTES
          ),
      ),
  }).required();

export const validateUpdateTopic = async (
  rawData: Record<string, unknown>,
): Promise<ValidationResult<UpdateTopicRequest>> => {
  const result = await validateWithSchema(updateTopicSchema, rawData);
  if (result.errors) {
    return withValidatedType<UpdateTopicRequest>(result);
  }
  
  if (!result.validatedData) {
    throw new Error("Topic validation returned no data");
  }

  const {
    upload_image_remove: removeImage,
    upload_image: image,
    ...topicFields
  } = result.validatedData;

  let encodedImage: string | null | undefined = undefined;
  if (removeImage) {
    encodedImage = null
  } else if (image) {
    const encoded = await blobToBase64(image);
    if (typeof encoded !== "string") {
      throw new Error("Topic image could not be encoded");
    }
    encodedImage = encoded;
  }

  return {
    validatedData: {
      ...topicFields,
      ...(
        encodedImage !== undefined 
          ? { upload_image: encodedImage } 
          : {}
      )
    },
    errors: null,
  };
};
