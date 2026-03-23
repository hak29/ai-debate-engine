"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import type { AccessMode, ModelConfig, ModelProvider, UserApiKeys } from "@/lib/types";
import { ALL_MODEL_VARIANTS, DEMO_MODEL_VARIANTS, DEMO_ALLOWED_PROVIDERS, DEMO_MAX_ROUNDS, MAX_ROUNDS_LIMIT } from "@/lib/constants";
import { loadApiKeys, saveApiKeys, clearApiKeys as clearStoredKeys, getAccessMode, hasKeyForProvider } from "@/lib/api-keys";

interface AccessModeState {
  mode: AccessMode;
  userKeys: UserApiKeys;
  setUserKeys: (keys: UserApiKeys) => void;
  updateKey: (provider: ModelProvider, key: string) => void;
  clearKeys: () => void;
  availableModels: ModelConfig[];
  maxRounds: number;
  canUseCustomRoles: boolean;
  isModelAvailable: (provider: ModelProvider) => boolean;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
}

const AccessModeContext = createContext<AccessModeState | null>(null);

export function AccessModeProvider({ children }: { children: ReactNode }) {
  const [userKeys, setUserKeysState] = useState<UserApiKeys>({});
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Load keys from localStorage on mount
  useEffect(() => {
    const stored = loadApiKeys();
    setUserKeysState(stored);
    setLoaded(true);
  }, []);

  const mode = useMemo(() => getAccessMode(userKeys), [userKeys]);

  const setUserKeys = useCallback((keys: UserApiKeys) => {
    setUserKeysState(keys);
    saveApiKeys(keys);
  }, []);

  const updateKey = useCallback((provider: ModelProvider, key: string) => {
    const keyMap: Record<ModelProvider, keyof UserApiKeys> = {
      claude: "anthropic",
      chatgpt: "openai",
      gemini: "google",
      perplexity: "perplexity",
    };
    setUserKeysState((prev) => {
      const updated = { ...prev, [keyMap[provider]]: key || undefined };
      // Remove empty keys
      if (!key) delete updated[keyMap[provider]];
      saveApiKeys(updated);
      return updated;
    });
  }, []);

  const clearKeys = useCallback(() => {
    setUserKeysState({});
    clearStoredKeys();
  }, []);

  const isModelAvailable = useCallback(
    (provider: ModelProvider) => {
      if (mode === "demo") {
        return DEMO_ALLOWED_PROVIDERS.includes(provider);
      }
      // In BYOK mode, model is available if user has the key for it
      return hasKeyForProvider(userKeys, provider);
    },
    [mode, userKeys],
  );

  const availableModels = useMemo(() => {
    if (mode === "demo") {
      return DEMO_MODEL_VARIANTS;
    }
    return ALL_MODEL_VARIANTS.filter((m) => hasKeyForProvider(userKeys, m.provider));
  }, [mode, userKeys]);

  const maxRounds = mode === "demo" ? DEMO_MAX_ROUNDS : MAX_ROUNDS_LIMIT;
  const canUseCustomRoles = mode === "byok";

  const value = useMemo(
    () => ({
      mode,
      userKeys,
      setUserKeys,
      updateKey,
      clearKeys,
      availableModels,
      maxRounds,
      canUseCustomRoles,
      isModelAvailable,
      settingsOpen,
      setSettingsOpen,
    }),
    [mode, userKeys, setUserKeys, updateKey, clearKeys, availableModels, maxRounds, canUseCustomRoles, isModelAvailable, settingsOpen],
  );

  // Don't render until keys are loaded from localStorage (prevents flash)
  if (!loaded) return null;

  return (
    <AccessModeContext.Provider value={value}>
      {children}
    </AccessModeContext.Provider>
  );
}

export function useAccessMode() {
  const ctx = useContext(AccessModeContext);
  if (!ctx) throw new Error("useAccessMode must be inside AccessModeProvider");
  return ctx;
}
