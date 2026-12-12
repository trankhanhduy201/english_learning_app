import { callApi } from "./apiService";
import type {
  ApiCallOptions,
  ApiResp,
  DashboardSummary,
} from "../types";

export const getDashboardSummary = async (
  options: ApiCallOptions = {},
): Promise<ApiResp<DashboardSummary>> =>
  callApi<DashboardSummary>("dashboard/summary/", {
    method: "GET",
    ...options,
  });
