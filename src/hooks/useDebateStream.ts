"use client";

import { useState, useRef, useCallback } from "react";
import { nanoid } from "nanoid";
import type {
  DebateConfig,
  DebateMessage,
  DebateStatus,
  DebateSession,
  SSEEvent,
} from "@/lib/types";
import { saveSession } from "@/lib/storage";
import { loadApiKeys, buildApiHeaders } from "@/lib/api-keys";

export function useDebateStream() {
  const [messages, setMessages] = useState<DebateMessage[]>([]);
  const [status, setStatus] = useState<DebateStatus>("idle");
  const [synthesis, setSynthesis] = useState<string | null>(null);
  const [currentRound, setCurrentRound] = useState(0);
  const [debateId, setDebateId] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const configRef = useRef<DebateConfig | null>(null);

  const startDebate = useCallback(async (config: DebateConfig) => {
    abortRef.current = new AbortController();
    configRef.current = config;

    setMessages([]);
    setSynthesis(null);
    setCurrentRound(0);
    setStatus("running");

    const sessionId = nanoid();
    setDebateId(sessionId);

    try {
      const apiKeys = loadApiKeys();
      const apiHeaders = buildApiHeaders(apiKeys);

      const response = await fetch("/api/debate/stream", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...apiHeaders,
        },
        body: JSON.stringify({ config }),
        signal: abortRef.current.signal,
      });

      if (!response.ok) {
        const err = await response.json();
        if (response.status === 429) {
          throw new Error(err.message || "Demo rate limit reached. Add your own API keys for unlimited access.");
        }
        throw new Error(err.error || "Failed to start debate");
      }

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let currentStreamingContent = "";
      let currentParticipantIndex = -1;
      let currentStreamRound = 0;
      const collectedMessages: DebateMessage[] = [];
      let collectedSynthesis: string | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const event = parseSSE(line);
          if (!event) continue;

          switch (event.type) {
            case "round_start":
              setCurrentRound(event.data.round || 0);
              currentStreamRound = event.data.round || 0;
              break;

            case "turn_start":
              currentParticipantIndex = event.data.participantIndex ?? -1;
              currentStreamingContent = "";
              // Add a streaming placeholder message
              setMessages((prev) => [
                ...prev,
                {
                  id: nanoid(),
                  participantIndex: currentParticipantIndex,
                  role: config.participants[currentParticipantIndex]?.role.name || "",
                  model: config.participants[currentParticipantIndex]?.model,
                  round: currentStreamRound,
                  content: "",
                  timestamp: new Date().toISOString(),
                  isStreaming: true,
                } as DebateMessage,
              ]);
              break;

            case "token":
              currentStreamingContent += event.data.token || "";
              setMessages((prev) => {
                const updated = [...prev];
                const last = updated[updated.length - 1];
                if (last && last.isStreaming) {
                  updated[updated.length - 1] = {
                    ...last,
                    content: currentStreamingContent,
                  };
                }
                return updated;
              });
              break;

            case "turn_complete":
              if (event.data.message) {
                collectedMessages.push(event.data.message);
                setMessages((prev) => {
                  const updated = [...prev];
                  updated[updated.length - 1] = {
                    ...event.data.message!,
                    isStreaming: false,
                  };
                  return updated;
                });
              }
              break;

            case "synthesis_start":
              collectedSynthesis = "";
              setSynthesis("");
              break;

            case "synthesis_token":
              collectedSynthesis =
                (collectedSynthesis || "") + (event.data.token || "");
              setSynthesis(collectedSynthesis);
              break;

            case "synthesis_complete":
              collectedSynthesis = event.data.synthesis || collectedSynthesis;
              setSynthesis(collectedSynthesis);
              break;

            case "debate_complete":
              setStatus("completed");
              // Save to history
              const session: DebateSession = {
                id: sessionId,
                config,
                messages: collectedMessages,
                status: "completed",
                startedAt: new Date().toISOString(),
                completedAt: new Date().toISOString(),
                synthesis: collectedSynthesis,
              };
              saveSession(session);
              break;

            case "error":
              setStatus("error");
              console.error("Debate error:", event.data.error);
              break;
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setStatus("error");
        console.error("Stream error:", err);
      }
    }
  }, []);

  const stopDebate = useCallback(() => {
    abortRef.current?.abort();
    setStatus("stopped");

    // Save partial session
    if (configRef.current && debateId) {
      setMessages((prev) => {
        const session: DebateSession = {
          id: debateId,
          config: configRef.current!,
          messages: prev.map((m) => ({ ...m, isStreaming: false })),
          status: "stopped",
          startedAt: new Date().toISOString(),
          completedAt: new Date().toISOString(),
          synthesis,
        };
        saveSession(session);
        return prev;
      });
    }
  }, [debateId, synthesis]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setMessages([]);
    setSynthesis(null);
    setCurrentRound(0);
    setStatus("idle");
    setDebateId(null);
    configRef.current = null;
  }, []);

  return {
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
  };
}

function parseSSE(chunk: string): SSEEvent | null {
  const trimmed = chunk.trim();
  if (!trimmed.startsWith("data: ")) return null;
  try {
    return JSON.parse(trimmed.slice(6)) as SSEEvent;
  } catch {
    return null;
  }
}
