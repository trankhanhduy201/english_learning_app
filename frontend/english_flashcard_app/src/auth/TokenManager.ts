import * as authApi from "../services/authApi";
import * as jwtUtils from "../utils";
import type { ITokenStorage } from "./TokenStorage";
import type { ApiResp, RefreshToken, VerifyToken, Token, TokenKey } from "../types";
import type { User } from "../types";

export class TokenManager {
  private repo: ITokenStorage;

  constructor(repo: ITokenStorage) {
    this.repo = repo;
  }

  setRefreshTokenKey(key: TokenKey | null): void {
    this.repo.setRefreshTokenKey(key);
  }

  getRefreshTokenKey(): TokenKey | null {
    return this.repo.getRefreshTokenKey();
  }

  clearRefreshTokenKey(): void {
    this.repo.clearRefreshTokenKey();
  }

  setAccessToken(token: Token | null): void {
    this.repo.setAccessToken(token);
  }

  getAccessToken(): Token | null {
    return this.repo.getAccessToken();
  }

  clearAccessToken(): void {
    this.repo.clearAccessToken();
  }

  getVerifyCache(token: Token | null): boolean | null {
    return this.repo.getVerifyCache(token);
  }

  setVerifyCache(
    token: Token | null,
    verified: boolean
  ): boolean | null {
    this.repo.setVerifyCache(token, verified);
    return this.repo.getVerifyCache(token);
  }

  clearVerifyCache(): void {
    this.repo.clearVerifyCache();
  }

  async refreshNewToken(): Promise<Token | false> {
    const refreshTokenKey = this.repo.getRefreshTokenKey();

    if (!refreshTokenKey) {
      this.repo.clearAccessToken();
      return false;
    }

    const resp = (await authApi.refreshToken({
      refresh_token_key: refreshTokenKey,
    })) as ApiResp<RefreshToken>;

    if (resp.status === "error") {
      this.repo.clearAccessToken();
      this.repo.clearRefreshTokenKey();
      return false;
    }

    const accessToken = resp.data?.access;

    if (accessToken) {
      this.repo.setAccessToken(accessToken);
    }

    return accessToken || false;
  }

  async verifyToken(token: Token | null): Promise<boolean> {
    try {
      const cached = this.repo.getVerifyCache(token);

      if (cached !== null) {
        return cached;
      }

      if (token) {
        const resp = (await authApi.verifyToken(token)) as ApiResp<VerifyToken>;

        if (resp.status === "success") {
          this.repo.setVerifyCache(token, true);
          return true;
        }
      }

      const accessToken = await this.refreshNewToken();
      const verified = !!accessToken;

      this.repo.setVerifyCache(
        typeof accessToken === "string" ? accessToken : null,
        verified
      );

      return verified;
    } catch (e) {
      // Log error to aid debugging; return false to indicate not verified
      // eslint-disable-next-line no-console
      console.error("TokenManager.verifyToken error", e);
      return false;
    }
  }

  async localVerifyToken(token?: Token | null): Promise<boolean> {
    if (token && !jwtUtils.checkTokenExpired(token, 120)) {
      return true;
    }

    const accessToken = await this.refreshNewToken();
    return !!accessToken;
  }

  getTokenClaim(token?: Token | null): User | null {
    if (!token) return null;

    const payload = jwtUtils.getTokenPayload(token);

    if (!payload) return null;

    return {
      id: payload.user_id,
      username: payload.username,
      email: payload.email,
      first_name: payload.first_name,
      last_name: payload.last_name,
      full_name: payload.full_name,
      avatar: payload.avatar,
      bio: null,
    };
  }
}

export default TokenManager;