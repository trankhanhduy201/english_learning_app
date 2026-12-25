
import type { ErrorData, ErrorResult } from "../types";

export const normalizeStringValue = (value: unknown): string =>
  (value ?? "").toString().trim();

export const isRecord = (
  value: unknown,
): value is Record<string, unknown> =>
  typeof value === "object"
  && value !== null
  && !Array.isArray(value);

export const isErrorResult = (
  value: unknown,
): value is ErrorResult<ErrorData> =>
  typeof value === "object"
  && value !== null
  && "status" in value
  && value.status === "error"
  && "errors" in value
  && (
    typeof value.errors === "string"
    || Array.isArray(value.errors)
    || (typeof value.errors === "object" && value.errors !== null)
  );

export const getErrorFields = (
  value: unknown,
): Record<string, unknown> | null => {
  if (!isErrorResult(value)) {
    return null;
  }

  const { errors } = value;
  return isRecord(errors) ? errors : null;
};

export const getErrorMessages = (value: unknown): string[] => {
  const values = Array.isArray(value) ? value : [value];

  return values.flatMap((item) =>
    typeof item === "string" || typeof item === "number"
      ? [String(item)]
      : [],
  );
};

export const getRandomInt = (
  min: number,
  max: number,
): number => {
  min = Math.ceil(min);
  max = Math.floor(max);

  return Math.floor(
    Math.random() * (max - min + 1) + min
  );
};

export const getRandomIntWithExceptions = (
  min: number,
  max: number,
  exceptions: readonly number[],
): number => {
  min = Math.ceil(min);
  max = Math.floor(max);

  const possibleNumbers: number[] = [];
  for (let value = min; value <= max; value++) {
    if (!exceptions.includes(value)) {
      possibleNumbers.push(value);
    }
  }

  if (possibleNumbers.length === 0) {
    throw new Error("No valid numbers available in the range.");
  }

  const randomIndex = Math.floor(
    Math.random() * possibleNumbers.length,
  );

  return possibleNumbers[randomIndex];
};

export const getNextMaxId = <
  Key extends PropertyKey,
  Item extends Record<Key, number>,
>(
  items: readonly Item[] | null | undefined,
  field: Key,
): number => {
  if (!items || items.length === 0) {
    return 1;
  }

  return Math.max(
    ...items.map((item) => item[field])
  ) + 1;
};

export const parseJson = (
  rawValue: unknown,
  valueOnly = false,
): object | null => {
  if (typeof rawValue !== "string" || rawValue.trim() === "") {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(rawValue);
    if (typeof parsed !== "object" || parsed === null) {
      return null;
    }

    return valueOnly 
      ? Object.values(parsed) 
      : parsed;
  } catch {
    return null;
  }
};

export const generateUniqueId = (): string => {
  if (
    typeof crypto !== "undefined"
    && typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
};
