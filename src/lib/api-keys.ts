import type { ModelProvider, UserApiKeys, AccessMode } from "./types";

const KEYS_STORAGE_KEY = "debate-engine-api-keys";

export function loadApiKeys(): UserApiKeys {
  if (typeof window === "undefined") return {};
  try {
    const stored = localStorage.getItem(KEYS_STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

export function saveApiKeys(keys: UserApiKeys): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEYS_STORAGE_KEY, JSON.stringify(keys));
}

export function clearApiKeys(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEYS_STORAGE_KEY);
}

export function getAccessMode(keys: UserApiKeys): AccessMode {
  const hasAnyKey = Object.values(keys).some((k) => k && k.trim().length > 0);
  return hasAnyKey ? "byok" : "demo";
}

export function hasKeyForProvider(
  keys: UserApiKeys,
  provider: ModelProvider,
): boolean {
  const keyMap: Record<ModelProvider, keyof UserApiKeys> = {
    claude: "anthropic",
    chatgpt: "openai",
    gemini: "google",
    perplexity: "perplexity",
  };
  const key = keys[keyMap[provider]];
  return !!key && key.trim().length > 0;
}

export function buildApiHeaders(keys: UserApiKeys): Record<string, string> {
  const headers: Record<string, string> = {};
  if (keys.anthropic) headers["X-Anthropic-Key"] = keys.anthropic;
  if (keys.openai) headers["X-OpenAI-Key"] = keys.openai;
  if (keys.google) headers["X-Google-Key"] = keys.google;
  if (keys.perplexity) headers["X-Perplexity-Key"] = keys.perplexity;
  return headers;
}
