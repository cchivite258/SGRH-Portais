const ACCESS_TOKEN_KEY = 'accessToken'
const REFRESH_TOKEN_KEY = 'refreshToken'

function read(key: string) {
  return sessionStorage.getItem(key) || localStorage.getItem(key)
}

function write(key: string, value: string, remember: boolean) {
  const keep = remember ? localStorage : sessionStorage
  const drop = remember ? sessionStorage : localStorage
  keep.setItem(key, value)
  drop.removeItem(key)
}

export const getAccessToken = (): string | null => read(ACCESS_TOKEN_KEY)

export const getRefreshToken = (): string | null => read(REFRESH_TOKEN_KEY)

export const setTokens = (accessToken: string, refreshToken: string, remember: boolean) => {
  write(ACCESS_TOKEN_KEY, accessToken, remember)
  write(REFRESH_TOKEN_KEY, refreshToken, remember)
}

export const setAccessToken = (token: string) => {
  const remember = Boolean(localStorage.getItem(ACCESS_TOKEN_KEY) || localStorage.getItem(REFRESH_TOKEN_KEY))
  write(ACCESS_TOKEN_KEY, token, remember)
}

export const setRefreshToken = (token: string) => {
  const remember = Boolean(localStorage.getItem(ACCESS_TOKEN_KEY) || localStorage.getItem(REFRESH_TOKEN_KEY))
  write(REFRESH_TOKEN_KEY, token, remember)
}

export const clearTokens = () => {
  for (const storage of [localStorage, sessionStorage]) {
    storage.removeItem(ACCESS_TOKEN_KEY)
    storage.removeItem(REFRESH_TOKEN_KEY)
  }
}

export const tokensRemembered = () => Boolean(localStorage.getItem(ACCESS_TOKEN_KEY) || localStorage.getItem(REFRESH_TOKEN_KEY))
