import { z } from "zod";

export interface FormState {
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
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

export const isUuid = (value: unknown): value is string => z.uuid().safeParse(value).success;
