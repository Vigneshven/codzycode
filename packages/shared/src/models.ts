export type ModelPricing = {
  inputUsdPerMillionTokens: number;
  outputUsdPerMillionTokens: number;
};

export type SupportedProvider =
  | "anthropic"
  | "openai"
  | "google"
  | "groq"
  | "cloudflare"
  | "ollama";

type SupportedChatModelDefinition = {
  id: string;
  provider: SupportedProvider;
  speciality: string;
  description: string;
  pricing: ModelPricing;
};

export const SUPPORTED_CHAT_MODELS = [
  {
    id: "claude-sonnet-4-6",
    provider: "anthropic",
    speciality: "Coding",
    description:
      "Code generation, debugging, and everyday software development.",
    pricing: {
      inputUsdPerMillionTokens: 3,
      outputUsdPerMillionTokens: 15,
    },
  },
  {
    id: "claude-haiku-4-5",
    provider: "anthropic",
    speciality: "Fast",
    description:
      "Quick responses, simple coding tasks, and lightweight assistance.",
    pricing: {
      inputUsdPerMillionTokens: 1,
      outputUsdPerMillionTokens: 5,
    },
  },
  {
    id: "claude-opus-4-6",
    provider: "anthropic",
    speciality: "Reasoning",
    description:
      "Complex problem-solving, architecture decisions, and challenging coding tasks.",
    pricing: {
      inputUsdPerMillionTokens: 5,
      outputUsdPerMillionTokens: 25,
    },
  },
  {
    id: "gemini-4-hydrogen",
    provider: "google",
    speciality: "Reasoning",
    description:
      "Complex instructions, multi-step problem-solving, and agent workflows.",
    pricing: {
      inputUsdPerMillionTokens: 1.5,
      outputUsdPerMillionTokens: 7.5,
    },
  },
  {
    id: "gemini-3.8-flash",
    provider: "google",
    speciality: "General",
    description:
      "Fast conversations, coding assistance, and general-purpose tasks.",
    pricing: {
      inputUsdPerMillionTokens: 0.75,
      outputUsdPerMillionTokens: 3.75,
    },
  },
  {
    id: "gemini-3.5-flash-lite",
    provider: "google",
    speciality: "Fast",
    description: "Lightweight coding assistance and quick everyday responses.",
    pricing: {
      inputUsdPerMillionTokens: 0.3,
      outputUsdPerMillionTokens: 2.5,
    },
  },
  {
    id: "gemini-3.1-flash-lite",
    provider: "google",
    speciality: "Fast",
    description: "Simple questions, short responses, and low-cost tasks.",
    pricing: {
      inputUsdPerMillionTokens: 0.25,
      outputUsdPerMillionTokens: 1.5,
    },
  },
  {
    id: "openai/gpt-oss-20b",
    provider: "groq",
    speciality: "General",
    description:
      "Fast everyday conversations, coding assistance, and general agent tasks.",
    pricing: {
      inputUsdPerMillionTokens: 0.17,
      outputUsdPerMillionTokens: 0.36,
    },
  },
  {
    id: "@cf/zai-org/glm-4.7-flash",
    provider: "cloudflare",
    speciality: "Reasoning",
    description:
      "Multilingual coding, reasoning, and multi-turn tool-calling workflows.",
    pricing: {
      inputUsdPerMillionTokens: 0.06,
      outputUsdPerMillionTokens: 0.4,
    },
  },
  {
    id: "@cf/google/gemma-4-26b-a4b-it",
    provider: "cloudflare",
    speciality: "General",
    description:
      "General coding, reasoning, function calling, and vision tasks.",
    pricing: {
      inputUsdPerMillionTokens: 0.1,
      outputUsdPerMillionTokens: 0.3,
    },
  },
  {
    id: "llama3.2",
    provider: "ollama",
    speciality: "General",
    description:
      "Lightweight local model for fast reasoning, basic code edits, and function calling.",
    pricing: {
      inputUsdPerMillionTokens: 0,
      outputUsdPerMillionTokens: 0,
    },
  },
] as const satisfies readonly SupportedChatModelDefinition[];

export type SupportedChatModel = (typeof SUPPORTED_CHAT_MODELS)[number];
export type SupportedChatModelId = SupportedChatModel["id"];

export function findSupportedChatModel(modelId: string) {
  return SUPPORTED_CHAT_MODELS.find((model) => model.id === modelId);
}

export const DEFAULT_CHAT_MODEL_ID: SupportedChatModelId = "openai/gpt-oss-20b";
