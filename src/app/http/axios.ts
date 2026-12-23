import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios'
import appConfigs from '@/app/appConfigurations'
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
} from '@/app/localStorage'
import router from '@/router'
import { signOut } from '@/app/session'

const axiosInstance: AxiosInstance = axios.create({
  baseURL: appConfigs.baseUrl,
})

type RetryableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean }

let refreshPromise: Promise<string | null> | null = null

const isPublicAuthRequest = (url?: string) => {
  const normalizedUrl = url || ''
  return [
    '/auth/login',
    '/auth/refresh-token',
    '/auth/forget-password',
    '/auth/verify-forget-password',
    '/auth/reset-password',
  ].some((path) => normalizedUrl.includes(path))
}

const loginPathOf = (path: string) => {
  if (path === '/clinica' || path.startsWith('/clinica/')) return '/clinica/entrar'
  return '/colaborador/entrar'
}

const redirectToSignIn = async () => {
  const current = router.currentRoute.value
  const loginPath = loginPathOf(current.path)
  const portal = loginPath.startsWith('/clinica') ? 'clinica' : 'colaborador'
  signOut(portal)
  clearTokens()
  if (current.path !== loginPath) {
    await router.push({ path: loginPath, query: { redirect: current.fullPath } })
  }
}

const isRefreshAuthError = (error: unknown) => {
  if (!axios.isAxiosError(error)) return false
  const refreshStatus = error.response?.status
  return refreshStatus === 401 || refreshStatus === 403
}

const readAuthorizationHeader = (config?: InternalAxiosRequestConfig) => {
  const headers = config?.headers
  if (!headers) return ''
  const value = typeof headers.get === 'function' ? headers.get('Authorization') : headers.Authorization
  return typeof value === 'string' ? value : ''
}

const isCorsHiddenAuthFailure = (error: AxiosError) =>
  !error.response
  && error.code === AxiosError.ERR_NETWORK
  && !!getRefreshToken()
  && readAuthorizationHeader(error.config).startsWith('Bearer ')

const readTokenPair = (payload: unknown) => {
  const root = payload && typeof payload === 'object' ? payload as Record<string, unknown> : {}
  const nested = root.data && typeof root.data === 'object' ? root.data as Record<string, unknown> : root
  const token = typeof nested.token === 'string' ? nested.token : typeof nested.accessToken === 'string' ? nested.accessToken : ''
  const refreshToken = typeof nested.refreshToken === 'string' ? nested.refreshToken : ''
  return { token, refreshToken }
}

const refreshAccessToken = async () => {
  const refreshToken = getRefreshToken()
  if (!refreshToken) return null

  const { data } = await axios.post(
    '/auth/refresh-token',
    { refreshToken },
    { baseURL: appConfigs.baseUrl },
  )
  const pair = readTokenPair(data)
  if (!pair.token || !pair.refreshToken) {
    throw new Error('Resposta invalida do refresh token')
  }

  setAccessToken(pair.token)
  setRefreshToken(pair.refreshToken)
  return pair.token
}

axiosInstance.interceptors.request.use(
  (config) => {
    const token = getAccessToken()
    if (token && !isPublicAuthRequest(config.url)) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const status = error.response?.status
    const originalRequest = error.config as RetryableRequestConfig | undefined

    if (!originalRequest || isPublicAuthRequest(originalRequest.url)) {
      return Promise.reject(error)
    }

    const accessDenied = status === 401 || status === 403 || isCorsHiddenAuthFailure(error)
    if (accessDenied && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        if (!refreshPromise) {
          refreshPromise = refreshAccessToken().finally(() => {
            refreshPromise = null
          })
        }

        const newAccessToken = await refreshPromise
        if (!newAccessToken) {
          await redirectToSignIn()
          return Promise.reject(error)
        }

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
        return axiosInstance(originalRequest)
      } catch (refreshError) {
        if (isRefreshAuthError(refreshError)) {
          await redirectToSignIn()
        }
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  },
)

export default axiosInstance
