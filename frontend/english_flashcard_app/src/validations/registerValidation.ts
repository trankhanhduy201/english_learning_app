import * as yup from "yup";
import type { RegisterFormFields } from "../types";
import { normalizeStringValue } from "../utils";
import {
  validateWithSchema,
  withValidatedType,
  type ValidationResult,
} from "./base";

export const registerSchema: yup.ObjectSchema<RegisterFormFields> = 
  yup.object({
    username: yup
      .string()
      .transform(normalizeStringValue)
      .required("Username is required."),
    first_name: yup
      .string()
      .transform(normalizeStringValue)
      .required("First name is required."),
    last_name: yup
      .string()
      .transform(normalizeStringValue)
      .required("Last name is required."),
    password: yup
      .string()
      .transform(normalizeStringValue)
      .required("Password is required."),
    re_password: yup
      .string()
      .transform(normalizeStringValue)
      .required("Re-password is required.")
      .oneOf([yup.ref("password")], "Passwords do not match."),
  })
  .required();

export const validateRegister = async (
  rawData: Partial<Record<keyof RegisterFormFields, unknown>>,
): Promise<ValidationResult<RegisterFormFields>> =>
  withValidatedType<RegisterFormFields>(
    await validateWithSchema(registerSchema, rawData)
  );
