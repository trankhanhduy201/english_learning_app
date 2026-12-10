import { callApi } from "./apiService";
import type { ApiCallOptions, ApiResp } from "./apiService.types";
import type {
  NotificationData,
} from "./notificationApi.types";

export type {
  NotificationData,
} from "./notificationApi.types";

export const getNotifications = async (
  options: ApiCallOptions = {},
): Promise<ApiResp<NotificationData[]>> =>
  callApi<NotificationData[]>("notifications/", {
    method: "GET",
    ...options,
  });

export const markNotificationAsRead = async (
  notificationId: number,
  options: ApiCallOptions = {},
): Promise<ApiResp<NotificationData>> =>
  callApi<NotificationData>(`notifications/${notificationId}/read`, {
    method: "POST",
    ...options,
  });
