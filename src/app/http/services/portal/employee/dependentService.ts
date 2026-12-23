import HttpService from '@/app/http/httpService'
import { listingQuery, unwrapPaged } from '@/app/http/query'
import type { ListingQuery, PagedResult } from '@/app/http/types'
import type { PortalDependent } from '@/app/http/services/portal/employee/types'

export default class EmployeeDependentService extends HttpService {
  async getDependents(query: ListingQuery = {}): Promise<PagedResult<PortalDependent>> {
    try {
      const params = listingQuery({
        includes: 'employee',
        ...query,
      })
      const response = await this.get<unknown>(`/portal/employee/dependents?${params}`)
      return unwrapPaged<PortalDependent>(response, query.size ?? 100)
    } catch (error) {
      console.error('Erro ao buscar dependentes:', error)
      throw error
    }
  }
}
