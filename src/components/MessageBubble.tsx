"use client";

import { clsx } from "clsx";
import type { DebateMessage } from "@/lib/types";

interface MessageBubbleProps {
  message: DebateMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const color = message.model?.color || "#8B5CF6";

  return (
    <div className="group py-4 px-2">
      <div className="flex gap-3 max-w-3xl mx-auto">
        {/* Avatar */}
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white shadow-sm"
          style={{ backgroundColor: color }}
        >
          {message.model?.icon || "?"}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-semibold text-white">
              {message.role}
            </span>
            <span className="text-xs text-[var(--color-text-muted)]">
              {message.model?.label}
            </span>
          </div>

          {/* Body */}
          <div
            className={clsx(
              "text-sm leading-relaxed text-[var(--color-text-secondary)] whitespace-pre-wrap",
              message.isStreaming && message.content.length > 0 && "streaming-cursor",
            )}
          >
            {message.content || (
              <span className="text-[var(--color-text-muted)] italic animate-pulse">
                Thinking...
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
