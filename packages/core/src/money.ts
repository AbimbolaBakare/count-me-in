import { CURRENCIES } from "./currencies";
import type { CurrencyCode, MinorUnits } from "./types";

export function isMinorUnits(value: unknown): value is MinorUnits {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

export function assertMinorUnits(value: number, label = "amount"): MinorUnits {
  if (!isMinorUnits(value)) {
    throw new RangeError(`${label} must be a non-negative integer in minor units, got ${value}`);
  }
  return value;
}

const ACTIVE = new Set<string>(CURRENCIES);

export function isCurrencyCode(code: string): code is CurrencyCode {
  return ACTIVE.has(code);
}

const formatters = new Map<string, Intl.NumberFormat>();

function formatter(currency: CurrencyCode, fractionDigits?: number): Intl.NumberFormat {
  const key = `${currency}:${fractionDigits ?? "default"}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat("en", {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      ...(fractionDigits === undefined
        ? {}
        : { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits }),
    });
    formatters.set(key, f);
  }
  return f;
}

export function currencyDigits(currency: CurrencyCode): number {
  return formatter(currency).resolvedOptions().maximumFractionDigits ?? 2;
}

export function currencySymbol(currency: CurrencyCode): string {
  return formatter(currency).formatToParts(0).find((p) => p.type === "currency")?.value ?? currency;
}

export function majorToMinor(amount: number, currency: CurrencyCode): MinorUnits {
  const scaled = amount * 10 ** currencyDigits(currency);
  const minor = Math.round(scaled);
  if (!Number.isFinite(amount) || Math.abs(scaled - minor) > 1e-6) {
    throw new RangeError(`Too many decimal places for ${currency}: ${amount}`);
  }
  return assertMinorUnits(minor);
}

function shown(minor: MinorUnits, currency: CurrencyCode) {
  const digits = currencyDigits(currency);
  const fractionDigits = assertMinorUnits(minor) % 10 ** digits === 0 ? 0 : digits;
  return { value: minor / 10 ** digits, fractionDigits };
}

export function formatAmount(minor: MinorUnits, currency: CurrencyCode): string {
  const { value, fractionDigits } = shown(minor, currency);
  return value.toLocaleString("en", { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits });
}

export function formatMoney(minor: MinorUnits, currency: CurrencyCode): string {
  const { value, fractionDigits } = shown(minor, currency);
  return formatter(currency, fractionDigits).format(value);
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const GROUPED = /^(?:[1-9]\d{0,2}(?:[.,]\d{3})+|[1-9]\d?(?:,\d{2})*,\d{3})$/;

export function parseMoney(input: string, currency: CurrencyCode): MinorUnits | null {
  let s = input;
  for (const mark of [currency, currencySymbol(currency)]) {
    s = s.replace(new RegExp(escapeRegExp(mark), "gi"), "");
  }
  s = s.replace(/\p{Sc}/gu, "").replace(/[\s']/g, "");
  if (s === "") return null;

  const fail = () => new RangeError(`Not an amount: ${input}`);
  if (!/^\d[\d.,]*$/.test(s) || /[.,]$/.test(s)) throw fail();

  const digits = currencyDigits(currency);
  const last = Math.max(s.lastIndexOf("."), s.lastIndexOf(","));
  const tail = last === -1 ? "" : s.slice(last + 1);
  const threeDecimalPoint = digits === 3 && s[last] === "." && s.indexOf(".") === last;
  const thousands = tail.length === 3 && !threeDecimalPoint && GROUPED.test(s);

  let whole = s;
  let fraction = "";
  if (last !== -1 && !thousands) {
    whole = s.slice(0, last);
    fraction = tail;
    if (fraction.length > digits) throw fail();
  }
  if (/[.,]/.test(whole) && !GROUPED.test(whole)) throw fail();

  const units = Number(whole.replace(/[.,]/g, ""));
  return assertMinorUnits(units * 10 ** digits + Number(fraction.padEnd(digits, "0") || "0"));
}
