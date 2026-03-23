"use client";

import { useState, useCallback } from "react";
import type { DebateConfig, DebateSession } from "@/lib/types";
import { useDebateStream } from "@/hooks/useDebateStream";
import { AccessModeProvider, useAccessMode } from "@/contexts/AccessModeContext";
import { ConfigPanel } from "./ConfigPanel";
import { DebateView } from "./DebateView";
import { DebateControls } from "./DebateControls";
import { HistorySidebar } from "./HistorySidebar";
import { SettingsModal } from "./SettingsModal";

function DebateAppInner() {
  const { mode, maxRounds: modeMaxRounds, settingsOpen, setSettingsOpen } = useAccessMode();
  const {
    messages,
    status,
    synthesis,
    currentRound,
    debateId,
    startDebate,
    stopDebate,
    reset,
    setMessages,
    setStatus,
    setSynthesis,
  } = useDebateStream();

  const [config, setConfig] = useState<DebateConfig | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);

  const handleStart = useCallback(
    (debateConfig: DebateConfig) => {
      setConfig(debateConfig);
      startDebate(debateConfig);
    },
    [startDebate],
  );

  const handleReset = useCallback(() => {
    reset();
    setConfig(null);
  }, [reset]);

  const handleLoadSession = useCallback(
    (session: DebateSession) => {
      setConfig(session.config);
      setMessages(session.messages.map((m) => ({ ...m, isStreaming: false })));
      setStatus(session.status === "running" ? "completed" : session.status);
      setSynthesis(session.synthesis);
    },
    [setMessages, setStatus, setSynthesis],
  );

  const isActive =
    status === "running" ||
    status === "completed" ||
    status === "stopped" ||
    status === "error";

  // Build a session object for export
  const currentSession: DebateSession | null =
    config && debateId
      ? {
          id: debateId,
          config,
          messages: messages.map((m) => ({ ...m, isStreaming: false })),
          status,
          startedAt: new Date().toISOString(),
          completedAt:
            status === "completed" ? new Date().toISOString() : null,
          synthesis,
        }
      : null;

  return (
    <div className="flex h-screen flex-col">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-[var(--color-border)] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-lg">⚡</span>
          <h1 className="text-sm font-semibold">Debate Engine</h1>
          {mode === "demo" && (
            <span className="ml-1 rounded-full bg-amber-900/40 px-2 py-0.5 text-[10px] font-medium text-amber-400">
              DEMO
            </span>
          )}
          {status === "running" && (
            <span className="ml-2 text-xs text-green-400 animate-pulse">
              LIVE
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-xs text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] transition-colors"
            title="API Keys & Settings"
          >
            ⚙️ Keys
          </button>
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-xs text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] transition-colors"
          >
            History
          </button>
          {isActive && (
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-xs text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] transition-colors"
            >
              New
            </button>
          )}
        </div>
      </header>

      {/* Demo banner */}
      {mode === "demo" && (
        <div className="border-b border-amber-900/30 bg-amber-950/20 px-4 py-2 flex items-center justify-between">
          <span className="text-xs text-amber-300">
            Demo Mode — 2 models, {modeMaxRounds} rounds max. Add your API keys for full access.
          </span>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="text-xs text-amber-400 hover:text-amber-300 font-medium"
          >
            Add Keys →
          </button>
        </div>
      )}

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Config sidebar */}
        <aside className="w-80 shrink-0 border-r border-[var(--color-border)] overflow-y-auto">
          <ConfigPanel
            onStart={handleStart}
            disabled={status === "running"}
          />
        </aside>

        {/* Debate area */}
        <main className="flex flex-1 flex-col overflow-hidden">
          <DebateView
            messages={messages}
            synthesis={synthesis}
            status={status}
            currentRound={currentRound}
            maxRounds={config?.maxRounds || 3}
          />

          {isActive && (
            <DebateControls
              status={status}
              currentRound={currentRound}
              maxRounds={config?.maxRounds || 3}
              onStop={stopDebate}
              onReset={handleReset}
              messages={messages}
              session={currentSession}
            />
          )}
        </main>
      </div>

      {/* History sidebar overlay */}
      <HistorySidebar
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        onLoadSession={handleLoadSession}
      />
      <SettingsModal />
    </div>
  );
}

export function DebateApp() {
  return (
    <AccessModeProvider>
      <DebateAppInner />
    </AccessModeProvider>
  );
}
