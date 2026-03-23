import type { SSEEvent } from "./types";

const encoder = new TextEncoder();

export function encodeSSE(event: SSEEvent): Uint8Array {
  const line = `data: ${JSON.stringify(event)}\n\n`;
  return encoder.encode(line);
}

export function decodeSSE(line: string): SSEEvent | null {
  const trimmed = line.trim();
  if (!trimmed.startsWith("data: ")) return null;
  try {
    return JSON.parse(trimmed.slice(6)) as SSEEvent;
  } catch {
    return null;
  }
}
