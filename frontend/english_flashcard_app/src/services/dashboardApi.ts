import { callApi } from "./apiService";
import type { ApiCallOptions, ApiResp } from "./apiService.types";
import type {
  DashboardSummaryData,
} from "./dashboardApi.types";

export type {
  DashboardSummaryData,
} from "./dashboardApi.types";

export const getDashboardSummary = async (
  options: ApiCallOptions = {},
): Promise<ApiResp<DashboardSummaryData>> =>
  callApi<DashboardSummaryData>("dashboard/summary/", {
    method: "GET",
    ...options,
  });
