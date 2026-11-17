import { CURRENCIES } from "@countmein/core";

const ZONE_CURRENCY: Record<string, string> = {
  "Africa/Lagos": "NGN",
  "Africa/Accra": "GHS",
  "Africa/Nairobi": "KES",
  "Africa/Kampala": "UGX",
  "Africa/Dar_es_Salaam": "TZS",
  "Africa/Kigali": "RWF",
  "Africa/Johannesburg": "ZAR",
  "Africa/Cairo": "EGP",
  "Africa/Casablanca": "MAD",
  "Africa/Abidjan": "XOF",
  "Africa/Dakar": "XOF",
  "Europe/London": "GBP",
  "Asia/Kolkata": "INR",
  "Asia/Dubai": "AED",
  "Asia/Tokyo": "JPY",
  "Asia/Singapore": "SGD",
};

const REGION_CURRENCY: Record<string, string> = {
  NG: "NGN", GH: "GHS", KE: "KES", UG: "UGX", TZ: "TZS", RW: "RWF", ZA: "ZAR", EG: "EGP", MA: "MAD",
  US: "USD", CA: "CAD", MX: "MXN", BR: "BRL", GB: "GBP", IE: "EUR", FR: "EUR", DE: "EUR", ES: "EUR",
  IT: "EUR", NL: "EUR", PT: "EUR", BE: "EUR", AT: "EUR", FI: "EUR", CH: "CHF", SE: "SEK", NO: "NOK",
  DK: "DKK", PL: "PLN", IN: "INR", AE: "AED", SA: "SAR", JP: "JPY", CN: "CNY", KR: "KRW", SG: "SGD",
  AU: "AUD", NZ: "NZD",
};

export function guessCurrency(): string {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (ZONE_CURRENCY[zone]) return ZONE_CURRENCY[zone];
  if (zone.startsWith("Australia/")) return "AUD";
  for (const tag of navigator.languages) {
    const region = new Intl.Locale(tag).maximize().region;
    if (region && REGION_CURRENCY[region]) return REGION_CURRENCY[region];
  }
  return "USD";
}

export interface CurrencyOption {
  code: string;
  label: string;
}

let options: CurrencyOption[] | undefined;

export function currencyOptions(): CurrencyOption[] {
  if (options) return options;
  const names = new Intl.DisplayNames("en", { type: "currency" });
  const collator = new Intl.Collator("en");
  options = CURRENCIES.map((code) => ({ code, label: `${names.of(code) ?? code} (${code})` })).sort((a, b) =>
    collator.compare(a.label, b.label),
  );
  return options;
}
