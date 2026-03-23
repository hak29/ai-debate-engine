"use client";

import { clsx } from "clsx";

interface SynthesisCardProps {
  content: string;
  isStreaming: boolean;
}

export function SynthesisCard({ content, isStreaming }: SynthesisCardProps) {
  return (
    <div className="py-4 px-2">
      <div className="max-w-3xl mx-auto flex gap-3">
        {/* Avatar */}
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-moderator)] text-sm font-bold text-white shadow-sm">
          M
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-semibold text-[var(--color-moderator)]">
              Moderator
            </span>
            <span className="text-xs text-[var(--color-text-muted)]">
              Synthesis
            </span>
          </div>
          <div
            className={clsx(
              "text-sm leading-relaxed text-[var(--color-text-secondary)] whitespace-pre-wrap",
              isStreaming && content.length > 0 && "streaming-cursor",
            )}
          >
            {content || (
              <span className="text-[var(--color-text-muted)] italic animate-pulse">
                Synthesizing...
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
