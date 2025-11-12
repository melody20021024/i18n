const messages = {
  app: {
    title: 'Donations Control Center',
    subtitle: 'Real-time multi-language experience powered by vue-i18n',
    localeLabel: 'Language',
  },
  donations: {
    headline: 'Donation Overview',
    donorCount:
      'No donors yet.|You have {count} donor.|You have {count} donors.',
    lastPayout: 'Next payout arrives on {date}.',
    totalAmount: 'Total raised',
    simulateIncrease: 'Add donor',
    simulateDecrease: 'Remove donor',
  },
  formatting: {
    headline: 'Localized formatting',
    currencyExample: 'Current campaign balance',
    percentExample: 'Completion rate',
    dateExample: 'Last disbursement',
  },
  language: {
    switching: 'Switch languages instantly without page reload.',
  },
  errors: {
    headline: 'Backend error translation',
    description:
      'Map backend error codes to human readable localized messages.',
    ERR_INSUFFICIENT_FUNDS:
      'The transaction failed: the donor balance is insufficient.',
    ERR_CARD_EXPIRED: 'The credit card on file has expired.',
    ERR_NETWORK: 'Temporary network issue, please retry in a moment.',
  },
  asyncStatus: {
    loading: 'Loading translations...',
  },
}

const numberFormats: Record<string, Intl.NumberFormatOptions> = {
  currency: {
    style: 'currency',
    currency: 'USD',
    currencyDisplay: 'symbol',
  },
  percent: {
    style: 'percent',
    maximumFractionDigits: 1,
  },
}

const datetimeFormats: Record<string, Intl.DateTimeFormatOptions> = {
  short: {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  },
  long: {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  },
}

export default {
  messages,
  numberFormats,
  datetimeFormats,
}

