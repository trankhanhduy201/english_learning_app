import { Storage, StorageType } from './interfaces/Storage';
import LocalStorage from './implementations/LocalStorage';
import SessionStorage from './implementations/SessionStorage';
import CookieStorage, { CookieOptions } from './implementations/CookieStorage';

export interface FactoryOptions {
  // cookie-specific options
  cookieOptions?: CookieOptions;
}

const storageInstances: Partial<Record<StorageType, Storage>> = {};

export function createStorage(type: StorageType, options?: FactoryOptions): Storage {
  const cachedStorage = storageInstances[type];
  if (cachedStorage) return cachedStorage;

  let storage: Storage;
  switch (type) {
    case 'local':
      storage = new LocalStorage();
      break;
    case 'session':
      storage = new SessionStorage();
      break;
    case 'cookie':
      storage = new CookieStorage();
      break;
    default:
      storage = new LocalStorage();
  }

  storageInstances[type] = storage;
  return storage;
}

export default createStorage;
