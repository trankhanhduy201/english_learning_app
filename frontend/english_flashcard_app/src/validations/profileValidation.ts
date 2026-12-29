import * as yup from "yup";
import { normalizeStringValue } from "../utils";
import {
  createImageFileSchema,
  createRemoveImageSchema,
  validateWithSchema,
  withValidatedType,
  type ValidationResult,
} from "./base";
import { ProfileFormFields } from "types";
import { MAX_AVATAR_SIZE_BYTES } from "configs";

export const updateProfileSchema: yup.ObjectSchema<ProfileFormFields> = yup
  .object({
    first_name: yup
      .string()
      .transform(normalizeStringValue)
      .required("First name is required."),
    last_name: yup
      .string()
      .transform(normalizeStringValue)
      .required("Last name is required."),
    email: yup
      .string()
      .transform(normalizeStringValue)
      .required("Email is required.")
      .email("Email is invalid."),
    bio: yup
      .string()
      .transform(normalizeStringValue)
      .nullable()
      .defined(),
    avatar_remove: createRemoveImageSchema(),
    avatar: createImageFileSchema(MAX_AVATAR_SIZE_BYTES),
  })
  .required();

export const validateUpdateProfile = async (
  rawData: Partial<Record<keyof ProfileFormFields, unknown>>,
): Promise<ValidationResult<ProfileFormFields>> =>
  withValidatedType<ProfileFormFields>(
    await validateWithSchema(updateProfileSchema, rawData),
  );
