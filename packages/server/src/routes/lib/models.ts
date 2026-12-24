import { anthropic } from "@ai-sdk/anthropic";
import { google } from "@ai-sdk/google";
import { groq } from "@ai-sdk/groq";
import { createOpenAI, openai } from "@ai-sdk/openai";
import {
  findSupportedChatModel,
  type SupportedChatModel,
  type SupportedChatModelId,
  type SupportedProvider,
} from "@codzycode/shared";
import type { ProviderOptions } from "@ai-sdk/provider-utils";
import type { LanguageModel } from "ai";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

const cloudflare = createOpenAI({
  apiKey: process.env.CLOUDFLARE_API_TOKEN,
  baseURL: `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/v1`,
});

const ollama = createOpenAICompatible({
  name: "ollama",
  baseURL: process.env.OLLAMA_BASE_URL ?? "http://127.0.0.1:11434/v1",
  apiKey: "ollama",
});

type AnthropicModelId = Extract<
  SupportedChatModel,
  { provider: "anthropic" }
>["id"];

type GoogleAIModelId = Extract<
  SupportedChatModel,
  { provider: "google" }
>["id"];

type GroqModelId = Extract<SupportedChatModel, { provider: "groq" }>["id"];

type CloudflareModelId = Extract<
  SupportedChatModel,
  { provider: "cloudflare" }
>["id"];

type OllamaModelId = Extract<SupportedChatModel, { provider: "ollama" }>["id"];

export type ResolvedModel = {
  model: LanguageModel;
  provider: SupportedProvider;
  modelId: SupportedChatModelId;
  providerOptions?: ProviderOptions;
};

const ANTHROPIC_PROVIDER_OPTIONS: Partial<
  Record<AnthropicModelId, ProviderOptions>
> = {
  "claude-opus-4-6": {
    anthropic: {
      thinking: {
        type: "enabled",
        budgetTokens: 1000,
      },
    },
  },
  "claude-sonnet-4-6": {
    anthropic: {
      thinking: {
        type: "enabled",
        budgetTokens: 1000,
      },
    },
  },
};

const GOOGLE_PROVIDER_OPTIONS: Partial<
  Record<GoogleAIModelId, ProviderOptions>
> = {
  "gemini-4-hydrogen": {
    google: {
      thinkingConfig: {
        includeThoughts: true,
        thinkingLevel: "high",
      },
    },
  },
  "gemini-3.8-flash": {
    google: {
      thinkingConfig: {
        includeThoughts: true,
        thinkingLevel: "low",
      },
    },
  },
  "gemini-3.5-flash-lite": {
    google: {
      thinkingConfig: {
        includeThoughts: true,
        thinkingLevel: "minimal",
      },
    },
  },
  "gemini-3.1-flash-lite": {
    google: {
      thinkingConfig: {
        includeThoughts: true,
        thinkingLevel: "minimal",
      },
    },
  },
};

const GROQ_PROVIDER_OPTIONS: Partial<Record<GroqModelId, ProviderOptions>> = {
  "openai/gpt-oss-20b": {
    groq: {
      reasoningFormat: "parsed",
    },
  },
};

const CLOUDFLARE_PROVIDER_OPTIONS: Partial<
  Record<CloudflareModelId, ProviderOptions>
> = {
  "@cf/zai-org/glm-4.7-flash": {},
  "@cf/google/gemma-4-26b-a4b-it": {},
};

const OLLAMA_PROVIDER_OPTIONS: Partial<Record<OllamaModelId, ProviderOptions>> =
  {
    "llama3.2": {},
  };

function assertUnsupportedProvider(provider: never): never {
  throw new Error(`Unsupported provider: ${provider}`);
}

function resolveAnthropicModel(modelId: AnthropicModelId): ResolvedModel {
  return {
    model: anthropic(modelId),
    provider: "anthropic",
    modelId,
    providerOptions: ANTHROPIC_PROVIDER_OPTIONS[modelId],
  };
}

function resolveGoogleAIModel(modelId: GoogleAIModelId): ResolvedModel {
  return {
    model: google(modelId),
    provider: "google",
    modelId,
    providerOptions: GOOGLE_PROVIDER_OPTIONS[modelId],
  };
}

function resolveGroqModel(modelId: GroqModelId): ResolvedModel {
  return {
    model: groq(modelId),
    provider: "groq",
    modelId,
    providerOptions: GROQ_PROVIDER_OPTIONS[modelId],
  };
}

function resolveCloudflareModel(modelId: CloudflareModelId): ResolvedModel {
  return {
    model: cloudflare.chat(modelId),
    provider: "cloudflare",
    modelId,
    providerOptions: CLOUDFLARE_PROVIDER_OPTIONS[modelId],
  };
}

function resolveOllamaModel(modelId: OllamaModelId): ResolvedModel {
  return {
    model: ollama.chatModel(modelId),
    provider: "ollama",
    modelId,
    providerOptions: OLLAMA_PROVIDER_OPTIONS[modelId],
  };
}

function resolveSupportedChatModel(model: SupportedChatModel): ResolvedModel {
  const provider = model.provider;

  switch (provider) {
    case "anthropic":
      return resolveAnthropicModel(model.id);
    case "google":
      return resolveGoogleAIModel(model.id);
    case "groq":
      return resolveGroqModel(model.id);
    case "cloudflare":
      return resolveCloudflareModel(model.id);
    case "ollama":
      return resolveOllamaModel(model.id);
    default:
      return assertUnsupportedProvider(provider);
  }
}

export function isSupportedChatModel(
  modelId: string,
): modelId is SupportedChatModelId {
  return findSupportedChatModel(modelId) != null;
}

export function resolveChatModel(modelId: string): ResolvedModel {
  const model = findSupportedChatModel(modelId);
  if (!model) {
    throw new Error(`Unsupported model: ${modelId}`);
  }

  return resolveSupportedChatModel(model);
}
