export interface Storage {
  get<T = any>(key: string): T | null;
  set<T = any>(key: string, value: T, options?: Record<string, any>): void;
  remove(key: string): void;
  clear(): void;
  keys(): string[];
}

export type StorageType = 'local' | 'session' | 'cookie';
