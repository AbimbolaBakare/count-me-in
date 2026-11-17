import { anthropic, type AnthropicLanguageModelOptions } from "@ai-sdk/anthropic";
import { google, type GoogleLanguageModelOptions } from "@ai-sdk/google";
import type { LanguageModel, streamText } from "ai";

type ProviderOptions = NonNullable<Parameters<typeof streamText>[0]["providerOptions"]>;

export const PROVIDERS = ["anthropic", "google"] as const;
export type Provider = (typeof PROVIDERS)[number];

export const MODELS = {
  planner: {
    anthropic: process.env.PLANNER_MODEL_ANTHROPIC ?? "claude-opus-5-5",
    google: process.env.PLANNER_MODEL_GOOGLE ?? "gemini-4-argon",
  },
} as const satisfies Record<string, Record<Provider, string>>;

export type Role = keyof typeof MODELS;

export function defaultProvider(): Provider {
  const p = process.env.AGENT_PROVIDER;
  return p === "google" ? "google" : "anthropic";
}

export interface ResolvedModel {
  provider: Provider;
  modelId: string;
  model: LanguageModel;
  providerOptions: ProviderOptions;
}

export function resolveModel(role: Role, provider: Provider = defaultProvider()): ResolvedModel {
  const modelId = MODELS[role][provider];
  if (provider === "anthropic") {
    return {
      provider,
      modelId,
      model: anthropic(modelId),
      providerOptions: {
        anthropic: {
          effort: "low",
          fallbacks: "default",
        } satisfies AnthropicLanguageModelOptions,
      },
    };
  }
  return {
    provider,
    modelId,
    model: google(modelId),
    providerOptions: {
      google: { thinkingConfig: { thinkingLevel: "low" } } satisfies GoogleLanguageModelOptions,
    },
  };
}
