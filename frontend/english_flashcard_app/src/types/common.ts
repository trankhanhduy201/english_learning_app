import type { ApiPaginationMeta } from "./api";

export type EmptyObject = Record<string, never>;
export type EmptyArray = readonly never[];
export type HttpMethod = "delete" | "post" | "put" | "patch"
export type QueryParams = Record<string, string | number | boolean | null | undefined>;
export type LanguageCode = "en" | "vn" | "ja";

export type ResultStatus = "success" | "error";
export type ErrorData = Record<string, unknown> | unknown[] | string;

export type SuccessResult<T = void> = {
  status: "success";
} & ([T] extends [void] ? {} : { data: T });

export type ErrorResult<T = void> = {
  status: "error";
} & ([T] extends [void] ? {} : { errors: T });

export interface PaginationResult<T> {
  items: T[];
  pagination: ApiPaginationMeta["paginations"] | null;
}