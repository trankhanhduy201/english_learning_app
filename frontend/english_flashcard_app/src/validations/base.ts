import * as yup from "yup";
import type { AnyObject, AnyObjectSchema, InferType, ValidateOptions } from "yup";
import type { ErrorResult } from "../types";
import { normalizeStringValue } from "utils";

export type FieldErrors = Record<string, unknown>;

type PathToken = string | number;
type ErrorContainer = Record<string, unknown> | unknown[];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const parsePathTokens = (path: string): PathToken[] => {
  const tokens: PathToken[] = [];
  const matcher = /[^.[\]]+|\[(\d+)\]/g;
  let match: RegExpExecArray | null;

  while ((match = matcher.exec(path)) !== null) {
    tokens.push(match[1] !== undefined ? Number(match[1]) : match[0]);
  }

  return tokens;
};

const getChild = (
  container: ErrorContainer, 
  token: PathToken
): unknown =>
  Array.isArray(container)
    ? container[token as number]
    : container[String(token)];

const setChild = (
  container: ErrorContainer,
  token: PathToken,
  value: unknown,
): void => {
  if (Array.isArray(container)) {
    container[token as number] = value;
  } else {
    container[String(token)] = value;
  }
};

const pushNestedError = (
  target: FieldErrors,
  path: string,
  message: string,
): void => {
  const tokens = parsePathTokens(path);
  if (tokens.length === 0) return;

  let cursor: ErrorContainer = target;

  tokens.forEach((token, index) => {
    const isLast = index === tokens.length - 1;
    const nextToken = tokens[index + 1];

    if (isLast) {
      const current = getChild(cursor, token);
      const messages = Array.isArray(current) ? current : [];
      messages.push(message);
      setChild(cursor, token, messages);
      return;
    }

    const current = getChild(cursor, token);
    if (Array.isArray(current) || isRecord(current)) {
      cursor = current;
      return;
    }

    const nextContainer: ErrorContainer =
      typeof nextToken === "number" ? [] : {};
    setChild(cursor, token, nextContainer);
    cursor = nextContainer;
  });
};

export const yupToFieldErrors = (
  error: yup.ValidationError
): FieldErrors => {
  const errors: FieldErrors = {};

  if (error.inner.length > 0) {
    error.inner.forEach((item) => {
      if (item.path && item.message) {
        pushNestedError(errors, item.path, item.message);
      }
    });
    return errors;
  }

  if (error.path && error.message) {
    pushNestedError(errors, error.path, error.message);
  }

  return errors;
};

export interface ValidationResult<T> {
  validatedData: T | null;
  errors: FieldErrors | null;
}

export const validateRawData = async <RawData, T>(
  rawData: RawData,
  validate: (rawData: RawData) => Promise<ValidationResult<T>>,
): Promise<T | ErrorResult<FieldErrors>> => {
  const { validatedData, errors } = await validate(rawData);

  if (errors) {
    return { status: "error", errors };
  }
  if (!validatedData) {
    throw new Error("Validation returned no data");
  }

  return validatedData;
};

export const withValidatedType = <T>(
  result: ValidationResult<unknown>,
): ValidationResult<T> => ({
  errors: result.errors,
  validatedData: result.validatedData as T | null,
});

export const validateWithSchema = async <TSchema extends AnyObjectSchema>(
  schema: TSchema,
  data: AnyObject,
  options: ValidateOptions<AnyObject> = {},
): Promise<ValidationResult<InferType<TSchema>>> => {
  try {
    const validatedData = await schema.validate(data, {
      abortEarly: false,
      stripUnknown: true,
      ...options,
    });
    return { validatedData, errors: null };
  } catch (error: unknown) {
    if (!(error instanceof yup.ValidationError)) throw error;
    return { validatedData: null, errors: yupToFieldErrors(error) };
  }
};

export const isImageFile = (file: unknown): file is File => {
  if (!(file instanceof File)) return false;

  const mimeType = (file.type ?? "").toLowerCase();
  if (mimeType) return mimeType.startsWith("image/");

  const name = (file.name ?? "").toLowerCase();
  return /\.(png|jpe?g|gif|webp|bmp|svg)$/.test(name);
};

export const createImageFileSchema = (maxSizeBytes: number) =>
  yup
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
      `Image file is too large (max ${maxSizeBytes / (1024 * 1024)}MB).`,
      (value) =>
        value == null || (
          value instanceof File
          && value.size <= maxSizeBytes
        ),
    );

export const createRemoveImageSchema = () =>
  yup
    .boolean()
    .transform((_value, originalValue) => {
      const raw = normalizeStringValue(originalValue).toLowerCase();
      return raw === "1" || raw === "true";
    })
    .default(false)
