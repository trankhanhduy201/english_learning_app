import Cookies from "js-cookie";
import { Storage } from '../interfaces/Storage';

export interface CookieOptions {
  days?: number; // expiration in days
  path?: string;
  secure?: boolean;
}

export class CookieStorage implements Storage {
  private defaultPath = '/';

  get<T = any>(key: string): T | null {
    let raw: string | undefined;
    try {
      raw = Cookies.get(key);
    } catch (error: unknown) {
      console.error("CookieStorage.get failed", error);
      throw error;
    }

    if (raw === undefined) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return (raw as unknown) as T;
    }
  }

  set<T = any>(key: string, value: T, options?: CookieOptions): void {
    try {
      const raw = typeof value === 'string' ? value : JSON.stringify(value);
      const attrs: any = {};
      if (options?.days !== undefined) attrs.expires = options.days;
      attrs.path = options?.path ?? this.defaultPath;
      if (options?.secure) attrs.secure = true;
      Cookies.set(key, String(raw), attrs);
    } catch (error: unknown) {
      console.error("CookieStorage.set failed", error);
      throw error;
    }
  }

  remove(key: string): void {
    try {
      Cookies.remove(key, { path: this.defaultPath });
    } catch (error: unknown) {
      console.error("CookieStorage.remove failed", error);
      throw error;
    }
  }

  clear(): void {
    try {
      const all = Cookies.get();
      for (const name of Object.keys(all)) {
        Cookies.remove(name, { path: this.defaultPath });
      }
    } catch (error: unknown) {
      console.error("CookieStorage.clear failed", error);
      throw error;
    }
  }

  keys(): string[] {
    try {
      const all = Cookies.get();
      return Object.keys(all);
    } catch (error: unknown) {
      console.error("CookieStorage.keys failed", error);
      throw error;
    }
  }
}

export default CookieStorage;
