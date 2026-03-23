"use client";

import { useEffect, useRef } from "react";
import type { DebateMessage, DebateStatus } from "@/lib/types";
import { MessageBubble } from "./MessageBubble";
import { SynthesisCard } from "./SynthesisCard";

interface DebateViewProps {
  messages: DebateMessage[];
  synthesis: string | null;
  status: DebateStatus;
  currentRound: number;
  maxRounds: number;
}

export function DebateView({
  messages,
  synthesis,
  status,
  currentRound,
  maxRounds,
}: DebateViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new content
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, synthesis]);

  if (messages.length === 0 && status === "idle") {
    return (
      <div className="flex-1 flex items-center justify-center text-[var(--color-text-muted)]">
        <div className="text-center space-y-4 max-w-md">
          <div className="text-5xl">⚡</div>
          <div className="text-xl font-semibold text-[var(--color-text-secondary)]">
            Debate Engine
          </div>
          <div className="text-sm leading-relaxed">
            Configure a topic, pick your models and roles, then start the
            debate. Watch AI models discuss and synthesize answers in real-time.
          </div>
        </div>
      </div>
    );
  }

  // Group messages by round
  const rounds: { round: number; messages: DebateMessage[] }[] = [];
  for (const msg of messages) {
    const existing = rounds.find((r) => r.round === msg.round);
    if (existing) {
      existing.messages.push(msg);
    } else {
      rounds.push({ round: msg.round, messages: [msg] });
    }
  }

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6">
      {rounds.map(({ round, messages: roundMessages }) => (
        <div key={round} className="space-y-4">
          {/* Round divider */}
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-[var(--color-border)]" />
            <span className="text-[10px] font-medium text-[var(--color-text-muted)] uppercase tracking-widest">
              Round {round} of {maxRounds}
            </span>
            <div className="h-px flex-1 bg-[var(--color-border)]" />
          </div>

          {roundMessages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
        </div>
      ))}

      {/* Status indicators */}
      {status === "running" && messages.every((m) => !m.isStreaming) && (
        <div className="flex items-center gap-2 text-[var(--color-text-muted)] text-sm">
          <div className="animate-pulse">●</div>
          <span>Preparing next turn...</span>
        </div>
      )}

      {/* Synthesis */}
      {synthesis !== null && (
        <>
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-[var(--color-moderator)]" />
            <span className="text-xs font-medium text-[var(--color-moderator)] uppercase tracking-wider">
              Moderator Synthesis
            </span>
            <div className="h-px flex-1 bg-[var(--color-moderator)]" />
          </div>
          <SynthesisCard
            content={synthesis}
            isStreaming={status === "running"}
          />
        </>
      )}

      {/* Completion status */}
      {status === "completed" && (
        <div className="text-center text-sm text-[var(--color-text-muted)] py-4">
          Debate completed
        </div>
      )}
      {status === "stopped" && (
        <div className="text-center text-sm text-[var(--color-text-muted)] py-4">
          Debate stopped
        </div>
      )}
      {status === "error" && (
        <div className="text-center text-sm text-red-400 py-4">
          An error occurred during the debate
        </div>
      )}
    </div>
  );
}
