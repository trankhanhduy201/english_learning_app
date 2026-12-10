import type { QueryParams } from "../types/common";

export type ApiStatus = "success" | "error";

export type ApiErrors = Record<string, unknown> | unknown[];

export interface ApiPaginationMeta {
  paginations: {
    links: {
      next: string | null;
      previous: string | null;
    };
    page_size: number;
    current_page: number;
    total_pages: number;
    total_items: number;
    has_next: boolean;
    has_previous: boolean;
  };
}

export interface ApiResp<T = unknown> {
  code: number;
  status: ApiStatus;
  message?: string;
  data?: T;
  errors?: ApiErrors;
  meta?: ApiPaginationMeta;
}

export interface ApiCallOptions<TQuery extends QueryParams = QueryParams>
  extends Omit<RequestInit, "headers"> {
  header?: HeadersInit;
  query?: TQuery;
  throwEx?: boolean;
}
