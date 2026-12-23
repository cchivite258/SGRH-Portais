import HttpService from '@/app/http/httpService'
import { listingQuery, unwrapEntity, unwrapPaged } from '@/app/http/query'
import type { ListingQuery, PagedResult, ServiceResponse } from '@/app/http/types'
import type {
  PortalInvoice,
  PortalInvoiceSubmitRequest,
  PortalInvoiceUpdateRequest,
} from '@/app/http/services/portal/employee/types'

const INVOICE_ENDPOINT = '/portal/employee/invoices'
const INVOICE_INCLUDES = 'employee,serviceProvider,currency,invoiceAttachment,invoiceItems,invoiceItems.taxRate,dependent,coveragePeriod'

export default class EmployeeInvoiceService extends HttpService {
  async getInvoices(query: ListingQuery = {}): Promise<PagedResult<PortalInvoice>> {
    try {
      const params = listingQuery({
        includes: INVOICE_INCLUDES,
        ...query,
      })
      const response = await this.get<unknown>(`${INVOICE_ENDPOINT}?${params}`)
      return unwrapPaged<PortalInvoice>(response, query.size ?? 100)
    } catch (error) {
      console.error('Erro ao buscar facturas do colaborador:', error)
      throw error
    }
  }

  async getInvoiceById(id: string): Promise<PortalInvoice> {
    try {
      const response = await this.get<unknown>(`${INVOICE_ENDPOINT}/${id}?includes=${INVOICE_INCLUDES}`)
      return unwrapEntity<PortalInvoice>(response)
    } catch (error) {
      console.error('Erro ao buscar factura do colaborador:', error)
      throw error
    }
  }

  async submitInvoice(invoice: PortalInvoiceSubmitRequest, attachment: File): Promise<ServiceResponse<PortalInvoice>> {
    try {
      const formData = new FormData()
      formData.append('invoice', new Blob([JSON.stringify(invoice)], { type: 'application/json' }))
      formData.append('attachment', attachment)
      const response = await this.postFile<unknown>(INVOICE_ENDPOINT, formData)
      return {
        status: 'success',
        data: unwrapEntity<PortalInvoice>(response),
      }
    } catch (error) {
      return { status: 'error', error }
    }
  }

  async updateInvoice(id: string, invoice: PortalInvoiceUpdateRequest): Promise<ServiceResponse<PortalInvoice>> {
    try {
      const response = await this.put<unknown>(`${INVOICE_ENDPOINT}/${id}`, invoice as unknown as Record<string, unknown>)
      return {
        status: 'success',
        data: unwrapEntity<PortalInvoice>(response),
      }
    } catch (error) {
      return { status: 'error', error }
    }
  }

  async deleteInvoice(id: string): Promise<void> {
    try {
      await this.delete(`${INVOICE_ENDPOINT}/${id}`)
    } catch (error) {
      console.error('Erro ao apagar factura do colaborador:', error)
      throw error
    }
  }

  async getTaxRates(): Promise<Array<{ id: number; name?: string; rate?: number }>> {
    try {
      const response = await this.get<unknown>('/administration/setup/tax-rates?page=0&size=100&sortColumn=name&direction=asc')
      const root = response && typeof response === 'object' ? response as { data?: unknown; content?: unknown } : {}
      const content = Array.isArray(root.data) ? root.data : Array.isArray(root.content) ? root.content : []
      return content as Array<{ id: number; name?: string; rate?: number }>
    } catch (error) {
      console.error('Erro ao buscar taxas do portal:', error)
      return []
    }
  }

  async downloadAttachment(id: string): Promise<Blob> {
    try {
      return await this.downloadFile(`${INVOICE_ENDPOINT}/${id}/attachment`)
    } catch (error) {
      console.error('Erro ao descarregar anexo da factura:', error)
      throw error
    }
  }

  async replaceAttachment(id: string, attachment: File): Promise<ServiceResponse<PortalInvoice>> {
    try {
      const formData = new FormData()
      formData.append('attachment', attachment)
      const response = await this.putFile<unknown>(`${INVOICE_ENDPOINT}/${id}/attachment`, formData)
      return {
        status: 'success',
        data: unwrapEntity<PortalInvoice>(response),
      }
    } catch (error) {
      return { status: 'error', error }
    }
  }
}
