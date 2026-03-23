"use client";

import { clsx } from "clsx";
import type { ModelConfig, ModelProvider } from "@/lib/types";
import { ALL_MODEL_VARIANTS, PROVIDER_LABELS } from "@/lib/constants";
import { useAccessMode } from "@/contexts/AccessModeContext";

interface ModelSelectorProps {
  selected: ModelConfig[];
  onChange: (models: ModelConfig[]) => void;
  disabled?: boolean;
}

export function ModelSelector({
  selected,
  onChange,
  disabled,
}: ModelSelectorProps) {
  const { isModelAvailable, setSettingsOpen } = useAccessMode();

  const isSelected = (model: ModelConfig) =>
    selected.some((s) => s.id === model.id);

  const toggle = (model: ModelConfig) => {
    if (disabled) return;
    if (!isModelAvailable(model.provider)) {
      setSettingsOpen(true);
      return;
    }

    if (isSelected(model)) {
      if (selected.length <= 2) return; // minimum 2
      onChange(selected.filter((s) => s.id !== model.id));
    } else {
      if (selected.length >= 4) return; // maximum 4
      onChange([...selected, model]);
    }
  };

  // Group variants by provider
  const providers = [...new Set(ALL_MODEL_VARIANTS.map((m) => m.provider))] as ModelProvider[];

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-[var(--color-text-secondary)]">
        Models (pick 2-4)
      </label>
      {providers.map((provider) => {
        const variants = ALL_MODEL_VARIANTS.filter((m) => m.provider === provider);
        const available = isModelAvailable(provider);

        return (
          <div key={provider} className="space-y-1.5">
            <span className="text-[10px] font-medium uppercase tracking-wider text-[var(--color-text-muted)]">
              {PROVIDER_LABELS[provider]}
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {variants.map((model) => {
                const sel = isSelected(model);
                return (
                  <button
                    key={model.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => toggle(model)}
                    className={clsx(
                      "flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-all",
                      sel && available
                        ? "border-opacity-60 bg-opacity-10"
                        : !available
                          ? "border-[var(--color-border)] bg-[var(--color-surface)] opacity-30 cursor-pointer"
                          : "border-[var(--color-border)] bg-[var(--color-surface)] opacity-50 hover:opacity-70",
                      disabled && "cursor-not-allowed",
                    )}
                    style={
                      sel && available
                        ? {
                            borderColor: model.color,
                            backgroundColor: `${model.color}15`,
                          }
                        : undefined
                    }
                    title={!available ? "Add API key to unlock" : undefined}
                  >
                    <span
                      className="flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold text-white"
                      style={{ backgroundColor: available ? model.color : "#555" }}
                    >
                      {available ? model.icon : "🔒"}
                    </span>
                    <span className={clsx("truncate", sel && available && "text-white")}>
                      {model.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
