import { isStepCount, streamText, type LanguageModel, type ModelMessage } from "ai";
import type { PlanContext } from "./context";
import { resolveModel, type Provider } from "./models";
import { buildInstructions } from "./prompts";
import { activePlanTools, createPlanTools } from "./tools";

export interface RunPlanAgentOptions {
  context: PlanContext;
  messages: ModelMessage[];
  provider?: Provider;
  abortSignal?: AbortSignal;
  model?: LanguageModel;
}

export function streamPlanAgent({ context, messages, provider, abortSignal, model }: RunPlanAgentOptions) {
  const resolved = resolveModel("planner", provider);
  const result = streamText({
    model: model ?? resolved.model,
    instructions: buildInstructions(context),
    messages,
    tools: createPlanTools(context),
    activeTools: activePlanTools(context),
    stopWhen: isStepCount(6),
    maxOutputTokens: 8000,
    providerOptions: resolved.providerOptions,
    abortSignal,
  });
  return { result, provider: resolved.provider, modelId: resolved.modelId };
}
