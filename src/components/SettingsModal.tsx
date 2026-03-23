"use client";

import { useState, useCallback } from "react";
import { clsx } from "clsx";
import type { ModelProvider } from "@/lib/types";
import { MODELS, API_KEY_LINKS } from "@/lib/constants";
import { useAccessMode } from "@/contexts/AccessModeContext";

const PROVIDERS: { provider: ModelProvider; keyField: "anthropic" | "openai" | "google" | "perplexity" }[] = [
  { provider: "claude", keyField: "anthropic" },
  { provider: "chatgpt", keyField: "openai" },
  { provider: "gemini", keyField: "google" },
  { provider: "perplexity", keyField: "perplexity" },
];

type ValidationState = "idle" | "testing" | "valid" | "invalid";

export function SettingsModal() {
  const { userKeys, updateKey, clearKeys, settingsOpen, setSettingsOpen } = useAccessMode();
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  const [validationState, setValidationState] = useState<Record<string, ValidationState>>({});
  const [validationError, setValidationError] = useState<Record<string, string>>({});

  const toggleShow = (provider: string) => {
    setShowKeys((prev) => ({ ...prev, [provider]: !prev[provider] }));
  };

  const testKey = useCallback(async (provider: ModelProvider, keyField: string) => {
    const key = userKeys[keyField as keyof typeof userKeys];
    if (!key) return;

    setValidationState((prev) => ({ ...prev, [provider]: "testing" }));
    setValidationError((prev) => ({ ...prev, [provider]: "" }));

    try {
      const res = await fetch("/api/keys/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, key }),
      });
      const data = await res.json();
      setValidationState((prev) => ({
        ...prev,
        [provider]: data.valid ? "valid" : "invalid",
      }));
      if (!data.valid && data.error) {
        setValidationError((prev) => ({ ...prev, [provider]: data.error }));
      }
    } catch {
      setValidationState((prev) => ({ ...prev, [provider]: "invalid" }));
      setValidationError((prev) => ({ ...prev, [provider]: "Network error" }));
    }
  }, [userKeys]);

  if (!settingsOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => setSettingsOpen(false)}
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-background)] px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-white">API Keys</h2>
            <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
              Add your keys to unlock all models and features. Keys are stored in your browser only.
            </p>
          </div>
          <button
            onClick={() => setSettingsOpen(false)}
            className="text-[var(--color-text-muted)] hover:text-white text-xl leading-none"
          >
            ✕
          </button>
        </div>

        {/* Provider sections */}
        <div className="p-6 space-y-6">
          {PROVIDERS.map(({ provider, keyField }) => {
            const model = MODELS[provider];
            const info = API_KEY_LINKS[provider];
            const currentKey = userKeys[keyField] || "";
            const state = validationState[provider] || "idle";
            const error = validationError[provider] || "";

            return (
              <div key={provider} className="space-y-3">
                {/* Provider header */}
                <div className="flex items-center gap-2">
                  <span
                    className="flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold text-white"
                    style={{ backgroundColor: model.color }}
                  >
                    {model.icon}
                  </span>
                  <span className="text-sm font-semibold text-white">
                    {model.label}
                  </span>
                  {state === "valid" && (
                    <span className="text-xs text-green-400">✓ Valid</span>
                  )}
                  {state === "invalid" && (
                    <span className="text-xs text-red-400">✗ Invalid</span>
                  )}
                </div>

                {/* Key input */}
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type={showKeys[provider] ? "text" : "password"}
                      value={currentKey}
                      onChange={(e) => {
                        updateKey(provider, e.target.value);
                        setValidationState((prev) => ({ ...prev, [provider]: "idle" }));
                      }}
                      placeholder={`Paste your ${info.name} key...`}
                      className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 pr-10 text-sm text-white placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-claude)]"
                    />
                    <button
                      type="button"
                      onClick={() => toggleShow(provider)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-[var(--color-text-muted)] hover:text-white"
                    >
                      {showKeys[provider] ? "Hide" : "Show"}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => testKey(provider, keyField)}
                    disabled={!currentKey || state === "testing"}
                    className={clsx(
                      "rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap",
                      currentKey
                        ? "border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]"
                        : "border-[var(--color-border)] text-[var(--color-text-muted)] cursor-not-allowed",
                    )}
                  >
                    {state === "testing" ? "Testing..." : "Test Key"}
                  </button>
                </div>

                {/* Error message */}
                {state === "invalid" && error && (
                  <p className="text-xs text-red-400">{error}</p>
                )}

                {/* Setup steps */}
                <div className="text-xs text-[var(--color-text-muted)] space-y-1">
                  {info.steps.map((step, i) => (
                    <div key={i} className="flex gap-1.5">
                      <span className="text-[var(--color-text-muted)]">{i + 1}.</span>
                      <span>{step}</span>
                    </div>
                  ))}
                  <a
                    href={info.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--color-claude)] hover:underline mt-1"
                  >
                    Get API Key →
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 border-t border-[var(--color-border)] bg-[var(--color-background)] px-6 py-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              clearKeys();
              setValidationState({});
            }}
            className="text-xs text-red-400 hover:text-red-300"
          >
            Clear All Keys
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(false)}
            className="rounded-lg bg-[var(--color-claude)] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
