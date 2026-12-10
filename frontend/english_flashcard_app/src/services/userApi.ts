import { callApi } from "./apiService";
import type { ApiCallOptions, ApiResp } from "./apiService.types";
import type {
  UpdateProfileRequest,
  UserProfileData,
} from "./userApi.types";

export type {
  UpdateProfileRequest,
  UserProfileData,
} from "./userApi.types";

export const getProfile = async (
  options: ApiCallOptions = {},
): Promise<ApiResp<UserProfileData>> =>
  callApi<UserProfileData>("account/", {
    method: "GET",
    ...options,
  });

export const updateProfile = async (
  data: UpdateProfileRequest,
  options: ApiCallOptions = {},
): Promise<ApiResp<UserProfileData>> =>
  callApi<UserProfileData>("account/", {
    method: "PUT",
    body: JSON.stringify(data),
    ...options,
  });
