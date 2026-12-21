import store from "../../stores/store";
import type { LoaderFunctionArgs } from "react-router-dom";
import { getDashboardSummaryThunk } from "../../stores/actions/dashboardAction";
import type { DashboardSummary } from "../../types";

export const getDashboardSummaryLoader = async (
  _args: LoaderFunctionArgs,
): Promise<{ dashboardSummaryPromise: Promise<DashboardSummary> }> => {
  try {
    const dashboardSummaryPromise = store
      .dispatch(getDashboardSummaryThunk())
      .unwrap();
    return { dashboardSummaryPromise };
  } catch (error: unknown) {
    throw new Response("", { status: 400 });
  }
};
