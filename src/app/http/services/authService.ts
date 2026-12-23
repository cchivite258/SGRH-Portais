import axiosInstance from '@/app/http/axios'
import { unwrapEntity } from '@/app/http/query'
import type {
  AuthForgetPasswordRequest,
  AuthLoginRequest,
  AuthResetPasswordRequest,
  AuthResponse,
  AuthVerifyForgetPasswordRequest,
} from '@/app/http/types'
import { clearTokens, getRefreshToken, setTokens } from '@/app/localStorage'

const LOGIN_PORTAL_TYPE = 'COLLABORATOR' as const

const readAuth = (payload: unknown): AuthResponse => {
  const data = unwrapEntity<AuthResponse & { accessToken?: string }>(payload)
  return {
    token: data.token || data.accessToken || '',
    refreshToken: data.refreshToken || '',
    portalId: data.portalId,
    portalName: data.portalName,
    portalType: data.portalType,
  }
}

class AuthService {
  async login(email: string, password: string, remember: boolean) {
    const payload: AuthLoginRequest = { email, password, portalType: LOGIN_PORTAL_TYPE }
    const response = await axiosInstance.post('/auth/login', payload)
    const auth = readAuth(response.data)

    if (!auth.token || !auth.refreshToken) {
      throw new Error('Resposta inválida da API: tokens ausentes')
    }

    setTokens(auth.token, auth.refreshToken, remember)
    return auth
  }

  async getUserProfile() {
    const response = await axiosInstance.get('/administration/users/own-profile')
    return unwrapEntity<Record<string, unknown>>(response.data)
  }

  async refreshToken() {
    const refreshToken = getRefreshToken()
    if (!refreshToken) throw new Error('Refresh token ausente')
    const response = await axiosInstance.post('/auth/refresh-token', { refreshToken })
    return readAuth(response.data)
  }

  async logout() {
    try {
      await axiosInstance.delete('/auth/logout')
    } catch (error) {
      console.error('Erro ao fazer logout:', error)
    } finally {
      clearTokens()
    }
  }

  async forgotPassword(email: string) {
    const payload: AuthForgetPasswordRequest = { email }
    const response = await axiosInstance.post('/auth/forget-password', payload)
    return response.data
  }

  async verifyEmail(email: string, code: string) {
    const payload: AuthVerifyForgetPasswordRequest = { email, code }
    const response = await axiosInstance.post('/auth/verify-forget-password', payload)
    return response.data
  }

  async resetPassword(password: string, confirmPassword: string) {
    const payload: AuthResetPasswordRequest = { password, confirmPassword }
    const response = await axiosInstance.post('/auth/reset-password', payload)
    return response.data
  }
}

export default AuthService
