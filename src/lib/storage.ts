import type { DebateSession } from "./types";

const STORAGE_KEY = "debate-engine-history";
const MAX_HISTORY = 50;

export function loadHistory(): DebateSession[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as DebateSession[]) : [];
  } catch {
    return [];
  }
}

export function saveSession(session: DebateSession): void {
  const history = loadHistory();
  const existing = history.findIndex((s) => s.id === session.id);
  if (existing >= 0) {
    history[existing] = session;
  } else {
    history.unshift(session);
  }
  // Keep only most recent
  const trimmed = history.slice(0, MAX_HISTORY);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
}

export function deleteSession(id: string): void {
  const history = loadHistory().filter((s) => s.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

export function exportAsMarkdown(session: DebateSession): string {
  const lines: string[] = [
    `# Debate: ${session.config.topic}`,
    "",
    `**Date:** ${new Date(session.startedAt).toLocaleString()}`,
    `**Rounds:** ${session.config.maxRounds}`,
    `**Participants:** ${session.config.participants.map((p) => `${p.role.name} (${p.model.label})`).join(", ")}`,
    "",
    "---",
    "",
  ];

  let currentRound = 0;
  for (const msg of session.messages) {
    if (msg.round !== currentRound) {
      currentRound = msg.round;
      lines.push(`## Round ${currentRound}`, "");
    }
    lines.push(`### ${msg.role} (${msg.model.label})`, "");
    lines.push(msg.content, "");
  }

  if (session.synthesis) {
    lines.push("---", "", "## Moderator Synthesis", "", session.synthesis, "");
  }

  return lines.join("\n");
}
