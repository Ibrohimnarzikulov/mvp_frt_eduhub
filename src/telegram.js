 export const tg = window.Telegram?.WebApp

export const initTelegram = () => {
  if (tg) {
    tg.ready()
    tg.expand()
    tg.setHeaderColor('#0d1f0f')
    tg.setBackgroundColor('#0d1f0f')
  }
}

export const getTelegramUser = () => {
  return tg?.initDataUnsafe?.user || null
}

export const isTelegram = () => !!tg?.initDataUnsafe?.user
