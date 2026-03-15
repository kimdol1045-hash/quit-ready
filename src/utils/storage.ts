const KEYS = {
  CHECKLIST: 'quitready:checklist',
  SEVERANCE_HISTORY: 'quitready:severance',
  QUIT_DATE: 'quitready:quitDate',
} as const;

type NativeStorageModule = {
  Storage?: {
    getItem: (key: string) => Promise<string | null>;
    setItem: (key: string, value: string) => Promise<void>;
    removeItem: (key: string) => Promise<void>;
    clearItems: () => Promise<void>;
  };
};

let nativeStorage: NativeStorageModule['Storage'] | null = null;

async function loadNativeStorage(): Promise<void> {
  try {
    const mod = (await import('@apps-in-toss/web-framework')) as NativeStorageModule;
    if (mod.Storage && typeof mod.Storage.getItem === 'function') {
      nativeStorage = mod.Storage;
    }
  } catch {
    // Not in Toss environment
  }
}

async function storageGet(key: string): Promise<string | null> {
  if (nativeStorage) {
    try {
      return await Promise.race([
        nativeStorage.getItem(key),
        new Promise<string | null>((_, reject) =>
          setTimeout(() => reject(new Error('timeout')), 1000)
        ),
      ]);
    } catch {
      // fallback
    }
  }
  return localStorage.getItem(key);
}

async function storageSet(key: string, value: string): Promise<void> {
  localStorage.setItem(key, value);
  if (nativeStorage) {
    try {
      await Promise.race([
        nativeStorage.setItem(key, value),
        new Promise<void>((_, reject) =>
          setTimeout(() => reject(new Error('timeout')), 1000)
        ),
      ]);
    } catch {
      // Already in localStorage
    }
  }
}

async function init(): Promise<void> {
  await loadNativeStorage();
}

async function getChecklist(): Promise<Record<string, boolean>> {
  const raw = await storageGet(KEYS.CHECKLIST);
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, boolean>;
  } catch {
    return {};
  }
}

async function setChecklist(data: Record<string, boolean>): Promise<void> {
  await storageSet(KEYS.CHECKLIST, JSON.stringify(data));
}

async function getQuitDate(): Promise<string | null> {
  return storageGet(KEYS.QUIT_DATE);
}

async function setQuitDate(date: string): Promise<void> {
  await storageSet(KEYS.QUIT_DATE, date);
}

export const storage = {
  init,
  getChecklist,
  setChecklist,
  getQuitDate,
  setQuitDate,
};
