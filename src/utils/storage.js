export const APP_STATE_VERSION = 1;
export const STORAGE_KEY = "vending-one-state";

export function loadState(factory) {
  if (typeof window === "undefined") {
    return factory();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return factory();
    }

    const parsed = JSON.parse(raw);

    if (!parsed || parsed.version !== APP_STATE_VERSION) {
      return factory();
    }

    return parsed;
  } catch (error) {
    console.warn("Holatni yuklashda xatolik:", error);
    return factory();
  }
}

export function saveState(state) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("Holatni saqlashda xatolik:", error);
  }
}

export function clearState() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(STORAGE_KEY);
}
