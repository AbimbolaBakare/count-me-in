"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useMemo, useState } from "react";
import type { PlanUIMessage, Provider } from "@countmein/agent";
import { formatMoney, formatOptionCost, type ConstraintsInput, type OptionInput } from "@countmein/core";
import { saveDraftAnswersAction } from "@/lib/actions/answers";
import type { ActionResult } from "@/lib/actions/form";
import { addDraftOptionAction } from "@/lib/actions/options";
import { MAX_TEXT_CHARS, MODEL_SWITCH_ENABLED, RATE_LIMITED_MESSAGE, recentMessages } from "@/lib/chat";
import { formatDate } from "@/lib/format";
import { button, inputClass, SectionTitle, Sheet } from "./kit";
import { FormMessage, useAction } from "./ui";

const SUGGESTIONS = {
  organiser: ["Which day works best?", "Who hasn't answered?", "Suggest a few options for the vote"],
  friend: ["Which day works best?", "I'm free every Saturday, no clubs", "What's winning the vote?"],
  locked: ["When and where is it?", "What's my share?", "Who still needs to pay?"],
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

export function PlanChat({
  planId,
  isOrganiser,
  locked,
  currency,
  locale,
}: {
  planId: string;
  isOrganiser: boolean;
  locked: boolean;
  currency: string;
  locale: string;
}) {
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
    <section>
      <SectionTitle
        title="Ask the planner"
        hint="It checks everyone's answers for you."
        action={
          MODEL_SWITCH_ENABLED ? (
            <div role="radiogroup" aria-label="Model" className="flex shrink-0 border-2 border-ink text-[12px]">
              {(Object.keys(PROVIDER_LABEL) as Provider[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  role="radio"
                  aria-checked={provider === p}
                  onClick={() => setProvider(p)}
                  className={`h-11 px-3 font-medium ${provider === p ? "bg-ink text-paper" : "text-muted"}`}
                >
                  {PROVIDER_LABEL[p]}
                </button>
              ))}
            </div>
          ) : undefined
        }
      />

      {messages.length === 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {SUGGESTIONS[locked ? "locked" : isOrganiser ? "organiser" : "friend"].map((s) => (
            <button key={s} type="button" onClick={() => send(s)} className="min-h-11 border-2 border-ink px-3 py-1.5 text-left text-[13px] hover:bg-ink/5">
              {s}
            </button>
          ))}
        </div>
      )}

      <ol className="mt-3" aria-live="polite">
        {messages.map((m) => (
          <li key={m.id} className="border-b border-line py-3">
            <p className="text-[12px] text-muted">{m.role === "user" ? "You asked" : "Planner"}</p>
            <div className={m.role === "user" ? "font-hand text-[20px] leading-snug text-pen" : "mt-1 space-y-2 text-[15px] leading-[1.7]"}>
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
                    <DraftCard key={key} planId={planId} currency={currency} locale={locale} draft={part.output.draft} />
                  ) : null;
                }
                if (part.type === "tool-propose_option" && part.state === "output-available") {
                  return part.output.ok ? (
                    <OptionDraftCard key={key} planId={planId} currency={currency} locale={locale} draft={part.output.draft} />
                  ) : null;
                }
                if (part.type.startsWith("tool-")) {
                  const name = part.type.slice(5);
                  return (
                    <span key={key} className="mr-2 inline-block text-[12px] text-muted">
                      [{TOOL_LABEL[name] ?? "Working"}]
                    </span>
                  );
                }
                return null;
              })}
              {m.role === "assistant" && !m.parts.some((p) => p.type === "text" || p.type.startsWith("tool-")) && (
                <p className="text-[13px] text-muted">No reply. Try again{MODEL_SWITCH_ENABLED ? " or switch model" : ""}.</p>
              )}
              {MODEL_SWITCH_ENABLED && m.role === "assistant" && m.metadata && (
                <p className="text-[11px] text-faint">
                  {PROVIDER_LABEL[m.metadata.provider]} · {m.metadata.modelId}
                </p>
              )}
            </div>
          </li>
        ))}
        {status === "submitted" && <li className="py-3 font-hand text-[18px] text-muted">thinking…</li>}
      </ol>

      {error && (
        <div className="mt-3">
          <FormMessage message={error.message === RATE_LIMITED_MESSAGE ? RATE_LIMITED_MESSAGE : "Couldn't reach the planner. Try again."} />
        </div>
      )}

      <form
        className="mt-4 flex items-end gap-3"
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
          aria-label="Ask the planner"
          className={`${inputClass} min-w-0 flex-1`}
        />
        <button type="submit" disabled={busy || !input.trim()} className={button("primary", "md")}>
          Send
        </button>
      </form>
    </section>
  );
}

function DraftCard({ planId, currency, locale, draft }: { planId: string; currency: string; locale: string; draft: ConstraintsInput }) {
  return (
    <ConfirmCard title="Your answers (not saved yet)" action={() => saveDraftAnswersAction(planId, draft)} label="Save these answers" pendingLabel="Saving…" doneLabel="Saved">
      <dl className="mt-2 space-y-1">
        <Row label="Free">{draft.availableDates.length ? draft.availableDates.map((d) => formatDate(d, locale)).join(", ") : "No dates"}</Row>
        <Row label="Budget">{draft.budgetMinor === null ? "Not given" : formatMoney(draft.budgetMinor, currency)}</Row>
        {draft.noGos.length > 0 && <Row label="No-gos">{draft.noGos.join(", ")}</Row>}
      </dl>
    </ConfirmCard>
  );
}

function OptionDraftCard({ planId, currency, locale, draft }: { planId: string; currency: string; locale: string; draft: OptionInput }) {
  return (
    <ConfirmCard title="New option (not added yet)" action={() => addDraftOptionAction(planId, draft)} label="Add to the vote" pendingLabel="Adding…" doneLabel="Added">
      <p className="mt-2 text-base font-semibold">{draft.title}</p>
      <dl className="mt-1 space-y-1">
        {draft.date && <Row label="Date">{formatDate(draft.date, locale)}</Row>}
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
  const { pending, result, error, run } = useAction();

  return (
    <Sheet highlight className="text-[14px] leading-[1.6]">
      <p className="font-head font-bold">{title}</p>
      {children}
      {result?.ok ? (
        <p className="mt-3 font-hand text-[20px] text-pen">✓ {doneLabel}</p>
      ) : (
        <button
          type="button"
          disabled={pending}
          onClick={() => run(action)}
          className={`${button("primary", "md")} mt-3 w-full`}
        >
          {pending ? pendingLabel : label}
        </button>
      )}
      {error && <p className="mt-2 font-medium text-red">{error}</p>}
    </Sheet>
  );
}
