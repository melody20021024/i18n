<template>
  <div class="page">
    <header class="page__header">
      <div>
        <h1>{{ t('app.title') }}</h1>
        <p class="page__subtitle">
          {{ t('app.subtitle') }}
        </p>
      </div>
      <label class="locale-switcher">
        <span>{{ t('app.localeLabel') }}</span>
        <select :value="currentLocale" @change="onLocaleChange">
          <option
            v-for="localeOption in SUPPORTED_LOCALES"
            :key="localeOption.code"
            :value="localeOption.code"
          >
            {{ localeOption.label }}
          </option>
        </select>
      </label>
    </header>

    <section class="card">
      <h2>{{ t('donations.headline') }}</h2>
      <p class="card__muted">
        {{ t('language.switching') }}
      </p>

      <div class="card__metric">
        <span class="card__metric-label">
          {{ t('donations.totalAmount') }}
        </span>
        <strong>{{ n(donationAmount, 'currency') }}</strong>
      </div>

      <div class="card__metric">
        <span class="card__metric-label">
          {{ t('formatting.percentExample') }}
        </span>
        <strong>{{ n(progress, 'percent') }}</strong>
      </div>

      <p>
        {{
          t(
            'donations.donorCount',
            donorCount,
            {
              count: donorCount,
            },
          )
        }}
      </p>

      <div class="card__controls">
        <button type="button" @click="incrementDonors">
          {{ t('donations.simulateIncrease') }}
        </button>
        <button type="button" @click="decrementDonors" :disabled="donorCount === 0">
          {{ t('donations.simulateDecrease') }}
        </button>
      </div>

      <p>
        {{
          t('donations.lastPayout', {
            date: d(nextPayoutDate, 'long'),
          })
        }}
      </p>
    </section>

    <section class="card">
      <h2>{{ t('errors.headline') }}</h2>
      <p class="card__muted">
        {{ t('errors.description') }}
      </p>
      <div class="errors">
        <label class="errors__select">
          <span>API code</span>
          <select v-model="backendErrorCode">
            <option v-for="code in backendErrorCodes" :key="code" :value="code">
              {{ code }}
            </option>
          </select>
        </label>
        <output class="errors__message">
          {{ backendErrorMessage }}
        </output>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import {
  SUPPORTED_LOCALES,
  loadLocaleAsync,
  type LocaleCode,
} from './plugins/i18n'

const { t, n, d, locale } = useI18n()

const currentLocale = ref(locale.value as LocaleCode)

const donationAmount = ref(12500.5)
const progress = ref(0.76)
const donorCount = ref(0)
const nextPayoutDate = ref(new Date())

const backendErrorCodes = [
  'ERR_INSUFFICIENT_FUNDS',
  'ERR_CARD_EXPIRED',
  'ERR_NETWORK',
] as const

const backendErrorCode = ref<(typeof backendErrorCodes)[number]>(
  backendErrorCodes[0],
)

const backendErrorMessage = computed(() =>
  t(`errors.${backendErrorCode.value}`),
)

function incrementDonors() {
  donorCount.value += 1
  donationAmount.value += 125
  progress.value = Math.min(1, progress.value + 0.05)
}

function decrementDonors() {
  if (donorCount.value === 0) return
  donorCount.value -= 1
  donationAmount.value = Math.max(0, donationAmount.value - 125)
  progress.value = Math.max(0, progress.value - 0.05)
}

async function onLocaleChange(event: Event) {
  const select = event.target as HTMLSelectElement
  const nextLocale = select.value as LocaleCode
  await loadLocaleAsync(nextLocale)
  currentLocale.value = nextLocale
}
</script>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  padding: 2rem;
  max-width: 960px;
  margin: 0 auto;
}

.page__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
}

.page__subtitle {
  margin: 0.25rem 0 0;
  color: #516079;
}

.locale-switcher {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
}

.card {
  background: #ffffff;
  border-radius: 12px;
  padding: 1.75rem;
  box-shadow: 0 18px 45px -30px rgba(28, 37, 56, 0.45);
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.card__muted {
  color: #6b778d;
  margin: 0;
}

.card__metric {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  border-bottom: 1px solid rgba(107, 119, 141, 0.2);
  padding-bottom: 0.75rem;
}

.card__metric-label {
  color: #6b778d;
}

.card__controls {
  display: flex;
  gap: 0.75rem;
}

button {
  border-radius: 8px;
  border: 1px solid #2563eb;
  padding: 0.6em 1.2em;
  font-size: 0.95em;
  font-weight: 600;
  background-color: #2563eb;
  color: #ffffff;
  cursor: pointer;
  transition: all 0.2s ease;
}

button:disabled {
  background-color: #94a3b8;
  border-color: #94a3b8;
  cursor: not-allowed;
}

button:not(:disabled):hover {
  border-color: #1d4ed8;
  background-color: #1d4ed8;
}

select {
  padding: 0.5rem 0.75rem;
  border-radius: 8px;
  border: 1px solid #cbd5f5;
  background-color: #ffffff;
  font-weight: 600;
}

.errors {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.errors__select {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  font-weight: 600;
}

.errors__message {
  display: block;
  padding: 1rem;
  border-radius: 8px;
  background-color: #2563eb0d;
  border: 1px solid #2563eb38;
}

@media (max-width: 640px) {
  .page {
    padding: 1.5rem;
  }

  button {
    flex: 1;
  }
}
</style>

