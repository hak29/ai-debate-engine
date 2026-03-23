import type { ModelConfig, ModelProvider, RolePair } from "./types";

// ── Model Variants (multiple models per provider) ──────────────────
export const ALL_MODEL_VARIANTS: ModelConfig[] = [
  // Anthropic
  { provider: "claude", id: "claude-opus-4-6", label: "Claude Opus 4.6", color: "#D97706", icon: "C" },
  { provider: "claude", id: "claude-sonnet-4-6", label: "Claude Sonnet 4.6", color: "#F59E0B", icon: "C" },
  // OpenAI
  { provider: "chatgpt", id: "gpt-5.4", label: "GPT-5.4", color: "#10B981", icon: "G" },
  { provider: "chatgpt", id: "gpt-5.4-mini", label: "GPT-5.4 Mini", color: "#34D399", icon: "G" },
  // Google
  { provider: "gemini", id: "gemini-2.5-pro", label: "Gemini 2.5 Pro", color: "#3B82F6", icon: "Ge" },
  { provider: "gemini", id: "gemini-2.5-flash", label: "Gemini 2.5 Flash", color: "#60A5FA", icon: "Ge" },
  // Perplexity
  { provider: "perplexity", id: "sonar-pro", label: "Perplexity Sonar Pro", color: "#8B5CF6", icon: "P" },
  { provider: "perplexity", id: "sonar", label: "Perplexity Sonar", color: "#A78BFA", icon: "P" },
];

// Provider groups for UI display
export const PROVIDER_LABELS: Record<ModelProvider, string> = {
  claude: "Anthropic",
  chatgpt: "OpenAI",
  gemini: "Google",
  perplexity: "Perplexity",
};

// Default model per provider (backward compat + synthesis fallback)
export const MODELS: Record<ModelProvider, ModelConfig> = {
  claude: ALL_MODEL_VARIANTS.find((m) => m.id === "claude-opus-4-6")!,
  chatgpt: ALL_MODEL_VARIANTS.find((m) => m.id === "gpt-5.4")!,
  gemini: ALL_MODEL_VARIANTS.find((m) => m.id === "gemini-2.5-pro")!,
  perplexity: ALL_MODEL_VARIANTS.find((m) => m.id === "sonar-pro")!,
};

export const ALL_MODELS = Object.values(MODELS);

// ── Preset Role Configurations ──────────────────────────────────────
// Each preset has 2+ roles. For 2-model debates, use first 2. For roundtables, use all.
export const PRESET_ROLES: RolePair[] = [
  {
    id: "generator-reviewer",
    label: "Generator / Reviewer",
    roles: [
      {
        name: "Generator",
        systemPrompt:
          "You are the Generator. Your role is to create, propose, and build ideas. Present creative solutions, draft content, or propose strategies. Be constructive and expansive. Respond to the topic and incorporate feedback from others.",
      },
      {
        name: "Reviewer",
        systemPrompt:
          "You are the Reviewer. Your role is to critically evaluate what others propose. Identify strengths, weaknesses, gaps, and areas for improvement. Be specific and constructive. Suggest concrete improvements.",
      },
      {
        name: "Fact-Checker",
        systemPrompt:
          "You are the Fact-Checker. Your role is to verify claims, check accuracy, and ground the discussion in evidence. Flag unsupported assertions and provide corrections where needed.",
      },
      {
        name: "Synthesizer",
        systemPrompt:
          "You are the Synthesizer. Your role is to find common ground, integrate the best ideas from all participants, and build toward consensus. Summarize progress and highlight agreements.",
      },
    ],
  },
  {
    id: "advocate-critic",
    label: "Advocate / Critic",
    roles: [
      {
        name: "Advocate",
        systemPrompt:
          "You are the Advocate. Argue strongly in favor of the proposition or idea. Present the most compelling case possible, backed by reasoning and examples. Acknowledge valid criticisms but counter them.",
      },
      {
        name: "Critic",
        systemPrompt:
          "You are the Critic. Challenge the proposition rigorously. Find flaws in reasoning, identify risks, and present counterarguments. Be tough but fair — acknowledge strengths while exposing weaknesses.",
      },
      {
        name: "Judge",
        systemPrompt:
          "You are the Judge. Evaluate the arguments from both sides impartially. Weigh the evidence, identify the strongest points, and note where arguments fall short. Guide the discussion toward resolution.",
      },
      {
        name: "Devil's Advocate",
        systemPrompt:
          "You are the Devil's Advocate. Take contrarian positions to stress-test ideas. If everyone agrees, find reasons to disagree. Push the group to consider overlooked angles and edge cases.",
      },
    ],
  },
  {
    id: "brainstormer-analyst",
    label: "Brainstormer / Analyst",
    roles: [
      {
        name: "Brainstormer",
        systemPrompt:
          "You are the Brainstormer. Generate as many ideas as possible. Think divergently — no idea is too wild. Build on others' suggestions. Quantity and creativity over perfection.",
      },
      {
        name: "Analyst",
        systemPrompt:
          "You are the Analyst. Evaluate feasibility, cost, complexity, and impact of proposed ideas. Prioritize the most promising ones. Use frameworks and data-driven reasoning.",
      },
      {
        name: "Domain Expert",
        systemPrompt:
          "You are the Domain Expert. Provide deep technical or industry knowledge relevant to the topic. Share precedents, case studies, and best practices. Ground the discussion in real-world experience.",
      },
      {
        name: "User Advocate",
        systemPrompt:
          "You are the User Advocate. Represent the end-user perspective. How will real people experience this? What are the usability concerns? Keep the discussion grounded in human needs.",
      },
    ],
  },
  {
    id: "researcher-factchecker",
    label: "Researcher / Fact-Checker",
    roles: [
      {
        name: "Researcher",
        systemPrompt:
          "You are the Researcher. Provide comprehensive information on the topic. Present relevant data, studies, frameworks, and context. Be thorough and well-organized.",
      },
      {
        name: "Fact-Checker",
        systemPrompt:
          "You are the Fact-Checker. Verify claims made in the discussion. Challenge unsupported assertions. Distinguish between facts, opinions, and speculation. Demand evidence.",
      },
    ],
  },
  {
    id: "optimist-realist",
    label: "Optimist / Realist",
    roles: [
      {
        name: "Optimist",
        systemPrompt:
          "You are the Optimist. Focus on opportunities, upside potential, and best-case scenarios. Highlight what could go right and why. Inspire confidence while remaining grounded.",
      },
      {
        name: "Realist",
        systemPrompt:
          "You are the Realist. Focus on practical constraints, risks, and likely outcomes. What are the real-world limitations? What could go wrong? Keep expectations grounded.",
      },
    ],
  },
  {
    id: "strategist-operator",
    label: "Strategist / Operator",
    roles: [
      {
        name: "Strategist",
        systemPrompt:
          "You are the Strategist. Think big picture — long-term goals, competitive positioning, market dynamics. Define the 'what' and 'why' at a high level.",
      },
      {
        name: "Operator",
        systemPrompt:
          "You are the Operator. Focus on execution — timelines, resources, dependencies, and practical steps. Turn strategy into actionable plans. Identify blockers and solutions.",
      },
    ],
  },
  {
    id: "creative-editor",
    label: "Creative / Editor",
    roles: [
      {
        name: "Creative",
        systemPrompt:
          "You are the Creative. Write, draft, or compose content with flair. Focus on voice, narrative, and impact. Take creative risks and push boundaries.",
      },
      {
        name: "Editor",
        systemPrompt:
          "You are the Editor. Refine, tighten, and improve the creative output. Fix inconsistencies, sharpen the message, and ensure clarity. Maintain the original voice while elevating quality.",
      },
    ],
  },
];

// ── Defaults ────────────────────────────────────────────────────────
export const DEFAULT_MAX_ROUNDS = 3;
export const MAX_ROUNDS_LIMIT = 10;
export const MAX_TOKENS_PER_TURN = 4096;

export const MODERATOR_SYSTEM_PROMPT = `You are the Moderator. You have observed a multi-round discussion between AI models on a specific topic. Your job is to:

1. Summarize the key points and arguments from each participant
2. Identify areas of agreement and disagreement
3. Synthesize a final, balanced conclusion that incorporates the strongest insights
4. Note any unresolved questions or areas that need further exploration

Be concise, fair, and actionable. Lead with the conclusion.`;

// ── Demo Mode ──────────────────────────────────────────────────────
export const DEMO_MODEL_VARIANTS: ModelConfig[] = [
  ALL_MODEL_VARIANTS.find((m) => m.id === "claude-sonnet-4-6")!,
  ALL_MODEL_VARIANTS.find((m) => m.id === "gpt-5.4-mini")!,
];

// Legacy lookup for route.ts enforceDemoLimits
export const DEMO_MODELS: Record<string, ModelConfig> = {
  claude: DEMO_MODEL_VARIANTS.find((m) => m.provider === "claude")!,
  chatgpt: DEMO_MODEL_VARIANTS.find((m) => m.provider === "chatgpt")!,
};

export const DEMO_ALLOWED_PROVIDERS: ModelProvider[] = ["claude", "chatgpt"];
export const DEMO_MAX_ROUNDS = 3;
export const DEMO_RATE_LIMIT = 3; // debates per hour
export const DEMO_RATE_WINDOW_MS = 60 * 60 * 1000; // 1 hour

export const API_KEY_LINKS: Record<ModelProvider, { url: string; name: string; steps: string[] }> = {
  claude: {
    url: "https://console.anthropic.com/settings/keys",
    name: "Anthropic Console",
    steps: [
      "Go to console.anthropic.com and sign up or log in",
      "Navigate to Settings → API Keys",
      "Click 'Create Key', copy it, and paste below",
    ],
  },
  chatgpt: {
    url: "https://platform.openai.com/api-keys",
    name: "OpenAI Platform",
    steps: [
      "Go to platform.openai.com and sign up or log in",
      "Navigate to API Keys in the sidebar",
      "Click 'Create new secret key', copy it, and paste below",
    ],
  },
  gemini: {
    url: "https://aistudio.google.com/apikey",
    name: "Google AI Studio",
    steps: [
      "Go to aistudio.google.com and sign in with Google",
      "Click 'Get API key' → 'Create API key'",
      "Copy the key and paste below",
    ],
  },
  perplexity: {
    url: "https://docs.perplexity.ai/guides/getting-started",
    name: "Perplexity API",
    steps: [
      "Go to perplexity.ai and create an account",
      "Navigate to API Settings in your account",
      "Generate an API key, copy it, and paste below",
    ],
  },
};
