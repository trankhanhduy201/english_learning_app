import { callApi } from "./apiService";
import type { ApiCallOptions, ApiResp } from "./apiService.types";
import type {
  LoginRequest,
  AccessTokenData,
  VerifyTokenData,
  RefreshTokenRequest,
  RevokeTokensRequest,
  RegisterUserRequest,
  RegisteredUserData,
} from "./authApi.types";

export type {
  LoginRequest,
  AccessTokenData,
  VerifyTokenData,
  RefreshTokenRequest,
  RevokeTokensRequest,
  RegisterUserRequest,
  RegisteredUserData,
} from "./authApi.types";

export const getToken = async (
  data: LoginRequest,
  options: ApiCallOptions = {},
): Promise<ApiResp<AccessTokenData>> =>
  callApi<AccessTokenData>("token/", {
    method: "POST",
    body: JSON.stringify(data),
    credentials: "include",
    ...options,
  });

export const verifyToken = async (
  token: string,
  options: ApiCallOptions = {},
): Promise<ApiResp<VerifyTokenData>> =>
  callApi<VerifyTokenData>("token/verify", {
    method: "POST",
    body: JSON.stringify({ token }),
    ...options,
  });

export const refreshToken = async (
  data: RefreshTokenRequest,
  options: ApiCallOptions = {},
): Promise<ApiResp<AccessTokenData>> =>
  callApi<AccessTokenData>("token/refresh", {
    method: "POST",
    body: JSON.stringify(data),
    credentials: "include",
    ...options,
  });

export const revokeTokens = async (
  data: RevokeTokensRequest,
  options: ApiCallOptions = {},
): Promise<ApiResp<void>> =>
  callApi<void>("token/revoke", {
    method: "POST",
    body: JSON.stringify(data),
    credentials: "include",
    ...options,
  });

export const registerUser = async (
  data: RegisterUserRequest,
  options: ApiCallOptions = {},
): Promise<ApiResp<RegisteredUserData>> =>
  callApi<RegisteredUserData>("account/", {
    method: "POST",
    body: JSON.stringify(data),
    ...options,
  });
