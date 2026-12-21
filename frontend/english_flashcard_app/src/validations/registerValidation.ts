import * as yup from "yup";
import type { RegisterUserRequest } from "../types";
import {
  validateWithSchema,
  withValidatedType,
  type ValidationResult,
} from "./base";

export interface RegisterFormFields extends RegisterUserRequest {
  re_password: string;
}

export const registerSchema: yup.ObjectSchema<RegisterFormFields> = yup
  .object({
    username: yup
      .string()
      .transform((value) => (value ?? "").toString().trim())
      .required("Username is required."),
    first_name: yup
      .string()
      .transform((value) => (value ?? "").toString().trim())
      .required("First name is required."),
    last_name: yup
      .string()
      .transform((value) => (value ?? "").toString().trim())
      .required("Last name is required."),
    password: yup
      .string()
      .transform((value) => (value ?? "").toString())
      .required("Password is required."),
    re_password: yup
      .string()
      .transform((value) => (value ?? "").toString())
      .required("Re-password is required.")
      .oneOf([yup.ref("password")], "Passwords do not match."),
  })
  .required();

export const validateRegister = async (
  data: Partial<Record<keyof RegisterFormFields | "firstname" | "lastname", unknown>>,
): Promise<ValidationResult<RegisterFormFields>> =>
  withValidatedType<RegisterFormFields>(
    await validateWithSchema(registerSchema, {
      username: data.username,
      first_name: data.firstname,
      last_name: data.lastname,
      password: data.password,
      re_password: data.re_password
    })
  );
