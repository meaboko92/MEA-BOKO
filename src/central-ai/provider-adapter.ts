export type AIProvider = "openai" | "xai";

export interface ProviderEnv {
  OPENAI_API_KEY?: string;
  XAI_API_KEY?: string;
  OPENAI_MODEL?: string;
  XAI_MODEL?: string;
}

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

const PROVIDERS = {
  openai: {
    endpoint: "https://api.openai.com/v1/chat/completions",
    defaultModel: "gpt-4.1-mini",
  },
  xai: {
    endpoint: "https://api.x.ai/v1/chat/completions",
    defaultModel: "grok-3-mini",
  },
} as const;

export class AIProviderError extends Error {
  constructor(message: string, public readonly status = 502) {
    super(message);
    this.name = "AIProviderError";
  }
}

/**
 * Server-side OpenAI-compatible provider adapter.
 * Never import this module into browser code or expose provider keys to clients.
 */
export async function generateAssistantReply(
  provider: AIProvider,
  messages: ChatMessage[],
  env: ProviderEnv,
): Promise<{ provider: AIProvider; model: string; text: string }> {
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 12) {
    throw new AIProviderError("Invalid conversation length", 400);
  }
  const totalChars = messages.reduce((sum, item) => sum + (item?.content?.length ?? 0), 0);
  if (totalChars > 12_000 || messages.some((item) =>
    !item || !["system", "user", "assistant"].includes(item.role) ||
    typeof item.content !== "string" || item.content.length > 8_000
  )) throw new AIProviderError("Invalid message payload", 400);

  const config = PROVIDERS[provider];
  const key = provider === "openai" ? env.OPENAI_API_KEY : env.XAI_API_KEY;
  const model = provider === "openai"
    ? (env.OPENAI_MODEL || config.defaultModel)
    : (env.XAI_MODEL || config.defaultModel);
  if (!key) throw new AIProviderError(`${provider} provider is not configured`, 503);

  let response: Response;
  try {
    response = await fetch(config.endpoint, {
      method: "POST",
      headers: {
        authorization: `Bearer ${key}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.3,
        max_tokens: 900,
        stream: false,
      }),
      signal: AbortSignal.timeout(25_000),
    });
  } catch {
    throw new AIProviderError("AI provider is temporarily unavailable", 502);
  }
  if (!response.ok) {
    // Do not return upstream body, which may contain sensitive diagnostic details.
    throw new AIProviderError("AI provider request failed", 502);
  }
  const data: unknown = await response.json().catch(() => null);
  if (!data || typeof data !== "object") throw new AIProviderError("Invalid provider response");
  const choices = (data as { choices?: Array<{ message?: { content?: unknown } }> }).choices;
  const content = choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new AIProviderError("Provider returned no assistant text");
  }
  return { provider, model, text: content.slice(0, 12_000) };
}
