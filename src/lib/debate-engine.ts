import { streamText } from "ai";
import { anthropic, createAnthropic } from "@ai-sdk/anthropic";
import { openai, createOpenAI } from "@ai-sdk/openai";
import { google, createGoogleGenerativeAI } from "@ai-sdk/google";
import { perplexity, createPerplexity } from "@ai-sdk/perplexity";
import { nanoid } from "nanoid";
import type {
  DebateConfig,
  DebateMessage,
  ModelConfig,
  SSEEvent,
  UserApiKeys,
} from "./types";
import { encodeSSE } from "./stream-protocol";
import {
  MAX_TOKENS_PER_TURN,
  MODERATOR_SYSTEM_PROMPT,
  MODELS,
} from "./constants";

type CoreMessage = { role: "user" | "assistant"; content: string };

function getModel(config: ModelConfig, userKeys?: UserApiKeys | null) {
  switch (config.provider) {
    case "claude":
      if (userKeys?.anthropic) {
        return createAnthropic({ apiKey: userKeys.anthropic })(config.id);
      }
      return anthropic(config.id);
    case "chatgpt":
      if (userKeys?.openai) {
        return createOpenAI({ apiKey: userKeys.openai })(config.id);
      }
      return openai(config.id);
    case "gemini":
      if (userKeys?.google) {
        return createGoogleGenerativeAI({ apiKey: userKeys.google })(config.id);
      }
      return google(config.id);
    case "perplexity":
      if (userKeys?.perplexity) {
        return createPerplexity({ apiKey: userKeys.perplexity })(config.id);
      }
      return perplexity(config.id);
  }
}

function getProviderOptions(provider: string) {
  if (provider === "claude") {
    return {
      anthropic: {
        thinking: { type: "adaptive" as const },
      },
    };
  }
  return undefined;
}

export async function runDebate(
  config: DebateConfig,
  writer: WritableStreamDefaultWriter<Uint8Array>,
  signal: AbortSignal,
  userKeys?: UserApiKeys | null,
) {
  const debateId = nanoid();
  const conversationHistory: CoreMessage[] = [];
  const allMessages: DebateMessage[] = [];

  const write = (event: SSEEvent) => writer.write(encodeSSE(event));

  try {
    await write({ type: "debate_start", data: { debateId } });

    const participantCount = config.participants.length;

    for (let round = 1; round <= config.maxRounds; round++) {
      if (signal.aborted) break;

      await write({ type: "round_start", data: { round } });

      for (let pi = 0; pi < participantCount; pi++) {
        if (signal.aborted) break;

        const participant = config.participants[pi];
        const messageId = nanoid();

        await write({
          type: "turn_start",
          data: { participantIndex: pi, round },
        });

        // Build messages for this model
        const systemPrompt = buildSystemPrompt(
          participant.role.systemPrompt,
          config.topic,
          participant.role.name,
          config.participants.map((p) => `${p.role.name} (${p.model.label})`),
          round,
          config.maxRounds,
        );

        const messages: CoreMessage[] =
          conversationHistory.length === 0
            ? [{ role: "user", content: config.topic }]
            : [...conversationHistory];

        const providerOpts = getProviderOptions(participant.model.provider);
        const result = streamText({
          model: getModel(participant.model, userKeys),
          system: systemPrompt,
          messages,
          maxOutputTokens: MAX_TOKENS_PER_TURN,
          abortSignal: signal,
          ...(providerOpts ? { providerOptions: providerOpts } : {}),
        });

        let fullContent = "";

        try {
          for await (const chunk of result.textStream) {
            if (signal.aborted) break;
            fullContent += chunk;
            await write({
              type: "token",
              data: { participantIndex: pi, round, token: chunk },
            });
          }
        } catch (turnErr) {
          const errMsg = turnErr instanceof Error ? turnErr.message : String(turnErr);
          console.error(`[Debate] Error streaming from ${participant.model.label}:`, errMsg);
          if (!fullContent) {
            fullContent = `[Error: ${participant.model.label} failed to respond — ${errMsg}]`;
          }
        }

        const debateMessage: DebateMessage = {
          id: messageId,
          participantIndex: pi,
          role: participant.role.name,
          model: participant.model,
          round,
          content: fullContent,
          timestamp: new Date().toISOString(),
          isStreaming: false,
        };

        allMessages.push(debateMessage);

        // Add to conversation history as alternating user/assistant
        // Each model sees prior messages as the conversation
        conversationHistory.push({
          role: "assistant",
          content: `[${participant.role.name} — ${participant.model.label}]\n${fullContent}`,
        });
        // Next speaker sees a user message prompting their turn
        if (
          pi < participantCount - 1 ||
          round < config.maxRounds
        ) {
          conversationHistory.push({
            role: "user",
            content: `Continue the discussion. It's your turn to respond as your assigned role. Build on what's been said, address points raised, and advance the conversation.`,
          });
        }

        await write({
          type: "turn_complete",
          data: { participantIndex: pi, round, message: debateMessage },
        });
      }
    }

    // Synthesis
    if (config.enableSynthesis && !signal.aborted) {
      await write({ type: "synthesis_start", data: {} });

      const synthesisModelConfig = MODELS[config.synthesisModel] || MODELS.claude;
      const synthesisModel = getModel(synthesisModelConfig, userKeys);
      const synthesisProviderOpts = getProviderOptions(synthesisModelConfig.provider);

      const transcript = allMessages
        .map(
          (m) =>
            `[Round ${m.round}] ${m.role} (${m.model.label}):\n${m.content}`,
        )
        .join("\n\n---\n\n");

      const result = streamText({
        model: synthesisModel,
        system: MODERATOR_SYSTEM_PROMPT,
        messages: [
          {
            role: "user",
            content: `Topic: ${config.topic}\n\nFull debate transcript:\n\n${transcript}\n\nProvide your synthesis and conclusion.`,
          },
        ],
        maxOutputTokens: MAX_TOKENS_PER_TURN,
        abortSignal: signal,
        ...(synthesisProviderOpts ? { providerOptions: synthesisProviderOpts } : {}),
      });

      let synthesis = "";
      for await (const chunk of result.textStream) {
        if (signal.aborted) break;
        synthesis += chunk;
        await write({ type: "synthesis_token", data: { token: chunk } });
      }

      await write({
        type: "synthesis_complete",
        data: { synthesis },
      });
    }

    await write({ type: "debate_complete", data: { debateId } });
  } catch (err) {
    if (!signal.aborted) {
      const message =
        err instanceof Error ? err.message : "Unknown error occurred";
      await write({ type: "error", data: { error: message } });
    }
  } finally {
    await writer.close();
  }
}

function buildSystemPrompt(
  rolePrompt: string,
  topic: string,
  roleName: string,
  allParticipants: string[],
  currentRound: number,
  maxRounds: number,
): string {
  return `${rolePrompt}

DISCUSSION CONTEXT:
- Topic: "${topic}"
- Your role: ${roleName}
- Participants: ${allParticipants.join(", ")}
- Current round: ${currentRound} of ${maxRounds}
${currentRound === maxRounds ? "- This is the FINAL round. Work toward concluding your position." : ""}

Keep your response focused and substantive. Aim for 2-4 paragraphs per turn.`;
}
