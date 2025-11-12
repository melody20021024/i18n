const messages = {
  app: {
    title: '捐款系統控制中心',
    subtitle: '使用 vue-i18n 建立即時多語體驗',
    localeLabel: '語言',
  },
  donations: {
    headline: '捐款概況',
    donorCount: '目前沒有捐款者。|目前有 {count} 位捐款者。',
    lastPayout: '下一次撥款日為 {date}',
    totalAmount: '累積募款金額',
    simulateIncrease: '增加捐款者',
    simulateDecrease: '減少捐款者',
  },
  formatting: {
    headline: '在地化格式展示',
    currencyExample: '目前活動餘額',
    percentExample: '達標進度',
    dateExample: '前一次撥款時間',
  },
  language: {
    switching: '切換語言後立即更新介面，無需重新整理。',
  },
  errors: {
    headline: '後端錯誤訊息翻譯',
    description: '將後端錯誤代碼映射為在地化的使用者提示。',
    ERR_INSUFFICIENT_FUNDS: '交易失敗：捐款方餘額不足。',
    ERR_CARD_EXPIRED: '綁定的信用卡已過期。',
    ERR_NETWORK: '網路暫時異常，請稍候再試。',
  },
  asyncStatus: {
    loading: '翻譯載入中...',
  },
}

const numberFormats: Record<string, Intl.NumberFormatOptions> = {
  currency: {
    style: 'currency',
    currency: 'TWD',
    currencyDisplay: 'symbol',
    minimumFractionDigits: 0,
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

