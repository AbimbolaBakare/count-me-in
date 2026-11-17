import { safeValidateUIMessages } from "ai";
import { z } from "zod";
import { PROVIDERS, type PlanUIMessage, type Provider } from "@countmein/agent";
import { MAX_CHAT_MESSAGES, MAX_TEXT_CHARS } from "./chat";

export type ChatRequest =
  | { ok: true; messages: PlanUIMessage[]; provider?: Provider }
  | { ok: false; status: 400 | 413; error: string };

const body = z.object({
  messages: z.array(z.unknown()).min(1).max(MAX_CHAT_MESSAGES),
  provider: z.enum(PROVIDERS).optional(),
});

const BAD_REQUEST = { ok: false, status: 400, error: "Bad request" } as const;

function allowedMessage(m: PlanUIMessage): boolean {
  if (m.role === "user") return m.parts.every((p) => p.type === "text");
  if (m.role === "assistant") return m.parts.every((p) => p.type !== "file" && !p.type.startsWith("source-"));
  return false;
}

export async function parseChatRequest(raw: string): Promise<ChatRequest> {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return BAD_REQUEST;
  }

  const parsed = body.safeParse(json);
  if (!parsed.success) return BAD_REQUEST;

  const validated = await safeValidateUIMessages<PlanUIMessage>({ messages: parsed.data.messages });
  if (!validated.success || !validated.data.every(allowedMessage)) return BAD_REQUEST;

  const tooLong = validated.data.some((m) =>
    m.parts.some((p) => p.type === "text" && p.text.length > MAX_TEXT_CHARS),
  );
  if (tooLong) return { ok: false, status: 413, error: "Message too long" };

  return { ok: true, messages: validated.data, provider: parsed.data.provider };
}
