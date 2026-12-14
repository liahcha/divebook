import { DEFAULT_USER_DIVE_SETTINGS, type UserDiveSettings } from '@divebook/domain';

function storageKey(userId: string): string {
  return `divebook_settings_v1_${userId}`;
}

export function loadUserDiveSettings(userId: string): UserDiveSettings {
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) return structuredClone(DEFAULT_USER_DIVE_SETTINGS);
    const parsed = JSON.parse(raw) as Partial<UserDiveSettings>;
    return {
      defaults: { ...DEFAULT_USER_DIVE_SETTINGS.defaults, ...(parsed.defaults ?? {}) },
      computer: { ...DEFAULT_USER_DIVE_SETTINGS.computer, ...(parsed.computer ?? {}) },
    };
  } catch {
    return structuredClone(DEFAULT_USER_DIVE_SETTINGS);
  }
}

export function saveUserDiveSettings(userId: string, settings: UserDiveSettings): void {
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}
