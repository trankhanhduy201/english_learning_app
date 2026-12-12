import { callApi } from "./apiService";
import type {
  ApiCallOptions,
  ApiResp,
  UpdateProfileRequest,
  UserProfile,
} from "../types";

export const getProfile = async (
  options: ApiCallOptions = {},
): Promise<ApiResp<UserProfile>> =>
  callApi<UserProfile>("account/", {
    method: "GET",
    ...options,
  });

export const updateProfile = async (
  data: UpdateProfileRequest,
  options: ApiCallOptions = {},
): Promise<ApiResp<UserProfile>> =>
  callApi<UserProfile>("account/", {
    method: "PUT",
    body: JSON.stringify(data),
    ...options,
  });
