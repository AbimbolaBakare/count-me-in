"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { PlanUIMessage, Provider } from "@countmein/agent";
import { formatMoney, formatOptionCost, type ConstraintsInput, type OptionInput } from "@countmein/core";
import { saveDraftAnswersAction } from "@/lib/actions/answers";
import type { ActionResult } from "@/lib/actions/form";
import { addDraftOptionAction } from "@/lib/actions/options";
import { MAX_TEXT_CHARS, MODEL_SWITCH_ENABLED, RATE_LIMITED_MESSAGE, recentMessages } from "@/lib/chat";
import { formatDate } from "@/lib/format";
import { FormMessage, useAction } from "./ui";

const SUGGESTIONS = {
  organiser: ["Which day works best?", "Who hasn't answered?", "Suggest a few options for the vote"],
  friend: ["Which day works best?", "I'm free every Saturday, no clubs", "What's winning the vote?"],
};

const TOOL_LABEL: Record<string, string> = {
  get_plan_status: "Checked who's answered",
  find_common_dates: "Checked everyone's dates",
  check_budget_fit: "Checked budgets",
  propose_my_answers: "Drafted your answers",
  get_options: "Checked the vote",
  propose_option: "Drafted an option",
};

const PROVIDER_LABEL: Record<Provider, string> = { anthropic: "Claude", google: "Gemini" };

export function PlanChat({ planId, isOrganiser, currency }: { planId: string; isOrganiser: boolean; currency: string }) {
  const [input, setInput] = useState("");
  const [provider, setProvider] = useState<Provider>("anthropic");
  const transport = useMemo(
    () =>
      new DefaultChatTransport<PlanUIMessage>({
        api: `/api/plans/${planId}/chat`,
        prepareSendMessagesRequest: ({ messages, body }) => ({
          body: { ...body, messages: recentMessages(messages) },
        }),
      }),
    [planId],
  );
  const { messages, sendMessage, status, error } = useChat<PlanUIMessage>({ transport });
  const busy = status === "submitted" || status === "streaming";

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    sendMessage({ text: trimmed }, MODEL_SWITCH_ENABLED ? { body: { provider } } : undefined);
    setInput("");
  }

  return (
    <div className="rounded-2xl border border-line bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold">Ask the planner</h2>
          <p className="mt-0.5 text-sm text-muted">It checks everyone&apos;s answers for you.</p>
        </div>
        {MODEL_SWITCH_ENABLED && (
          <div role="radiogroup" aria-label="Model" className="flex shrink-0 rounded-full border border-line p-0.5 text-xs">
            {(Object.keys(PROVIDER_LABEL) as Provider[]).map((p) => (
              <button
                key={p}
                type="button"
                role="radio"
                aria-checked={provider === p}
                onClick={() => setProvider(p)}
                className={`rounded-full px-2.5 py-1 font-semibold ${provider === p ? "bg-ink text-paper" : "text-muted"}`}
              >
                {PROVIDER_LABEL[p]}
              </button>
            ))}
          </div>
        )}
      </div>

      {messages.length === 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {SUGGESTIONS[isOrganiser ? "organiser" : "friend"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => send(s)}
              className="rounded-full border border-line px-3 py-1.5 text-left text-sm"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <ol className="mt-3 space-y-3" aria-live="polite">
        {messages.map((m) => (
          <li key={m.id} className={m.role === "user" ? "flex justify-end" : ""}>
            <div
              className={
                m.role === "user"
                  ? "max-w-[85%] rounded-2xl rounded-br-md bg-ink px-4 py-2 text-base text-paper"
                  : "space-y-2 text-base"
              }
            >
              {m.parts.map((part, i) => {
                const key = `${m.id}-${i}`;
                if (part.type === "text") {
                  return (
                    <p key={key} className="whitespace-pre-wrap">
                      {part.text}
                    </p>
                  );
                }
                if (part.type === "tool-propose_my_answers" && part.state === "output-available") {
                  return part.output.ok ? (
                    <DraftCard key={key} planId={planId} currency={currency} draft={part.output.draft} />
                  ) : null;
                }
                if (part.type === "tool-propose_option" && part.state === "output-available") {
                  return part.output.ok ? (
                    <OptionDraftCard key={key} planId={planId} currency={currency} draft={part.output.draft} />
                  ) : null;
                }
                if (part.type.startsWith("tool-")) {
                  const name = part.type.slice(5);
                  return (
                    <span key={key} className="inline-block rounded-full bg-paper px-2.5 py-1 text-xs text-muted">
                      {TOOL_LABEL[name] ?? "Working"}
                    </span>
                  );
                }
                return null;
              })}
              {m.role === "assistant" && !m.parts.some((p) => p.type === "text" || p.type.startsWith("tool-")) && (
                <p className="text-sm text-muted">No reply. Try again{MODEL_SWITCH_ENABLED ? " or switch model" : ""}.</p>
              )}
              {MODEL_SWITCH_ENABLED && m.role === "assistant" && m.metadata && (
                <p className="text-xs text-muted">
                  {PROVIDER_LABEL[m.metadata.provider]} · {m.metadata.modelId}
                </p>
              )}
            </div>
          </li>
        ))}
        {status === "submitted" && <li className="text-sm text-muted">Thinking…</li>}
      </ol>

      {error && (
        <div className="mt-3">
          <FormMessage
            message={error.message === RATE_LIMITED_MESSAGE ? RATE_LIMITED_MESSAGE : "Couldn't reach the planner. Try again."}
          />
        </div>
      )}

      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything about this plan"
          maxLength={MAX_TEXT_CHARS}
          className="min-w-0 flex-1 rounded-xl border border-line bg-paper px-4 py-3 text-base outline-none focus:border-ink"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="shrink-0 rounded-xl bg-brand px-4 text-base font-semibold text-brand-ink disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );
}

function DraftCard({ planId, currency, draft }: { planId: string; currency: string; draft: ConstraintsInput }) {
  return (
    <ConfirmCard title="Your answers (not saved yet)" action={() => saveDraftAnswersAction(planId, draft)} label="Save these answers" pendingLabel="Saving…" doneLabel="Saved">
      <dl className="mt-2 space-y-1">
        <Row label="Free">{draft.availableDates.length ? draft.availableDates.map(formatDate).join(", ") : "No dates"}</Row>
        <Row label="Budget">{draft.budgetMinor === null ? "Not given" : formatMoney(draft.budgetMinor, currency)}</Row>
        {draft.noGos.length > 0 && <Row label="No-gos">{draft.noGos.join(", ")}</Row>}
      </dl>
    </ConfirmCard>
  );
}

function OptionDraftCard({ planId, currency, draft }: { planId: string; currency: string; draft: OptionInput }) {
  return (
    <ConfirmCard title="New option (not added yet)" action={() => addDraftOptionAction(planId, draft)} label="Add to the vote" pendingLabel="Adding…" doneLabel="Added">
      <p className="mt-2 text-base font-semibold">{draft.title}</p>
      <dl className="mt-1 space-y-1">
        {draft.date && <Row label="Date">{formatDate(draft.date)}</Row>}
        {draft.venue && <Row label="Where">{draft.venue}</Row>}
        {draft.costPerPersonMinor !== null && <Row label="Cost">{formatOptionCost(draft.costPerPersonMinor, currency)}</Row>}
        {draft.description && <Row label="Details">{draft.description}</Row>}
      </dl>
    </ConfirmCard>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="inline text-muted">{label}: </dt>
      <dd className="inline">{children}</dd>
    </div>
  );
}

function ConfirmCard({
  title,
  action,
  label,
  pendingLabel,
  doneLabel,
  children,
}: {
  title: string;
  action: () => Promise<ActionResult>;
  label: string;
  pendingLabel: string;
  doneLabel: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { pending, result, error, run } = useAction(() => router.refresh());

  return (
    <div className="rounded-xl border border-line bg-paper p-4 text-sm">
      <p className="font-semibold">{title}</p>
      {children}
      {result?.ok ? (
        <p className="mt-3 font-semibold text-ok">{doneLabel}</p>
      ) : (
        <button
          type="button"
          disabled={pending}
          onClick={() => run(action)}
          className="mt-3 h-11 w-full rounded-xl bg-ok text-base font-semibold text-white disabled:opacity-60"
        >
          {pending ? pendingLabel : label}
        </button>
      )}
      {error && <p className="mt-2 text-brand">{error}</p>}
    </div>
  );
}
