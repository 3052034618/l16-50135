const DEFAULT_PREFIX = 'tcms_';

export const storage = {
  get<T = any>(key: string, defaultValue?: T, prefix: string = DEFAULT_PREFIX): T | undefined {
    try {
      const fullKey = prefix + key;
      const item = localStorage.getItem(fullKey);
      if (item === null) return defaultValue;
      return JSON.parse(item) as T;
    } catch (error) {
      console.error(`[Storage] Get "${key}" failed:`, error);
      return defaultValue;
    }
  },

  set(key: string, value: any, prefix: string = DEFAULT_PREFIX): boolean {
    try {
      const fullKey = prefix + key;
      localStorage.setItem(fullKey, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`[Storage] Set "${key}" failed:`, error);
      return false;
    }
  },

  remove(key: string, prefix: string = DEFAULT_PREFIX): boolean {
    try {
      const fullKey = prefix + key;
      localStorage.removeItem(fullKey);
      return true;
    } catch (error) {
      console.error(`[Storage] Remove "${key}" failed:`, error);
      return false;
    }
  },

  clear(prefix?: string): boolean {
    try {
      if (prefix) {
        const keysToRemove: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith(prefix)) {
            keysToRemove.push(key);
          }
        }
        keysToRemove.forEach((key) => localStorage.removeItem(key));
      } else {
        localStorage.clear();
      }
      return true;
    } catch (error) {
      console.error('[Storage] Clear failed:', error);
      return false;
    }
  },

  has(key: string, prefix: string = DEFAULT_PREFIX): boolean {
    const fullKey = prefix + key;
    return localStorage.getItem(fullKey) !== null;
  },

  keys(prefix: string = DEFAULT_PREFIX): string[] {
    const result: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(prefix)) {
        result.push(key.slice(prefix.length));
      }
    }
    return result;
  },
};

export const sessionStorage = {
  get<T = any>(key: string, defaultValue?: T): T | undefined {
    try {
      const item = window.sessionStorage.getItem(key);
      if (item === null) return defaultValue;
      return JSON.parse(item) as T;
    } catch (error) {
      console.error(`[SessionStorage] Get "${key}" failed:`, error);
      return defaultValue;
    }
  },

  set(key: string, value: any): boolean {
    try {
      window.sessionStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`[SessionStorage] Set "${key}" failed:`, error);
      return false;
    }
  },

  remove(key: string): boolean {
    try {
      window.sessionStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`[SessionStorage] Remove "${key}" failed:`, error);
      return false;
    }
  },

  clear(): boolean {
    try {
      window.sessionStorage.clear();
      return true;
    } catch (error) {
      console.error('[SessionStorage] Clear failed:', error);
      return false;
    }
  },
};
