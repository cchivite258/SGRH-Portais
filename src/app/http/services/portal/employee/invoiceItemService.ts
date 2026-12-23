import HttpService from '@/app/http/httpService'
import { unwrapEntity } from '@/app/http/query'
import type { ServiceResponse } from '@/app/http/types'
import type { PortalInvoice, PortalInvoiceItemRequest } from '@/app/http/services/portal/employee/types'

const invoiceItemsPath = (invoiceId: string) => `/portal/employee/invoices/${invoiceId}/items`

export default class EmployeeInvoiceItemService extends HttpService {
  async addItem(invoiceId: string, item: PortalInvoiceItemRequest): Promise<ServiceResponse<PortalInvoice>> {
    try {
      const response = await this.post<unknown>(invoiceItemsPath(invoiceId), item as unknown as Record<string, unknown>)
      return {
        status: 'success',
        data: unwrapEntity<PortalInvoice>(response),
      }
    } catch (error) {
      return { status: 'error', error }
    }
  }

  async updateItem(invoiceId: string, itemId: string, item: PortalInvoiceItemRequest): Promise<ServiceResponse<PortalInvoice>> {
    try {
      const response = await this.put<unknown>(`${invoiceItemsPath(invoiceId)}/${itemId}`, item as unknown as Record<string, unknown>)
      return {
        status: 'success',
        data: unwrapEntity<PortalInvoice>(response),
      }
    } catch (error) {
      return { status: 'error', error }
    }
  }

  async deleteItem(invoiceId: string, itemId: string): Promise<void> {
    try {
      await this.delete(`${invoiceItemsPath(invoiceId)}/${itemId}`)
    } catch (error) {
      console.error('Erro ao apagar item da factura:', error)
      throw error
    }
  }
}
