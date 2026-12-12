import type { Storage } from "storages";
import type { Token, TokenKey, VerifyCache } from "../types";
import {
  VERIFY_CACHE_KEY,
  TOKEN_KEY,
  REFRESH_TOKEN_KEY,
  TOKEN_VERIFY_EXPIRE,
} from "./constants";

export interface ITokenStorage {
  setRefreshTokenKey(value: TokenKey | null): Promise<void>;
  getRefreshTokenKey(): Promise<TokenKey | null>;
  clearRefreshTokenKey(): Promise<void>;

  setAccessToken(token: Token | null): Promise<void>;
  getAccessToken(): Promise<Token | null>;
  clearAccessToken(): Promise<void>;

  setVerifyCache(
    token: Token | null,
    verified: boolean
  ): Promise<void>;
  getVerifyCache(token: Token | null): Promise<boolean | null>;
  clearVerifyCache(): Promise<void>;
}

export class TokenStorage implements ITokenStorage {
  private storage: Storage;

  constructor(storage: Storage) {
    this.storage = storage;
  }

  async setRefreshTokenKey(value: TokenKey | null): Promise<void> {
    if (value === null) {
      await this.storage.remove(REFRESH_TOKEN_KEY);
    } else {
      await this.storage.set(REFRESH_TOKEN_KEY, value);
    }
  }

  async getRefreshTokenKey(): Promise<TokenKey | null> {
    const v = await this.storage.get<string>(REFRESH_TOKEN_KEY);
    return v ?? null;
  }

  async clearRefreshTokenKey(): Promise<void> {
    await this.storage.remove(REFRESH_TOKEN_KEY);
  }

  async setAccessToken(token: Token | null): Promise<void> {
    if (token === null) {
      await this.storage.remove(TOKEN_KEY);
    } else {
      await this.storage.set<Token>(TOKEN_KEY, token);
    }
  }

  async getAccessToken(): Promise<Token | null> {
    const v = await this.storage.get<Token>(TOKEN_KEY);
    return v ?? null;
  }

  async clearAccessToken(): Promise<void> {
    await this.storage.remove(TOKEN_KEY);
  }

  async getVerifyCache(
    token: Token | null
  ): Promise<boolean | null> {
    const parsed =
      await this.storage.get<VerifyCache>(VERIFY_CACHE_KEY);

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

  async setVerifyCache(
    token: Token | null,
    verified: boolean
  ): Promise<void> {
    const payload: VerifyCache = {
      at: Date.now(),
      verified,
      token,
    };

    await this.storage.set(VERIFY_CACHE_KEY, payload);
  }

  async clearVerifyCache(): Promise<void> {
    await this.storage.remove(VERIFY_CACHE_KEY);
  }
}

export default TokenStorage;
