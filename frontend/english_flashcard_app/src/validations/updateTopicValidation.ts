import * as yup from "yup";
import type {
  TopicStatus,
  UpdateTopicFormFields,
  UpdateTopicRequest,
} from "../types";
import { TOPIC_STATUS } from "../constants";
import { MAX_TOPIC_IMAGE_SIZE_BYTES } from "../configs";
import { blobToBase64, normalizeStringValue } from "../utils";
import {
  createImageFileSchema,
  createRemoveImageSchema,
  validateWithSchema,
  withValidatedType,
  type ValidationResult,
} from "./base";

const TOPIC_STATUS_KEYS = Object.values(TOPIC_STATUS).map((item) => item.key);

export const updateTopicSchema: yup.ObjectSchema<UpdateTopicFormFields> =
  yup.object({
    name: yup
      .string()
      .transform(normalizeStringValue)
      .required("Topic name is required."),
    descriptions: yup
      .string()
      .transform(normalizeStringValue)
      .nullable()
      .defined(),
    status: yup
      .mixed<TopicStatus>()
      .oneOf(TOPIC_STATUS_KEYS, "Status is invalid.")
      .required("Status is required."),
    upload_image_remove: createRemoveImageSchema(),
    upload_image: createImageFileSchema(MAX_TOPIC_IMAGE_SIZE_BYTES),
  }).required();

export const validateUpdateTopic = async (
  rawData: Partial<Record<keyof UpdateTopicFormFields, unknown>>,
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
