import type { UIMessage } from "ai";

export const MAX_CHAT_MESSAGES = 30;
export const MAX_TEXT_CHARS = 2_000;

export function recentMessages<M extends UIMessage>(messages: M[], max = MAX_CHAT_MESSAGES): M[] {
  const tail = messages.slice(-max);
  const firstUser = tail.findIndex((m) => m.role === "user");
  return firstUser === -1 ? tail : tail.slice(firstUser);
}

export const MODEL_SWITCH_ENABLED =
  process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_SHOW_MODEL_SWITCH === "1";

export const RATE_LIMITED_MESSAGE = "Too many messages. Try again in a bit.";
