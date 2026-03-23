// ── Models ──────────────────────────────────────────────────────────
export type ModelProvider = "claude" | "chatgpt" | "gemini" | "perplexity";

export interface ModelConfig {
  provider: ModelProvider;
  id: string;
  label: string;
  color: string;
  icon: string;
}

// ── Roles ───────────────────────────────────────────────────────────
export interface RoleDefinition {
  name: string;
  systemPrompt: string;
}

export interface RolePair {
  id: string;
  label: string;
  roles: RoleDefinition[]; // 2-4 roles
}

// ── Debate Config ───────────────────────────────────────────────────
export interface ParticipantConfig {
  model: ModelConfig;
  role: RoleDefinition;
}

export interface DebateConfig {
  topic: string;
  participants: ParticipantConfig[];
  maxRounds: number;
  enableSynthesis: boolean;
  synthesisModel: ModelProvider;
}

// ── Messages ────────────────────────────────────────────────────────
export interface DebateMessage {
  id: string;
  participantIndex: number;
  role: string;
  model: ModelConfig;
  round: number;
  content: string;
  timestamp: string;
  isStreaming: boolean;
}

// ── Debate Session ──────────────────────────────────────────────────
export type DebateStatus =
  | "idle"
  | "configuring"
  | "running"
  | "completed"
  | "error"
  | "stopped";

export interface DebateSession {
  id: string;
  config: DebateConfig;
  messages: DebateMessage[];
  status: DebateStatus;
  startedAt: string;
  completedAt: string | null;
  synthesis: string | null;
}

// ── SSE Protocol ────────────────────────────────────────────────────
export type SSEEventType =
  | "debate_start"
  | "round_start"
  | "turn_start"
  | "token"
  | "turn_complete"
  | "synthesis_start"
  | "synthesis_token"
  | "synthesis_complete"
  | "debate_complete"
  | "error";

export interface SSEEventData {
  debateId?: string;
  participantIndex?: number;
  round?: number;
  token?: string;
  message?: DebateMessage;
  synthesis?: string;
  error?: string;
}

export interface SSEEvent {
  type: SSEEventType;
  data: SSEEventData;
}

// ── API ─────────────────────────────────────────────────────────────
export interface DebateStreamRequest {
  config: DebateConfig;
}

// ── Access Mode ────────────────────────────────────────────────────
export type AccessMode = "demo" | "byok";

export interface UserApiKeys {
  anthropic?: string;
  openai?: string;
  google?: string;
  perplexity?: string;
}

export interface KeyValidationResult {
  provider: ModelProvider;
  valid: boolean;
  error?: string;
}
