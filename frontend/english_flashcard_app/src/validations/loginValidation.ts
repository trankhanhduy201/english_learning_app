import * as yup from "yup";
import type { LoginRequest } from "../types";
import { normalizeStringValue } from "../utils";
import {
  validateWithSchema,
  withValidatedType,
  type ValidationResult,
} from "./base";

export const loginSchema: yup.ObjectSchema<LoginRequest> = yup
  .object({
    username: yup
      .string()
      .transform(normalizeStringValue)
      .required("Username is required."),
    password: yup
      .string()
      .transform(normalizeStringValue)
      .required("Password is required."),
  })
  .required();

export const validateLogin = async (
  data: Partial<Record<keyof LoginRequest, unknown>>,
): Promise<ValidationResult<LoginRequest>> =>
  withValidatedType<LoginRequest>(
    await validateWithSchema(loginSchema, {
      username: data.username,
      password: data.password
    })
  );
