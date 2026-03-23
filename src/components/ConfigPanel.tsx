"use client";

import { useState, useCallback } from "react";
import { clsx } from "clsx";
import type {
  DebateConfig,
  ModelConfig,
  ModelProvider,
  RolePair,
  ParticipantConfig,
} from "@/lib/types";
import {
  ALL_MODEL_VARIANTS,
  PRESET_ROLES,
  DEFAULT_MAX_ROUNDS,
} from "@/lib/constants";
import { useAccessMode } from "@/contexts/AccessModeContext";
import { ModelSelector } from "./ModelSelector";
import { RolePairSelector } from "./RolePairSelector";

interface ConfigPanelProps {
  onStart: (config: DebateConfig) => void;
  disabled: boolean;
}

// Default selection: first Claude + first ChatGPT variant
const defaultSelected = [
  ALL_MODEL_VARIANTS.find((m) => m.id === "claude-opus-4-6")!,
  ALL_MODEL_VARIANTS.find((m) => m.id === "gpt-5.4")!,
];

export function ConfigPanel({ onStart, disabled }: ConfigPanelProps) {
  const { maxRounds: modeMaxRounds, mode } = useAccessMode();
  const [topic, setTopic] = useState("");
  const [selectedModels, setSelectedModels] = useState<ModelConfig[]>(defaultSelected);
  const [selectedPair, setSelectedPair] = useState<RolePair | null>(
    PRESET_ROLES[0],
  );
  const [maxRounds, setMaxRounds] = useState(DEFAULT_MAX_ROUNDS);
  const [enableSynthesis, setEnableSynthesis] = useState(true);
  const [synthesisModel, setSynthesisModel] =
    useState<ModelProvider>("claude");

  const canStart =
    topic.trim().length > 0 &&
    selectedModels.length >= 2 &&
    selectedPair !== null &&
    !disabled;

  const handleStart = useCallback(() => {
    if (!canStart || !selectedPair) return;

    const participants: ParticipantConfig[] = selectedModels.map(
      (model, i) => ({
        model,
        role: selectedPair.roles[i] || selectedPair.roles[i % selectedPair.roles.length],
      }),
    );

    const config: DebateConfig = {
      topic: topic.trim(),
      participants,
      maxRounds: Math.min(maxRounds, modeMaxRounds),
      enableSynthesis,
      synthesisModel,
    };

    onStart(config);
  }, [
    canStart,
    topic,
    selectedModels,
    selectedPair,
    maxRounds,
    modeMaxRounds,
    enableSynthesis,
    synthesisModel,
    onStart,
  ]);

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Topic */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-[var(--color-text-secondary)]">
          Topic
        </label>
        <textarea
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          disabled={disabled}
          placeholder="What should the models debate? e.g., 'Should startups build with microservices or monoliths?'"
          rows={3}
          className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm text-white placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-claude)] resize-none"
        />
      </div>

      {/* Models */}
      <ModelSelector
        selected={selectedModels}
        onChange={setSelectedModels}
        disabled={disabled}
      />

      {/* Roles */}
      <RolePairSelector
        selectedPair={selectedPair}
        onSelect={setSelectedPair}
        participantCount={selectedModels.length}
        disabled={disabled}
      />

      {/* Rounds */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-[var(--color-text-secondary)]">
          Rounds: {Math.min(maxRounds, modeMaxRounds)}
        </label>
        <input
          type="range"
          min={1}
          max={modeMaxRounds}
          value={Math.min(maxRounds, modeMaxRounds)}
          onChange={(e) => setMaxRounds(Number(e.target.value))}
          disabled={disabled}
          className="w-full accent-[var(--color-claude)]"
        />
      </div>

      {/* Synthesis */}
      <div className="flex items-center justify-between">
        <label className="text-sm text-[var(--color-text-secondary)]">
          Moderator synthesis
        </label>
        <button
          type="button"
          onClick={() => setEnableSynthesis(!enableSynthesis)}
          disabled={disabled}
          className={clsx(
            "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
            enableSynthesis
              ? "bg-[var(--color-claude)]"
              : "bg-[var(--color-border)]",
          )}
        >
          <span
            className={clsx(
              "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
              enableSynthesis ? "translate-x-6" : "translate-x-1",
            )}
          />
        </button>
      </div>

      {enableSynthesis && (
        <div className="space-y-2">
          <label className="text-sm text-[var(--color-text-muted)]">
            Synthesis by
          </label>
          <select
            value={synthesisModel}
            onChange={(e) =>
              setSynthesisModel(e.target.value as ModelProvider)
            }
            disabled={disabled}
            className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm text-white focus:outline-none"
          >
            {/* Show unique providers from selected models */}
            {[...new Set(selectedModels.map((m) => m.provider))].map((p) => {
              const model = selectedModels.find((m) => m.provider === p)!;
              return (
                <option key={p} value={p}>
                  {model.label}
                </option>
              );
            })}
          </select>
        </div>
      )}

      {/* Start Button */}
      <button
        type="button"
        onClick={handleStart}
        disabled={!canStart}
        className={clsx(
          "mt-2 w-full rounded-lg py-3 text-sm font-semibold transition-all",
          canStart
            ? "bg-[var(--color-claude)] text-white hover:opacity-90 cursor-pointer"
            : "bg-[var(--color-border)] text-[var(--color-text-muted)] cursor-not-allowed",
        )}
      >
        Start Debate
      </button>
    </div>
  );
}
