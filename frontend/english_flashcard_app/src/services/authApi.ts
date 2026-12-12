import { callApi } from "./apiService";
import type {
  ApiCallOptions,
  ApiResp,
  LoginRequest,
  AccessToken,
  RefreshToken,
  VerifyToken,
  RefreshTokenRequest,
  RevokeTokensRequest,
  RegisterUserRequest,
  RegisteredUser,
} from "../types";

export const getToken = async (
  data: LoginRequest,
  options: ApiCallOptions = {},
): Promise<ApiResp<AccessToken>> =>
  callApi<AccessToken>("token/", {
    method: "POST",
    body: JSON.stringify(data),
    credentials: "include",
    ...options,
  });

export const verifyToken = async (
  token: string,
  options: ApiCallOptions = {},
): Promise<ApiResp<VerifyToken>> =>
  callApi<VerifyToken>("token/verify", {
    method: "POST",
    body: JSON.stringify({ token }),
    ...options,
  });

export const refreshToken = async (
  data: RefreshTokenRequest,
  options: ApiCallOptions = {},
): Promise<ApiResp<RefreshToken>> =>
  callApi<RefreshToken>("token/refresh", {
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
): Promise<ApiResp<RegisteredUser>> =>
  callApi<RegisteredUser>("account/", {
    method: "POST",
    body: JSON.stringify(data),
    ...options,
  });
