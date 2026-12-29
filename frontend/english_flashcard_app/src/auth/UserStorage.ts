import type { Storage } from "storages";
import type { User } from "../types";
import { USER_INFO_KEY } from "./constants";

export interface IUserStorage {
  setUser(user: User | null): void;
  getUser(): User | null;
  clearUser(): void;
}

export class UserStorage implements IUserStorage {
  private storage: Storage;

  constructor(storage: Storage) {
    this.storage = storage;
  }

  setUser(user: User | null): void {
    if (user === null) {
      this.storage.remove(USER_INFO_KEY);
      return;
    }

    this.storage.set<User>(USER_INFO_KEY, user);
  }

  getUser(): User | null {
    const user = this.storage.get<User>(USER_INFO_KEY);
    return user ?? null;
  }

  clearUser(): void {
    this.storage.remove(USER_INFO_KEY);
  }
}

export default UserStorage;