import { NextRequest } from "next/server";
import type { ModelProvider } from "@/lib/types";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createPerplexity } from "@ai-sdk/perplexity";
import { generateText } from "ai";

export async function POST(request: NextRequest) {
  try {
    const { provider, key } = (await request.json()) as {
      provider: ModelProvider;
      key: string;
    };

    if (!provider || !key) {
      return Response.json(
        { valid: false, error: "Missing provider or key" },
        { status: 400 },
      );
    }

    // Make a minimal API call to validate the key
    try {
      let model;
      switch (provider) {
        case "claude":
          model = createAnthropic({ apiKey: key })("claude-sonnet-4-6");
          break;
        case "chatgpt":
          model = createOpenAI({ apiKey: key })("gpt-5.4-mini");
          break;
        case "gemini":
          model = createGoogleGenerativeAI({ apiKey: key })("gemini-2.5-pro");
          break;
        case "perplexity":
          model = createPerplexity({ apiKey: key })("sonar");
          break;
        default:
          return Response.json(
            { valid: false, error: "Unknown provider" },
            { status: 400 },
          );
      }

      // Tiny test call — minimal tokens
      await generateText({
        model,
        prompt: "Say ok",
        maxOutputTokens: 5,
      });

      return Response.json({ valid: true });
    } catch (apiErr) {
      const errMsg =
        apiErr instanceof Error ? apiErr.message : "Key validation failed";
      return Response.json({ valid: false, error: errMsg });
    }
  } catch (err) {
    return Response.json(
      { valid: false, error: "Invalid request" },
      { status: 400 },
    );
  }
}
