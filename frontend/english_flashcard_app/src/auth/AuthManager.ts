import { createStorage } from "../storages";
import TokenManager from "./TokenManager";
import TokenStorage from "./TokenStorage";
import UserManager from "./UserManager";
import UserStorage from "./UserStorage";
import type { Token, TokenKey } from "../types";
import type { User } from "../types";

export class AuthManager {
  private tokenManager: TokenManager | null = null;
  private userManager: UserManager | null = null;

  getTokenManager(): TokenManager {
    if (!this.tokenManager) {
      const storage = createStorage("local");
      const tokenStorage = new TokenStorage(storage);
      this.tokenManager = new TokenManager(tokenStorage);
    }

    return this.tokenManager;
  }

  getUserManager(): UserManager {
    if (!this.userManager) {
      const storage = createStorage("local");
      const userStorage = new UserStorage(storage);
      this.userManager = new UserManager(userStorage);
    }

    return this.userManager;
  }

  login(
    accessToken: Token | null,
    refreshTokenKey: TokenKey | null,
  ): User | null {
    const tokenManager = this.getTokenManager();
    const userManager = this.getUserManager();
    const userInfo = tokenManager.getTokenClaim(accessToken);

    if (!userInfo) {
      return null;
    }

    tokenManager.setAccessToken(accessToken);
    tokenManager.setRefreshTokenKey(refreshTokenKey);
    tokenManager.setVerifyCache(accessToken, true);
    userManager.setUser(userInfo);

    return userInfo;
  }

  logout(): void {
    const tokenManager = this.getTokenManager();
    const userManager = this.getUserManager();

    tokenManager.clearAccessToken();
    tokenManager.clearRefreshTokenKey();
    tokenManager.clearVerifyCache();
    userManager.clearUser();
  }
}

export default AuthManager;