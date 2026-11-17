import type { InferUITools, UIDataTypes, UIMessage } from "ai";
import type { Provider } from "./models";
import type { PlanTools } from "./tools";

export interface PlanMessageMetadata {
  provider: Provider;
  modelId: string;
}

export type PlanUIMessage = UIMessage<PlanMessageMetadata, UIDataTypes, InferUITools<PlanTools>>;
