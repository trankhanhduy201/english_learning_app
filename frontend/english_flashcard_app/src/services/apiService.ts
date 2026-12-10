import * as apiConfig from "../configs/apiConfig";
import { getAuthManager } from "auth";
import type { QueryParams } from "../types/common";
import type {
  ApiCallOptions,
  ApiResp,
} from "./apiService.types";

export type {
  ApiStatus,
  ApiErrors,
  ApiResp,
  ApiCallOptions,
} from "./apiService.types";

const API_BASE_URL = apiConfig.API_BASE_URL;

class ApiHttpError extends Error {
  details: unknown;

  constructor(status: number, details: unknown) {
    super(`HTTP error! status: ${status}`);
    this.name = "ApiHttpError";
    this.details = details;
  }
}

const checkStatusNoContent = (status: number): boolean =>
  [204, 304].includes(status);

const buildUrl = (endpoint: string, query: QueryParams): URL => {
  const url = new URL(`${API_BASE_URL}/${endpoint}`);

  Object.entries(query).forEach(([key, value]) => {
    if (value !== null && value !== undefined) {
      url.searchParams.append(key, String(value));
    }
  });

  return url;
};

const isEmptyObject = (value: unknown): boolean =>
  typeof value === "object" && value !== null
    ? Object.keys(value).length === 0
    : true;

export const callApi = async <
  T = unknown,
  TQuery extends QueryParams = QueryParams,
>(
  endpoint: string,
  options: ApiCallOptions<TQuery> = {},
): Promise<ApiResp<T>> => {
  const tokenManager = getAuthManager().getTokenManager();
  const token = await tokenManager.getAccessToken();
  const {
    throwEx = false,
    query = {},
    header,
    ...fetchOptions
  } = options;

  const headers = new Headers(header);
  headers.set("Authorization", `Bearer ${token}`);
  headers.set("Content-Type", "application/json");

  try {
    let dataJson: unknown = {};
    const resp = await fetch(buildUrl(endpoint, query), {
      ...fetchOptions,
      headers,
    });

    const contentType = resp.headers.get("Content-Type");

    if (
      !checkStatusNoContent(resp.status)
      && contentType
      && contentType.includes("application/json")
    ) {
      dataJson = await resp.json();
    }

    if (!resp.ok) {
      if (throwEx || isEmptyObject(dataJson)) {
        throw new ApiHttpError(resp.status, dataJson);
      }
    }

    if (isEmptyObject(dataJson)) {
      return {
        code: resp.status,
        status: "success"
      };
    }

    return dataJson as ApiResp<T>;
  } catch (error: unknown) {
    console.error("API Fetch Error:", error);

    if (!throwEx) {
      const code =
        typeof error === "object"
        && error !== null
        && "code" in error
        && typeof error.code === "number"
          ? error.code
          : 500;

      const message =
        error instanceof Error
          ? error.message
          : "An error occurred while fetching data.";

      return {
        code,
        message,
        status: "error",
      };
    }

    throw error;
  }
};
