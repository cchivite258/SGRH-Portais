import HttpService from '@/app/http/httpService'
import { listingQuery, unwrapPaged } from '@/app/http/query'
import type { ListingQuery, PagedResult } from '@/app/http/types'
import type {
  PortalHealthPlan,
  PortalHealthPlanLimit,
  PortalHealthPlanUsage,
} from '@/app/http/services/portal/employee/types'

const HEALTH_PLAN_ENDPOINT = '/portal/employee/health-plan'

export default class EmployeeHealthPlanService extends HttpService {
  async getHealthPlan(query: ListingQuery = {}): Promise<PagedResult<PortalHealthPlan>> {
    try {
      const params = listingQuery({
        includes: 'employee,contractHealthPlan',
        ...query,
      })
      const response = await this.get<unknown>(`${HEALTH_PLAN_ENDPOINT}?${params}`)
      return unwrapPaged<PortalHealthPlan>(response, query.size ?? 100)
    } catch (error) {
      console.error('Erro ao buscar o plano de saúde:', error)
      throw error
    }
  }

  async getHealthPlanLimits(query: ListingQuery = {}): Promise<PagedResult<PortalHealthPlanLimit>> {
    try {
      const params = listingQuery({
        includes: 'hospitalProcedureType,hospitalProcedureGroup,dependent,contractHealthPlanHospitalProcedures',
        ...query,
      })
      const response = await this.get<unknown>(`${HEALTH_PLAN_ENDPOINT}/limits?${params}`)
      return unwrapPaged<PortalHealthPlanLimit>(response, query.size ?? 100)
    } catch (error) {
      console.error('Erro ao buscar os limites do plano:', error)
      throw error
    }
  }

  async getHealthPlanExecutions(query: ListingQuery = {}): Promise<PagedResult<PortalHealthPlanUsage>> {
    try {
      const params = listingQuery({
        includes: 'invoice,employee,contractHealthPlan,employeeHealthPlan',
        ...query,
      })
      const response = await this.get<unknown>(`${HEALTH_PLAN_ENDPOINT}/executions?${params}`)
      return unwrapPaged<PortalHealthPlanUsage>(response, query.size ?? 100)
    } catch (error) {
      console.error('Erro ao buscar as execuções do plano:', error)
      throw error
    }
  }
}
