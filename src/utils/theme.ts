export type ColorSchemeOverride = 'light' | 'dark';
export type ColorSchemeContent = 'light dark' | ColorSchemeOverride;

const STORAGE_KEY = 'color-scheme';
const LEGACY_STORAGE_KEY = 'theme';

function isValidOverride(value: string | null): value is ColorSchemeOverride {
  return value === 'light' || value === 'dark';
}

export function getStoredColorScheme(): ColorSchemeOverride | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isValidOverride(stored)) return stored;

    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (isValidOverride(legacy)) {
      localStorage.setItem(STORAGE_KEY, legacy);
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      return legacy;
    }
  } catch {
    // Ignore storage access errors (e.g. blocked site data)
  }
  return null;
}

export function applyColorScheme(override: ColorSchemeOverride | null): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = override ?? 'light dark';
  }
}

export function syncColorSchemeFromStorage(): void {
  applyColorScheme(getStoredColorScheme());
}

export function toggleColorScheme(): void {
  const systemScheme: ColorSchemeOverride = window.matchMedia(
    '(prefers-color-scheme: dark)'
  ).matches
    ? 'dark'
    : 'light';
  const stored = getStoredColorScheme();
  const rendered: ColorSchemeOverride = stored ?? systemScheme;
  const target: ColorSchemeOverride = rendered === 'dark' ? 'light' : 'dark';

  const nextOverride: ColorSchemeOverride | null =
    target === systemScheme ? null : target;

  try {
    if (nextOverride === null) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, nextOverride);
    }
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // Still apply theme to the document even if persistence fails
  }

  applyColorScheme(nextOverride);
}

let listenersInitialized = false;

export function initColorSchemeSync(): void {
  if (listenersInitialized) return;
  listenersInitialized = true;

  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY || event.key === LEGACY_STORAGE_KEY || event.key === null) {
      syncColorSchemeFromStorage();
    }
  });
}
