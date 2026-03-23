"use client";

import { useState, useEffect } from "react";
import { clsx } from "clsx";
import type { DebateSession } from "@/lib/types";
import { loadHistory, deleteSession } from "@/lib/storage";

interface HistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadSession: (session: DebateSession) => void;
}

export function HistorySidebar({
  isOpen,
  onClose,
  onLoadSession,
}: HistorySidebarProps) {
  const [history, setHistory] = useState<DebateSession[]>([]);

  useEffect(() => {
    if (isOpen) {
      setHistory(loadHistory());
    }
  }, [isOpen]);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteSession(id);
    setHistory((prev) => prev.filter((s) => s.id !== id));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative ml-auto w-80 h-full bg-[var(--color-background)] border-l border-[var(--color-border)] flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--color-border)]">
          <h2 className="text-sm font-semibold">History</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-[var(--color-text-muted)] hover:text-white text-lg"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {history.length === 0 ? (
            <div className="text-center text-sm text-[var(--color-text-muted)] py-8">
              No past debates
            </div>
          ) : (
            history.map((session) => (
              <button
                key={session.id}
                type="button"
                onClick={() => {
                  onLoadSession(session);
                  onClose();
                }}
                className={clsx(
                  "w-full text-left rounded-lg px-3 py-2 group",
                  "hover:bg-[var(--color-surface-hover)] transition-colors",
                )}
              >
                <div className="text-sm text-white truncate">
                  {session.config.topic}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-[var(--color-text-muted)]">
                    {new Date(session.startedAt).toLocaleDateString()}
                  </span>
                  <span className="text-xs text-[var(--color-text-muted)]">
                    {session.messages.length} msgs
                  </span>
                  <span className="text-xs text-[var(--color-text-muted)]">
                    {session.config.participants
                      .map((p) => p.model.icon)
                      .join("")}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => handleDelete(session.id, e)}
                    className="ml-auto text-xs text-[var(--color-text-muted)] opacity-0 group-hover:opacity-100 hover:text-red-400 transition-all"
                  >
                    ✕
                  </button>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
