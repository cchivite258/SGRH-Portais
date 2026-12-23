export type PortalTypeCode = 'BACKOFFICE' | 'COLLABORATOR' | 'SERVICE_PROVIDER'

export type AuthLoginRequest = {
  email: string
  password: string
  portalType: PortalTypeCode
}

export type AuthForgetPasswordRequest = {
  email: string
}

export type AuthVerifyForgetPasswordRequest = {
  email: string
  code: string
}

export type AuthResetPasswordRequest = {
  password: string
  confirmPassword: string
}

export type AuthResponse = {
  token: string
  refreshToken: string
  portalId?: string
  portalName?: string
  portalType?: string
}

export type PageMetadata = {
  page: number
  size: number
  totalElements: number
  totalPages: number
  last?: boolean
  timestamp?: string
}

export type PagedResult<T> = {
  content: T[]
  metadata: PageMetadata
}

export type ListingQuery = {
  page?: number
  size?: number
  sortColumn?: string
  direction?: string
  fields?: string
  query_props?: string
  query_value?: string
  query_operator?: string
  includes?: string
}

export type ServiceResponse<T> = {
  status: 'success' | 'error'
  data?: T
  error?: unknown
}
