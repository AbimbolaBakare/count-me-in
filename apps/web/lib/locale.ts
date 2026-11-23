import "server-only";
import { headers } from "next/headers";
import { cache } from "react";

export interface ViewerLocale {
  locale: string;
  firstDay: number;
  weekend: number[];
}

type WeekInfo = { firstDay: number; weekend: number[] };

function weekInfo(locale: string): WeekInfo {
  try {
    const l = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => WeekInfo; weekInfo?: WeekInfo };
    return l.getWeekInfo?.() ?? l.weekInfo ?? { firstDay: 1, weekend: [6, 7] };
  } catch {
    return { firstDay: 1, weekend: [6, 7] };
  }
}

export const viewerLocale = cache(async (): Promise<ViewerLocale> => {
  const header = (await headers()).get("accept-language") ?? "";
  const tags = header.split(",").map((part) => part.split(";")[0]!.trim()).filter(Boolean);
  let locale = "en";
  for (const tag of tags) {
    try {
      const [canonical] = Intl.getCanonicalLocales(tag);
      if (canonical && Intl.DateTimeFormat.supportedLocalesOf(canonical).length) {
        locale = canonical;
        break;
      }
    } catch {}
  }
  const info = weekInfo(locale);
  return { locale, firstDay: info.firstDay, weekend: info.weekend };
});
