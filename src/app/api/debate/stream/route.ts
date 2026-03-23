import { NextRequest } from "next/server";
import type { DebateStreamRequest, UserApiKeys } from "@/lib/types";
import { runDebate } from "@/lib/debate-engine";
import { DEMO_MODELS, DEMO_MAX_ROUNDS, DEMO_RATE_LIMIT, DEMO_RATE_WINDOW_MS, DEMO_ALLOWED_PROVIDERS } from "@/lib/constants";

export const maxDuration = 300;

// In-memory rate limiter (resets on cold start — acceptable for light demo protection)
const rateLimitMap = new Map<string, { count: number; windowStart: number }>();

function checkDemoRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now - entry.windowStart > DEMO_RATE_WINDOW_MS) {
    rateLimitMap.set(ip, { count: 1, windowStart: now });
    return true;
  }

  if (entry.count >= DEMO_RATE_LIMIT) {
    return false;
  }

  entry.count++;
  return true;
}

function getClientIP(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

function extractUserKeys(request: NextRequest): UserApiKeys | null {
  const keys: UserApiKeys = {};
  const anthropicKey = request.headers.get("X-Anthropic-Key");
  const openaiKey = request.headers.get("X-OpenAI-Key");
  const googleKey = request.headers.get("X-Google-Key");
  const perplexityKey = request.headers.get("X-Perplexity-Key");

  if (anthropicKey) keys.anthropic = anthropicKey;
  if (openaiKey) keys.openai = openaiKey;
  if (googleKey) keys.google = googleKey;
  if (perplexityKey) keys.perplexity = perplexityKey;

  const hasAnyKey = Object.values(keys).some((k) => k && k.trim().length > 0);
  return hasAnyKey ? keys : null;
}

function enforceDemoLimits(body: DebateStreamRequest): DebateStreamRequest {
  const config = { ...body.config };

  // Cap rounds
  if (config.maxRounds > DEMO_MAX_ROUNDS) {
    config.maxRounds = DEMO_MAX_ROUNDS;
  }

  // Force demo models only (claude + chatgpt)
  config.participants = config.participants
    .filter((p) => DEMO_ALLOWED_PROVIDERS.includes(p.model.provider))
    .slice(0, 2)
    .map((p) => ({
      ...p,
      model: DEMO_MODELS[p.model.provider] || p.model,
    }));

  // Ensure at least 2 participants
  if (config.participants.length < 2) {
    const providers = Object.keys(DEMO_MODELS);
    config.participants = providers.slice(0, 2).map((provider, i) => ({
      model: DEMO_MODELS[provider],
      role: body.config.participants[i]?.role || {
        name: i === 0 ? "Generator" : "Reviewer",
        systemPrompt: i === 0
          ? "You are the Generator. Create and propose ideas."
          : "You are the Reviewer. Critically evaluate proposals.",
      },
    }));
  }

  // Force synthesis model to a demo model
  if (!DEMO_ALLOWED_PROVIDERS.includes(config.synthesisModel)) {
    config.synthesisModel = "claude";
  }

  return { config };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as DebateStreamRequest;
    const { config } = body;

    if (!config?.topic || !config?.participants?.length) {
      return new Response(
        JSON.stringify({ error: "Missing topic or participants" }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    if (config.participants.length < 2 || config.participants.length > 4) {
      return new Response(
        JSON.stringify({ error: "Need 2-4 participants" }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    const userKeys = extractUserKeys(request);
    const isDemo = !userKeys;

    // Demo mode: enforce rate limiting
    if (isDemo) {
      const ip = getClientIP(request);
      if (!checkDemoRateLimit(ip)) {
        return new Response(
          JSON.stringify({
            error: "rate_limit",
            message: "Demo limit reached (3 debates/hour). Add your own API keys for unlimited access.",
          }),
          { status: 429, headers: { "Content-Type": "application/json" } },
        );
      }
    }

    // Apply demo limits if needed
    const finalBody = isDemo ? enforceDemoLimits(body) : body;
    const finalConfig = finalBody.config;

    // Re-validate after enforcement
    if (finalConfig.participants.length < 2) {
      return new Response(
        JSON.stringify({ error: "Need at least 2 participants" }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    const { readable, writable } = new TransformStream<Uint8Array>();
    const writer = writable.getWriter();
    const abortController = new AbortController();

    request.signal.addEventListener("abort", () => {
      abortController.abort();
    });

    // Pass user keys to the debate engine
    runDebate(finalConfig, writer, abortController.signal, userKeys);

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Internal server error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
