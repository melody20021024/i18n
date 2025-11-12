import type { App } from 'vue'
import { createI18n } from 'vue-i18n'

import en from '../locales/en'

export type LocaleCode = 'en' | 'zh-TW'

type LocaleModule = {
  messages: Record<string, unknown>
  numberFormats: Record<string, Intl.NumberFormatOptions>
  datetimeFormats: Record<string, Intl.DateTimeFormatOptions>
}

export const SUPPORTED_LOCALES: Array<{ code: LocaleCode; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'zh-TW', label: '繁體中文' },
]

const defaultLocale: LocaleCode = 'en'

const i18n = createI18n({
  legacy: false,
  locale: defaultLocale,
  fallbackLocale: 'en',
  messages: {
    [defaultLocale]: en.messages,
  },
  numberFormats: {
    [defaultLocale]: en.numberFormats,
  },
  datetimeFormats: {
    [defaultLocale]: en.datetimeFormats,
  },
  pluralRules: {
    'zh-TW': (choice: number) => {
      if (choice === 0) return 0
      return 1
    },
  },
})

const loadedLocales = new Set<LocaleCode>([defaultLocale])

const localeLoaders: Record<LocaleCode, () => Promise<LocaleModule>> = {
  en: async () => en,
  'zh-TW': async () => (await import('../locales/zh-TW')).default,
}

export function setupI18n(app: App) {
  app.use(i18n)
  document.documentElement.setAttribute('lang', defaultLocale)
}

export async function loadLocaleAsync(locale: LocaleCode) {
  if (!SUPPORTED_LOCALES.some((item) => item.code === locale)) {
    throw new Error(`Unsupported locale: ${locale}`)
  }

  if (!loadedLocales.has(locale)) {
    const localeModule = await localeLoaders[locale]()
    i18n.global.setLocaleMessage(locale, localeModule.messages as any)
    i18n.global.setNumberFormat(locale, localeModule.numberFormats)
    i18n.global.setDateTimeFormat(locale, localeModule.datetimeFormats)
    loadedLocales.add(locale)
  }

  ;(i18n.global.locale as unknown as { value: LocaleCode }).value = locale
  document.documentElement.setAttribute('lang', locale)

  return locale
}

export default i18n

