import type { Storage } from "storages";
import type { User } from "../types";
import { USER_INFO_KEY } from "./constants";

export interface IUserStorage {
  setUser(user: User | null): Promise<void>;
  getUser(): Promise<User | null>;
  clearUser(): Promise<void>;
}

export class UserStorage implements IUserStorage {
  private storage: Storage;

  constructor(storage: Storage) {
    this.storage = storage;
  }

  async setUser(user: User | null): Promise<void> {
    if (user === null) {
      await this.storage.remove(USER_INFO_KEY);
      return;
    }

    await this.storage.set<User>(USER_INFO_KEY, user);
  }

  async getUser(): Promise<User | null> {
    const user = await this.storage.get<User>(USER_INFO_KEY);
    return user ?? null;
  }

  async clearUser(): Promise<void> {
    await this.storage.remove(USER_INFO_KEY);
  }
}

export default UserStorage;