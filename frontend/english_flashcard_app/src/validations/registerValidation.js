import * as yup from "yup";
import { validateWithSchema } from "./base";

export const registerSchema = yup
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

export const validateRegister = async (data) => {
  return validateWithSchema(registerSchema, {
    username: data?.username,
    first_name: data?.firstname,
    last_name: data?.lastname,
    email: data?.email,
    password: data?.password,
    re_password: data?.re_password,
  });
};
