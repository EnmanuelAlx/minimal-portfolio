import type { ui } from '@/i18n/ui';

type SupportedLang = keyof typeof ui;

const LOCALE_MAP: Record<SupportedLang, string> = {
  en: 'en-US',
  es: 'es-ES',
};

export function formatMonthYear(date: Date | string, lang: SupportedLang): string {
  const parsed = date instanceof Date ? date : new Date(date);
  return new Intl.DateTimeFormat(LOCALE_MAP[lang], {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

export function toIsoDate(date: Date | string): string {
  const parsed = date instanceof Date ? date : new Date(date);
  return parsed.toISOString().slice(0, 10);
}
