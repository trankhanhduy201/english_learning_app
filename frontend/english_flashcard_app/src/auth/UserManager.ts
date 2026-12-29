import type { IUserStorage } from "./UserStorage";
import type { User } from "../types";

export class UserManager {
  private repo: IUserStorage;

  constructor(repo: IUserStorage) {
    this.repo = repo;
  }

  setUser(user: User | null): void {
    this.repo.setUser(user);
  }

  getUser(): User | null {
    return this.repo.getUser();
  }

  clearUser(): void {
    this.repo.clearUser();
  }
}

export default UserManager;