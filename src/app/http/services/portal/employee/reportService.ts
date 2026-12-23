import HttpService from '@/app/http/httpService'
import { listingQuery, unwrapPaged } from '@/app/http/query'
import type { ListingQuery, PagedResult } from '@/app/http/types'
import type { PortalPaymentOrder } from '@/app/http/services/portal/employee/types'

const REPORT_INCLUDES = 'employee,paymentOrderPeriod,details'

export default class EmployeeReportService extends HttpService {
  async getRefundsReport(query: ListingQuery = {}): Promise<PagedResult<PortalPaymentOrder>> {
    try {
      const params = listingQuery({
        includes: REPORT_INCLUDES,
        ...query,
      })
      const response = await this.get<unknown>(`/portal/employee/reports/refunds?${params}`)
      return unwrapPaged<PortalPaymentOrder>(response, query.size ?? 100)
    } catch (error) {
      console.error('Erro ao buscar o relatório de reembolsos:', error)
      throw error
    }
  }

  async getDeductionsReport(query: ListingQuery = {}): Promise<PagedResult<PortalPaymentOrder>> {
    try {
      const params = listingQuery({
        includes: REPORT_INCLUDES,
        ...query,
      })
      const response = await this.get<unknown>(`/portal/employee/reports/deductions?${params}`)
      return unwrapPaged<PortalPaymentOrder>(response, query.size ?? 100)
    } catch (error) {
      console.error('Erro ao buscar o relatório de deduções:', error)
      throw error
    }
  }
}
