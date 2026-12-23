import type { ListingQuery, PageMetadata, PagedResult } from '@/app/http/types'

const emptyMeta = (size: number): PageMetadata => ({
  page: 0,
  size,
  totalElements: 0,
  totalPages: 0,
})

export function listingQuery(query: ListingQuery = {}) {
  const params = new URLSearchParams({
    page: String(query.page ?? 0),
    size: String(query.size ?? 100),
    sortColumn: query.sortColumn ?? 'createdAt',
    direction: query.direction ?? 'desc',
  })

  if (query.fields) params.append('fields', query.fields)
  if (query.query_props) params.append('query_props', query.query_props)
  if (query.query_value) params.append('query_value', query.query_value)
  if (query.query_operator) params.append('query_operator', query.query_operator)
  if (query.includes) params.append('includes', query.includes)

  return params.toString()
}

export function unwrapPaged<T>(payload: unknown, size = 100): PagedResult<T> {
  if (Array.isArray(payload)) {
    return {
      content: payload as T[],
      metadata: { page: 0, size: payload.length, totalElements: payload.length, totalPages: 1 },
    }
  }

  const root = payload && typeof payload === 'object' ? payload as Record<string, unknown> : {}
  const nested = root.data && typeof root.data === 'object' && !Array.isArray(root.data)
    ? root.data as Record<string, unknown>
    : null
  const source = nested && (Array.isArray(nested.content) || Array.isArray(nested.data)) ? nested : root
  const content = (Array.isArray(source.content) ? source.content : Array.isArray(source.data) ? source.data : []) as T[]
  const metadata = (source.metadata || source.meta || root.metadata || root.meta || emptyMeta(size)) as PageMetadata

  return { content, metadata }
}

export function unwrapEntity<T>(payload: unknown): T {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    const data = (payload as { data: unknown }).data
    if (data && typeof data === 'object' && !('content' in (payload as object))) {
      return data as T
    }
  }
  return payload as T
}
