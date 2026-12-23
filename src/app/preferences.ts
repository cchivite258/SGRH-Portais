import { reactive } from 'vue'

export type ThemeName = 'light' | 'dark'
export type LocaleName = 'pt' | 'en'

const storageKey = 'sgrh-portais'

function readStored() {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || '{}') as Partial<{
      theme: ThemeName
      locale: LocaleName
      menuExpanded: boolean
    }>
  } catch {
    return {}
  }
}

const stored = readStored()

export const preferences = reactive({
  theme: stored.theme === 'dark' ? 'dark' as const : 'light' as const,
  locale: stored.locale === 'en' ? 'en' as const : 'pt' as const,
  menuExpanded: stored.menuExpanded !== false,
})

function persist() {
  localStorage.setItem(storageKey, JSON.stringify({
    theme: preferences.theme,
    locale: preferences.locale,
    menuExpanded: preferences.menuExpanded,
  }))
  document.documentElement.setAttribute('data-bs-theme', preferences.theme)
  document.documentElement.lang = preferences.locale
}

export function setTheme(theme: ThemeName) {
  preferences.theme = theme
  persist()
}

export function setLocale(locale: LocaleName) {
  preferences.locale = locale
  persist()
}

export function toggleMenu() {
  preferences.menuExpanded = !preferences.menuExpanded
  persist()
}

export function localeTag() {
  return preferences.locale === 'en' ? 'en-GB' : 'pt-PT'
}

persist()
