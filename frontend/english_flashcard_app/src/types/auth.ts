import type { EmptyObject } from "./common";
import type { User } from "./users";
import type { AccessToken } from "./tokens";

export type VerifyToken = EmptyObject;

export type RegisteredUser = Pick<User, "username" | "first_name" | "last_name">;

export type LoginRequest = Pick<User, "username"> & { password: string };

export type RefreshTokenRequest = Pick<AccessToken, "refresh_token_key">;

export interface RevokeTokensRequest {
  permanent: boolean;
}

export type RegisterUserRequest =
  Pick<User, "username" | "first_name" | "last_name">
  & { password: string };
