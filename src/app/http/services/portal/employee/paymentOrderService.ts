import HttpService from '@/app/http/httpService'
import { listingQuery, unwrapPaged } from '@/app/http/query'
import type { ListingQuery, PagedResult } from '@/app/http/types'
import type { PortalPaymentOrder } from '@/app/http/services/portal/employee/types'

export default class EmployeePaymentOrderService extends HttpService {
  async getPaymentOrders(query: ListingQuery = {}): Promise<PagedResult<PortalPaymentOrder>> {
    try {
      const params = listingQuery({
        includes: 'employee,paymentOrderPeriod,details',
        ...query,
      })
      const response = await this.get<unknown>(`/portal/employee/payment-orders?${params}`)
      return unwrapPaged<PortalPaymentOrder>(response, query.size ?? 100)
    } catch (error) {
      console.error('Erro ao buscar ordens de pagamento:', error)
      throw error
    }
  }
}
