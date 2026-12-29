import type { Storage } from "storages";
import type { Token, TokenKey, VerifyCache } from "../types";
import {
  VERIFY_CACHE_KEY,
  TOKEN_KEY,
  REFRESH_TOKEN_KEY,
  TOKEN_VERIFY_EXPIRE,
} from "./constants";

export interface ITokenStorage {
  setRefreshTokenKey(value: TokenKey | null): void;
  getRefreshTokenKey(): TokenKey | null;
  clearRefreshTokenKey(): void;

  setAccessToken(token: Token | null): void;
  getAccessToken(): Token | null;
  clearAccessToken(): void;

  setVerifyCache(
    token: Token | null,
    verified: boolean
  ): void;
  getVerifyCache(token: Token | null): boolean | null;
  clearVerifyCache(): void;
}

export class TokenStorage implements ITokenStorage {
  private storage: Storage;

  constructor(storage: Storage) {
    this.storage = storage;
  }

  setRefreshTokenKey(value: TokenKey | null): void {
    if (value === null) {
      this.storage.remove(REFRESH_TOKEN_KEY);
    } else {
      this.storage.set(REFRESH_TOKEN_KEY, value);
    }
  }

  getRefreshTokenKey(): TokenKey | null {
    const v = this.storage.get<string>(REFRESH_TOKEN_KEY);
    return v ?? null;
  }

  clearRefreshTokenKey(): void {
    this.storage.remove(REFRESH_TOKEN_KEY);
  }

  setAccessToken(token: Token | null): void {
    if (token === null) {
      this.storage.remove(TOKEN_KEY);
    } else {
      this.storage.set<Token>(TOKEN_KEY, token);
    }
  }

  getAccessToken(): Token | null {
    const v = this.storage.get<Token>(TOKEN_KEY);
    return v ?? null;
  }

  clearAccessToken(): void {
    this.storage.remove(TOKEN_KEY);
  }

  getVerifyCache(
    token: Token | null
  ): boolean | null {
    const parsed = this.storage.get<VerifyCache>(VERIFY_CACHE_KEY);

    if (!parsed) return null;

    if (
      parsed.at &&
      parsed.token === token &&
      Date.now() - parsed.at < TOKEN_VERIFY_EXPIRE
    ) {
      return parsed.verified;
    }

    return null;
  }

  setVerifyCache(
    token: Token | null,
    verified: boolean
  ): void {
    const payload: VerifyCache = {
      at: Date.now(),
      verified,
      token,
    };

    this.storage.set(VERIFY_CACHE_KEY, payload);
  }

  clearVerifyCache(): void {
    this.storage.remove(VERIFY_CACHE_KEY);
  }
}

export default TokenStorage;
