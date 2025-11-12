## Overview

This document captures the findings from evaluating **vue-i18n v9** in a Vue 3 + Vite stack for a donations platform that needs rich localisation. The proof of concept (POC) that accompanies this guide lives under `src/` and demonstrates:

- runtime language switching with lazy-loaded locale bundles (no page reload)
- pluralisation for donor counts
- currency and date formatting aligned with locale preferences
- translation mapping for backend error codes

The focus is on establishing conventions that keep translation assets maintainable as they grow beyond a few hundred lines.

---

## 1. Getting Started

### Project setup commands

```bash
npm create vite@latest vue-i18n-poc -- --template vue-ts
cd vue-i18n-poc
npm install
npm install vue-i18n@9
npm install -D @vitejs/plugin-vue
```

The POC already includes these dependencies and a minimal `vite.config.ts` registering the Vue plugin.

### Directory layout (POC)

```
src/
 ├─ App.vue                # Demo UI for runtime language features
 ├─ main.ts                # Creates the Vue app and wires vue-i18n
 ├─ plugins/
 │   └─ i18n.ts            # i18n instance, lazy-loader, locale registry
 ├─ locales/
 │   ├─ en.ts
 │   └─ zh-TW.ts
 └─ style.css              # Global styles
```

---

## 2. Configuring vue-i18n

`src/plugins/i18n.ts` centralises the internationalisation setup:

```0:40:src/plugins/i18n.ts
import en from '../locales/en'

export const SUPPORTED_LOCALES = [
  { code: 'en', label: 'English' },
  { code: 'zh-TW', label: '繁體中文' },
]

const i18n = createI18n({
  legacy: false,
  locale: 'en',
  fallbackLocale: 'en',
  messages: { en: en.messages },
  numberFormats: { en: en.numberFormats },
  datetimeFormats: { en: en.datetimeFormats },
})
```

- **Composition API mode (`legacy: false`)** keeps i18n usage aligned with Vue 3 style using `useI18n()`.
- **Default locale modules** are imported eagerly (e.g. English) to avoid waterfall fetching during first render.
- `SUPPORTED_LOCALES` drives dropdowns and guards against loading unknown locales.

### Lazy loading / dynamic switching

```40:86:src/plugins/i18n.ts
const localeLoaders = {
  en: async () => en,
  'zh-TW': async () => (await import('../locales/zh-TW')).default,
}

export async function loadLocaleAsync(locale: LocaleCode) {
  if (!loadedLocales.has(locale)) {
    const localeModule = await localeLoaders[locale]()
    i18n.global.setLocaleMessage(locale, localeModule.messages as any)
    i18n.global.setNumberFormat(locale, localeModule.numberFormats)
    i18n.global.setDateTimeFormat(locale, localeModule.datetimeFormats)
    loadedLocales.add(locale)
  }

  ;(i18n.global.locale as { value: LocaleCode }).value = locale
  document.documentElement.setAttribute('lang', locale)
}
```

- Additional locales follow the same module contract (`messages`, `numberFormats`, `datetimeFormats`).
- Lazy loading keeps initial bundle small and lets you split large translation files into coarse chunks (per locale).
- The `<html lang="">` attribute is synchronised for accessibility and SEO.

Usage inside components:

```0:61:src/App.vue
const { t, n, d, locale } = useI18n()
const currentLocale = ref(locale.value as LocaleCode)

async function onLocaleChange(event: Event) {
  const nextLocale = (event.target as HTMLSelectElement).value as LocaleCode
  await loadLocaleAsync(nextLocale)
  currentLocale.value = nextLocale
}
```

Switching the dropdown updates all text instantly without page reload.

---

## 3. Pluralisation

The donor counter demonstrates plural rules in both English and Traditional Chinese.

### Message format

```0:25:src/locales/en.ts
donorCount: 'No donors yet.|You have {count} donor.|You have {count} donors.',
```

- Pipe-separated forms follow the order: `zero | one | other`.
- Traditional Chinese only needs two forms (`zero | other`) and vue-i18n defaults treat all quantities the same, but we override `pluralRules['zh-TW']` to emit index `0` for zero and `1` otherwise so we can surface a special "no donors" string.

### Rendering

```29:46:src/App.vue
{{ t('donations.donorCount', donorCount, { count: donorCount }) }}
```

- The second argument supplies the plural choice.
- Named parameters (`{ count: donorCount }`) are still available within the message body.

**Best Practice**

- Align plural rule branches with CLDR recommendations for the target language.
- Document the order in your translation files, e.g. comment `// zero | one | other` to help translators.

---

## 4. Currency & Date Formatting

`numberFormats` and `datetimeFormats` live alongside messages so translators can adjust patterns (e.g. switch currency to JPY or adapt date styles).

```33:54:src/locales/zh-TW.ts
const numberFormats = {
  currency: { style: 'currency', currency: 'TWD', minimumFractionDigits: 0 },
  percent: { style: 'percent', maximumFractionDigits: 1 },
}
```

Rendering:

```16:35:src/App.vue
<strong>{{ n(donationAmount, 'currency') }}</strong>
...
{{ t('donations.lastPayout', { date: d(nextPayoutDate, 'long') }) }}
```

- Use `n(value, formatKey)` for currency/percentage.
- Use `d(date, formatKey)` for date/time.
- Keep raw values in neutral formats (numbers, ISO dates) and let i18n handle presentation to avoid locale-specific logic elsewhere.

---

## 5. Translation File Strategy for Large Projects

As translation files cross the thousand-line mark, loading them in one chunk can slow initial render and create merge conflicts. Recommended strategies:

1. **Chunk per domain**: break locales into modules such as `donation`, `checkout`, `errors`, `profile`. Each module exports `{ messages, numberFormats?, datetimeFormats? }`. Aggregate them inside `locales/en/index.ts` and `export default` a merged object.
2. **Dynamic imports per route**: pair locale modules with Vue router routes - load donations translations only when entering the donations section. Combine with route-based code splitting.
3. **Namespace keys**: prefix keys with domain (`donation.summary.total`). Enforce naming rules with linting (e.g. `i18nally` or custom ESLint rules).
4. **Automated schema checks**: run scripts comparing locale files to detect missing keys, unused keys, or mismatched placeholders.
5. **Translation memory**: for huge files, align with a TMS (e.g. Phrase, Lokalise) and generate JSON modules during build. vue-i18n works with JSON or JS modules interchangeably.

Performance tip: when lazy-loading large locale chunks, show a lightweight skeleton (`t('asyncStatus.loading')`) while waiting.

---

## 6. Backend Error Message Localisation

The demo maps backend error codes to friendly strings:

```52:69:src/App.vue
const backendErrorCodes = ['ERR_INSUFFICIENT_FUNDS', 'ERR_CARD_EXPIRED', 'ERR_NETWORK'] as const
const backendErrorMessage = computed(() => t(`errors.${backendErrorCode.value}`))
```

Implementation recommendations:

- Keep backend responses consistent (e.g. `{ code: string, message?: string }`).
- Use the `code` as the i18n lookup key. Fall back to either `response.message` (if safe to display) or a generic error.
- For unknown codes, log them and display `t('errors.generic')`.
- If backend returns nested errors (field-level), normalise them into arrays and translate per field key.
- Consider exposing the raw code in non-production environments to aid debugging (`if (import.meta.env.DEV) ...`).

---

## 7. Best Practices & Checklist

- **Single source**: Centralise `SUPPORTED_LOCALES` and reuse everywhere (UI dropdowns, router guards, i18n loaders).
- **Type safety**: derive `LocaleCode` from `SUPPORTED_LOCALES` (`as const`) to prevent typos.
- **Lazy load**: only eager-load default locale. Defer others to reduce initial bundle size.
- **Consistency**: require translators to preserve placeholder names. Automate checks with scripts comparing regexes like `{[\\w]+}` across locales.
- **Plural awareness**: Always document plural branches and provide sample values to translators.
- **Formatting**: Keep currency/date/number formats in locale modules; never hard-code `toLocaleString()` scattered in components.
- **Error handling**: map backend codes to `errors.*` keys; default to a contact support message when unknown.
- **Testing**:
  - unit-test `loadLocaleAsync` to ensure it sets messages only once.
  - screenshot tests (e.g. Playwright) toggling locales to catch layout regressions.
  - add CI checks to ensure new keys exist in all production locales (or are intentionally flagged as TODO).

---

## 8. Next Steps

- Extract locale modules into separate files per domain once real copy is available.
- Integrate with the actual donations flows, ensuring all user-facing strings use `t()` / `i18n.t`.
- Hook error handling into the API client so all thrown errors already carry translated messages before reaching UI components.
- Wire telemetry to monitor missing translations in production by hooking into `i18n.missing`.

