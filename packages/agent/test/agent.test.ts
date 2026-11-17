import { describe, expect, it } from "vitest";
import { simulateReadableStream } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { streamPlanAgent } from "../src";
import { birthdayContext } from "./fixtures";

const usage = {
  inputTokens: { total: 10, noCache: 10, cacheRead: undefined, cacheWrite: undefined },
  outputTokens: { total: 5, text: 5, reasoning: undefined },
};

function scriptedModel() {
  let step = 0;
  return new MockLanguageModelV4({
    doStream: async () => {
      step++;
      const chunks =
        step === 1
          ? [
              { type: "tool-call", toolCallId: "c1", toolName: "find_common_dates", input: '{"limit":3}' },
              { type: "finish", finishReason: { unified: "tool-calls", raw: undefined }, usage },
            ]
          : [
              { type: "text-start", id: "t" },
              { type: "text-delta", id: "t", delta: "Saturday 12 Dec works for everyone so far." },
              { type: "text-end", id: "t" },
              { type: "finish", finishReason: { unified: "stop", raw: undefined }, usage },
            ];
      return { stream: simulateReadableStream({ chunks: chunks as never }) };
    },
  });
}

describe("streamPlanAgent", () => {
  it("runs the solver tool and feeds its result back before replying", async () => {
    const { result } = streamPlanAgent({
      context: birthdayContext(),
      messages: [{ role: "user", content: "Which day works?" }],
      model: scriptedModel(),
    });
    const steps = await result.steps;
    expect(steps).toHaveLength(2);
    const toolResult = steps[0]!.toolResults[0]!;
    expect(toolResult.toolName).toBe("find_common_dates");
    expect(JSON.stringify(toolResult.output)).toContain("2026-12-12");
    expect(await result.text).toContain("12 Dec");
  });
});
