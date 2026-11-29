// Order references (Stripe Checkout Session IDs) remembered on this device for
// the "My orders" page. Only IDs are stored; details are always fetched live.

const KEY = "numie-orders";
const MAX = 20;
const EMPTY: string[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedIds: string[] = EMPTY;

export function readOrderIds(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return cachedIds;
  }
  if (raw === cachedRaw) return cachedIds;
  cachedRaw = raw;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cachedIds = Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : EMPTY;
  } catch {
    cachedIds = EMPTY;
  }
  return cachedIds;
}

function write(ids: string[]) {
  try {
    if (ids.length) localStorage.setItem(KEY, JSON.stringify(ids));
    else localStorage.removeItem(KEY);
  } catch {
    cachedRaw = null;
    cachedIds = ids;
  }
  listeners.forEach((l) => l());
}

export function saveOrderId(id: string) {
  const current = readOrderIds();
  if (current[0] === id) return;
  write([id, ...current.filter((x) => x !== id)].slice(0, MAX));
}

export function clearOrderIds() {
  write([]);
}

export function subscribeOrderIds(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => e.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const serverOrderIds = () => EMPTY;
