import * as dashboardApi from "../../services/dashboardApi";
import {
  createThunkWithCallback,
  rejectWithErrorValue,
} from "./commonAction";
import type { ApiErrors, DashboardSummary, TErrorResult } from "../../types";

export const getDashboardSummaryThunk = createThunkWithCallback<
  void,
  DashboardSummary,
  TErrorResult<ApiErrors>
>(
  "dashboard/getSummary",
  async (_, { dispatch, rejectWithValue }) => {
    const response = await dashboardApi.getDashboardSummary();
    if (response.status === "error") {
      return rejectWithErrorValue(
        dispatch,
        rejectWithValue,
        response.errors ?? [],
      );
    }
    if (!response.data) {
      throw new Error("Dashboard summary response has no data");
    }
    return response.data;
  },
);
