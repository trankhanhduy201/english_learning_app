import type { JwtPayload } from "jwt-decode";
import type { User } from "./users";

export type Token = string;
export type TokenKey = string;

export interface VerifyCache {
  at: number;
  verified: boolean;
  token: Token | null;
}

export interface AccessTokenPayload
  extends JwtPayload,
    Pick<
      User,
      "username" | "email" | "first_name" | "last_name" | "full_name" | "avatar"
    > {
  user_id: number;
  is_staff: boolean;
  token_version: number;
  token_type: "access";
  // [key: string]: unknown;
}

export interface AccessToken {
  access: Token;
  refresh_token_key: TokenKey;
}

export type RefreshToken = Pick<AccessToken, "access">;
