import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  getNotifications,
  markNotificationAsRead as markNotificationAsReadApi,
} from "../../services/notificationApi";
import type { Notification } from "../../types";

export const fetchNotifications = createAsyncThunk<
  Notification[],
  void,
  { rejectValue: string }
>(
  "notifications/fetchNotifications",
  async (_, { rejectWithValue }) => {
    const response = await getNotifications();

    if (response.status === "error") {
      return rejectWithValue(
        typeof response.message === "string"
          ? response.message
          : "Unable to fetch notifications.",
      );
    }

    return Array.isArray(response.data) ? response.data : [];
  },
);

export const markNotificationAsRead = createAsyncThunk<
  Notification | null,
  number,
  { rejectValue: string }
>(
  "notifications/markNotificationAsRead",
  async (notificationId, { rejectWithValue }) => {
    const response = await markNotificationAsReadApi(notificationId);

    if (response.status === "error") {
      return rejectWithValue(
        typeof response.message === "string"
          ? response.message
          : "Unable to mark notification as read.",
      );
    }

    return response.data ?? null;
  },
);
