import { convertToModelMessages, createUIMessageStreamResponse, toUIMessageStream } from "ai";
import { z } from "zod";
import { buildPlanContext, streamPlanAgent } from "@countmein/agent";
import { getDb, getPlanView } from "@countmein/db";
import { MODEL_SWITCH_ENABLED, RATE_LIMITED_MESSAGE } from "@/lib/chat";
import { parseChatRequest } from "@/lib/chat-request";
import { clientIp, overLimit } from "@/lib/rate-limit";
import { currentParticipant } from "@/lib/session";

export const maxDuration = 60;

const MAX_BODY_BYTES = 128 * 1024;

export async function POST(req: Request, { params }: { params: Promise<{ planId: string }> }) {
  const { planId } = await params;
  if (!z.uuid().safeParse(planId).success) return new Response("Not found", { status: 404 });

  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return tooLarge();
  const raw = await readCapped(req, MAX_BODY_BYTES);
  if (raw === null) return tooLarge();

  const request = await parseChatRequest(raw);
  if (!request.ok) return new Response(request.error, { status: request.status });

  const [me, view] = await Promise.all([currentParticipant(planId), getPlanView(getDb(), planId)]);
  const context = me && view ? buildPlanContext(view, me.participant.id) : null;
  if (!me || !context) return new Response("Join the plan first", { status: 401 });

  const limited = await Promise.all([
    overLimit("chatPerParticipant", me.participant.id),
    overLimit("chatPerPlan", planId),
    overLimit("chatPerIp", await clientIp()),
    overLimit("chatEverywhere", "all"),
  ]);
  if (limited.some(Boolean)) return new Response(RATE_LIMITED_MESSAGE, { status: 429 });

  const { result, provider, modelId } = streamPlanAgent({
    context,
    messages: await convertToModelMessages(request.messages),
    provider: MODEL_SWITCH_ENABLED ? request.provider : undefined,
    abortSignal: req.signal,
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      originalMessages: request.messages,
      redactToolErrors: true,
      messageMetadata: ({ part }) => (part.type === "start" ? { provider, modelId } : undefined),
      onError: (error) => {
        console.error("[chat]", error);
        return "Something went wrong. Try again in a moment.";
      },
    }),
  });
}

const tooLarge = () => new Response("Request too large", { status: 413 });

async function readCapped(req: Request, maxBytes: number): Promise<string | null> {
  if (!req.body) return "";
  const reader = req.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}
