import { Storage } from '../interfaces/Storage';

export class LocalStorage implements Storage {
  get<T = any>(key: string): T | null {
    let raw: string | null;
    try {
      raw = window.localStorage.getItem(key);
    } catch (error: unknown) {
      console.error("LocalStorage.get failed", error);
      throw error;
    }

    if (raw === null) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return raw as T;
    }
  }

  set<T = any>(key: string, value: T): void {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error: unknown) {
      console.error("LocalStorage.set failed", error);
      throw error;
    }
  }

  remove(key: string): void {
    try {
      window.localStorage.removeItem(key);
    } catch (error: unknown) {
      console.error("LocalStorage.remove failed", error);
      throw error;
    }
  }

  clear(): void {
    try {
      window.localStorage.clear();
    } catch (error: unknown) {
      console.error("LocalStorage.clear failed", error);
      throw error;
    }
  }

  keys(): string[] {
    try {
      const keys: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k) keys.push(k);
      }
      return keys;
    } catch (error: unknown) {
      console.error("LocalStorage.keys failed", error);
      throw error;
    }
  }
}

export default LocalStorage;
