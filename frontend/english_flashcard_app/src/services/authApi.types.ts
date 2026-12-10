import type { EmptyObject, NameFields } from "../types/common";

// Request types

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RefreshTokenRequest {
  refresh_token_key: string;
}

export interface RevokeTokensRequest {
  permanent: boolean;
}

export type RegisterUserRequest = LoginRequest & NameFields;

// Response data types

export interface AccessTokenData {
  access: string;
  refresh_token_key?: string;
}

export type VerifyTokenData = EmptyObject;

export type RegisteredUserData = Omit<LoginRequest, 'password'> & NameFields;
