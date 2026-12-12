import { callApi } from "./apiService";
import type {
  ApiCallOptions,
  ApiResp,
  Notification,
} from "../types";

export const getNotifications = async (
  options: ApiCallOptions = {},
): Promise<ApiResp<Notification[]>> =>
  callApi<Notification[]>("notifications/", {
    method: "GET",
    ...options,
  });

export const markNotificationAsRead = async (
  notificationId: number,
  options: ApiCallOptions = {},
): Promise<ApiResp<Notification>> =>
  callApi<Notification>(`notifications/${notificationId}/read`, {
    method: "POST",
    ...options,
  });
