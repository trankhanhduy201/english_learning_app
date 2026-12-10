import type { EmptyObject } from "../types/common";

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

export interface RegisterUserRequest 
  extends LoginRequest {
  first_name: string;
  last_name: string;
}

// Response data types

export interface AccessTokenData {
  access: string;
  refresh_token_key?: string;
}

export type VerifyTokenData = EmptyObject;

export interface RegisteredUserData {
  username: string;
  first_name: string;
  last_name: string;
}
