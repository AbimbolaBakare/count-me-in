import { z } from "zod";

export interface FormState {
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
}

export interface ActionResult {
  ok: boolean;
  message: string;
}

export const withFieldErrors = (fieldErrors: FormState["fieldErrors"]): FormState => ({
  message: "Check the highlighted fields.",
  fieldErrors,
});

export const fromZod = (error: z.ZodError) => withFieldErrors(z.flattenError(error).fieldErrors);

export const TOO_MANY = "Too many attempts. Try again in a bit.";
export const JOIN_FIRST = "Join the plan first.";
export const BAD_AMOUNT = "Enter just the amount, like 15,000.";

export const text = (form: FormData, key: string) => {
  const v = form.get(key);
  return typeof v === "string" ? v : "";
};

export function keepValues(form: FormData, result: FormState): FormState {
  if (!result.message && !result.fieldErrors) return result;
  const values = Object.fromEntries([...form.entries()].filter((e): e is [string, string] => typeof e[1] === "string"));
  return { ...result, values };
}

export const isUuid = (value: unknown): value is string => z.uuid().safeParse(value).success;
