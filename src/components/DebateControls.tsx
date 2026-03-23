"use client";

import { clsx } from "clsx";
import type { DebateStatus, DebateSession } from "@/lib/types";
import { exportAsMarkdown } from "@/lib/storage";

interface DebateControlsProps {
  status: DebateStatus;
  currentRound: number;
  maxRounds: number;
  onStop: () => void;
  onReset: () => void;
  messages: { content: string }[];
  session: DebateSession | null;
}

export function DebateControls({
  status,
  currentRound,
  maxRounds,
  onStop,
  onReset,
  session,
}: DebateControlsProps) {
  const isRunning = status === "running";
  const isDone =
    status === "completed" || status === "stopped" || status === "error";

  const handleExport = () => {
    if (!session) return;
    const md = exportAsMarkdown(session);
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `debate-${session.id.slice(0, 8)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="border-t border-[var(--color-border)] px-4 py-3">
      <div className="flex items-center gap-2 max-w-3xl mx-auto">
      {/* Status */}
      <div className="flex items-center gap-2 flex-1">
        {isRunning && (
          <>
            <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-[var(--color-text-muted)]">
              Round {currentRound}/{maxRounds}
            </span>
          </>
        )}
        {isDone && (
          <span className="text-xs text-[var(--color-text-muted)]">
            {status === "completed"
              ? "Done"
              : status === "stopped"
                ? "Stopped"
                : "Error"}
          </span>
        )}
      </div>

      {/* Actions */}
      {isRunning && (
        <button
          type="button"
          onClick={onStop}
          className="rounded-full border border-red-500/30 bg-red-500/10 px-4 py-1.5 text-xs text-red-400 hover:bg-red-500/20 transition-colors"
        >
          Stop
        </button>
      )}

      {isDone && (
        <>
          <button
            type="button"
            onClick={handleExport}
            className={clsx(
              "rounded-full border border-[var(--color-border)] px-4 py-1.5 text-xs transition-colors",
              "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]",
            )}
          >
            Export .md
          </button>
          <button
            type="button"
            onClick={onReset}
            className="rounded-full border border-[var(--color-claude)]/30 bg-[var(--color-claude)]/10 px-4 py-1.5 text-xs text-[var(--color-claude)] hover:bg-[var(--color-claude)]/20 transition-colors"
          >
            New Debate
          </button>
        </>
      )}
      </div>
    </div>
  );
}
