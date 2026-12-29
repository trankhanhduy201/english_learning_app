import { Storage } from '../interfaces/Storage';

export class SessionStorage implements Storage {
  get<T = any>(key: string): T | null {
    let raw: string | null;
    try {
      raw = window.sessionStorage.getItem(key);
    } catch (error: unknown) {
      console.error("SessionStorage.get failed", error);
      throw error;
    }

    if (raw === null) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  set<T = any>(key: string, value: T): void {
    try {
      window.sessionStorage.setItem(key, JSON.stringify(value));
    } catch (error: unknown) {
      console.error("SessionStorage.set failed", error);
      throw error;
    }
  }

  remove(key: string): void {
    try {
      window.sessionStorage.removeItem(key);
    } catch (error: unknown) {
      console.error("SessionStorage.remove failed", error);
      throw error;
    }
  }

  clear(): void {
    try {
      window.sessionStorage.clear();
    } catch (error: unknown) {
      console.error("SessionStorage.clear failed", error);
      throw error;
    }
  }

  keys(): string[] {
    try {
      const keys: string[] = [];
      for (let i = 0; i < window.sessionStorage.length; i++) {
        const k = window.sessionStorage.key(i);
        if (k) keys.push(k);
      }
      return keys;
    } catch (error: unknown) {
      console.error("SessionStorage.keys failed", error);
      throw error;
    }
  }
}

export default SessionStorage;
