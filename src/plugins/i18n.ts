import { createI18n } from 'vue-i18n'
import { preferences } from '@/app/preferences'
import pt from '@/app/locales/pt.json'
import en from '@/app/locales/en.json'

const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: preferences.locale,
  fallbackLocale: 'pt',
  messages: { pt, en },
})

export default i18n
