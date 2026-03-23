"use client";

import { useState } from "react";
import { clsx } from "clsx";
import type { RolePair, RoleDefinition } from "@/lib/types";
import { PRESET_ROLES } from "@/lib/constants";

interface RolePairSelectorProps {
  selectedPair: RolePair | null;
  onSelect: (pair: RolePair) => void;
  participantCount: number;
  disabled?: boolean;
}

export function RolePairSelector({
  selectedPair,
  onSelect,
  participantCount,
  disabled,
}: RolePairSelectorProps) {
  const [mode, setMode] = useState<"preset" | "custom">("preset");
  const [customRoles, setCustomRoles] = useState<RoleDefinition[]>([
    { name: "Role A", systemPrompt: "" },
    { name: "Role B", systemPrompt: "" },
  ]);

  // Keep custom roles in sync with participant count
  const syncCustomRoles = (count: number) => {
    const roles = [...customRoles];
    while (roles.length < count) {
      roles.push({
        name: `Role ${String.fromCharCode(65 + roles.length)}`,
        systemPrompt: "",
      });
    }
    return roles.slice(0, count);
  };

  const handlePresetSelect = (pair: RolePair) => {
    if (disabled) return;
    // Trim roles to match participant count
    const trimmedPair: RolePair = {
      ...pair,
      roles: pair.roles.slice(0, participantCount),
    };
    onSelect(trimmedPair);
  };

  const handleCustomUpdate = (
    index: number,
    field: "name" | "systemPrompt",
    value: string,
  ) => {
    const roles = syncCustomRoles(participantCount);
    roles[index] = { ...roles[index], [field]: value };
    setCustomRoles(roles);
    onSelect({
      id: "custom",
      label: "Custom",
      roles,
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-[var(--color-text-secondary)]">
          Roles
        </label>
        <div className="flex rounded-lg border border-[var(--color-border)] overflow-hidden">
          <button
            type="button"
            className={clsx(
              "px-3 py-1 text-xs transition-colors",
              mode === "preset"
                ? "bg-[var(--color-surface-hover)] text-white"
                : "text-[var(--color-text-muted)]",
            )}
            onClick={() => setMode("preset")}
            disabled={disabled}
          >
            Presets
          </button>
          <button
            type="button"
            className={clsx(
              "px-3 py-1 text-xs transition-colors",
              mode === "custom"
                ? "bg-[var(--color-surface-hover)] text-white"
                : "text-[var(--color-text-muted)]",
            )}
            onClick={() => setMode("custom")}
            disabled={disabled}
          >
            Custom
          </button>
        </div>
      </div>

      {mode === "preset" ? (
        <div className="space-y-1.5 max-h-48 overflow-y-auto">
          {PRESET_ROLES.map((pair) => (
            <button
              key={pair.id}
              type="button"
              disabled={disabled}
              onClick={() => handlePresetSelect(pair)}
              className={clsx(
                "w-full text-left rounded-lg border px-3 py-2 text-sm transition-all",
                selectedPair?.id === pair.id
                  ? "border-[var(--color-claude)] bg-[var(--color-claude)]/10 text-white"
                  : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]",
                disabled && "cursor-not-allowed",
              )}
            >
              <div className="font-medium">{pair.label}</div>
              <div className="text-xs text-[var(--color-text-muted)] mt-0.5">
                {pair.roles
                  .slice(0, participantCount)
                  .map((r) => r.name)
                  .join(" / ")}
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {syncCustomRoles(participantCount).map((role, i) => (
            <div
              key={i}
              className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3 space-y-2"
            >
              <input
                type="text"
                value={role.name}
                onChange={(e) => handleCustomUpdate(i, "name", e.target.value)}
                disabled={disabled}
                placeholder={`Role name ${i + 1}`}
                className="w-full bg-transparent border-b border-[var(--color-border)] pb-1 text-sm text-white focus:outline-none focus:border-[var(--color-claude)]"
              />
              <textarea
                value={role.systemPrompt}
                onChange={(e) =>
                  handleCustomUpdate(i, "systemPrompt", e.target.value)
                }
                disabled={disabled}
                placeholder="System prompt for this role..."
                rows={2}
                className="w-full bg-transparent text-xs text-[var(--color-text-secondary)] resize-none focus:outline-none placeholder-[var(--color-text-muted)]"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
