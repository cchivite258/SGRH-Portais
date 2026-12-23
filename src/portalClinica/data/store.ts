import { reactive } from 'vue'
import type { Tone } from '@/app/ui/types'
import { formatDate, longDate, money, todayIso } from '@/app/ui/utils'

export type { Tone }
export { formatDate, longDate, money, todayIso }
export type InvoiceStatus = 'submetida' | 'em-analise' | 'aprovada' | 'paga' | 'recusada'
export type CoverageStatus = 'activo' | 'suspenso'

export interface InvoiceLine { label: string; quantity: number; unitPrice: number }
export interface ClinicInvoice {
  id: string
  number: string
  beneficiaryName: string
  memberNumber: string
  issueDate: string
  serviceDate: string
  status: InvoiceStatus
  lines: InvoiceLine[]
  rejection?: string
}
export interface Beneficiary {
  memberNumber: string
  name: string
  relation: string
  plan: string
  status: CoverageStatus
  validUntil: string
  holderName: string
  note: string
}

export const invoiceStatusMeta: Record<InvoiceStatus, { label: string; tone: Tone }> = {
  submetida: { label: 't-status-submitted-f', tone: 'info' },
  'em-analise': { label: 't-status-review', tone: 'info' },
  aprovada: { label: 't-status-approved-f', tone: 'success' },
  paga: { label: 't-status-paid-f', tone: 'success' },
  recusada: { label: 't-status-rejected-f', tone: 'danger' },
}

export const procedureCatalog = [
  { id: 'consulta', label: 't-proc-consulta', price: 2500 },
  { id: 'hemograma', label: 't-proc-hemograma', price: 1800 },
  { id: 'eco', label: 't-proc-eco', price: 8400 },
  { id: 'rx', label: 't-proc-rx', price: 3200 },
]

export function invoiceTotal(invoice: { lines: InvoiceLine[] }) {
  return invoice.lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0)
}

let invoiceSeq = 1182
let lineSeq = 1
export function nextLineId() {
  lineSeq += 1
  return `line-${lineSeq}`
}

export const portal = reactive({
  profile: {
    name: 'Clínica São Lucas',
    nuit: '400 332 188',
    licence: '8821',
    address: 'Av. Julius Nyerere, 1120, Maputo',
    email: 'facturacao@saolucas.co.mz',
    phone: '+258 21 400 880',
    hours: 'Segunda a sexta, 07:30–19:00',
    iban: 'MZ59 0008 0000 4455 6677 8801 2',
    inNetwork: true,
  },
  beneficiaries: [
    { memberNumber: 'AM-10482', name: 'Helena Macuácua', relation: 't-holder', plan: 't-plan-family', status: 'activo', validUntil: '2026-12-31', holderName: 'Helena Macuácua', note: 't-note-helena' },
    { memberNumber: 'AM-10484', name: 'Inês Macuácua', relation: 't-relation-daughter', plan: 't-plan-family', status: 'activo', validUntil: '2026-12-31', holderName: 'Helena Macuácua', note: 't-note-ines' },
    { memberNumber: 'AM-22019', name: 'Carlos Sitoe', relation: 't-holder', plan: 't-plan-individual', status: 'suspenso', validUntil: '2026-09-30', holderName: 'Carlos Sitoe', note: 't-note-carlos' },
  ] as Beneficiary[],
  invoices: [
    { id: 'cft-1182', number: 'FT-2026-1182', beneficiaryName: 'Inês Macuácua', memberNumber: 'AM-10484', issueDate: '2026-11-28', serviceDate: '2026-11-28', status: 'submetida', lines: [{ label: 't-proc-eco', quantity: 1, unitPrice: 8400 }] },
    { id: 'cft-1099', number: 'FT-2026-1099', beneficiaryName: 'Carlos Sitoe', memberNumber: 'AM-22019', issueDate: '2026-10-02', serviceDate: '2026-10-02', status: 'recusada', rejection: 't-rejection-coverage', lines: [{ label: 't-proc-consulta', quantity: 1, unitPrice: 2500 }] },
    { id: 'cft-1044', number: 'FT-2026-1044', beneficiaryName: 'Helena Macuácua', memberNumber: 'AM-10482', issueDate: '2026-09-14', serviceDate: '2026-09-14', status: 'paga', lines: [{ label: 't-proc-rx', quantity: 1, unitPrice: 3200 }] },
  ] as ClinicInvoice[],
  payments: [
    { id: 'pay-12', reference: 'Lote 2026-12', status: 'em-processamento' as const, payDate: '2027-01-04', amount: 97300, invoices: 6 },
    { id: 'pay-11', reference: 'Lote 2026-11', status: 'pago' as const, payDate: '2026-12-02', amount: 186400, invoices: 12 },
  ],
  notices: [
    { id: 'cn-1', title: 't-notice-refused', body: 't-notice-refused-body', code: '', file: '', href: '/clinica/facturas/cft-1099', unread: true },
  ],
})

export function findBeneficiary(memberNumber: string) {
  return portal.beneficiaries.find((item) => item.memberNumber.toLowerCase() === memberNumber.toLowerCase())
}
export function searchBeneficiaries(term: string) {
  const query = term.trim().toLowerCase()
  if (query.length < 2) return []
  return portal.beneficiaries.filter((item) => `${item.name} ${item.memberNumber}`.toLowerCase().includes(query))
}
export function submitInvoice(input: { memberNumber: string; serviceDate: string; lines: InvoiceLine[]; facturaFile: string }) {
  const beneficiary = findBeneficiary(input.memberNumber)
  if (!beneficiary || beneficiary.status !== 'activo') return null
  invoiceSeq += 1
  const created: ClinicInvoice = {
    id: `cft-${invoiceSeq}`,
    number: `FT-2026-${invoiceSeq}`,
    beneficiaryName: beneficiary.name,
    memberNumber: beneficiary.memberNumber,
    issueDate: todayIso(),
    serviceDate: input.serviceDate,
    status: 'submetida',
    lines: input.lines.map((line) => ({ ...line })),
  }
  portal.invoices.unshift(created)
  portal.notices.unshift({ id: `cn-${created.id}`, title: 't-notice-invoice', body: 't-notice-invoice-body', code: created.number, file: input.facturaFile, href: `/clinica/facturas/${created.id}`, unread: true })
  return created
}
export function updateProfile(patch: { email: string; phone: string; hours: string }) {
  portal.profile.email = patch.email.trim()
  portal.profile.phone = patch.phone.trim()
  portal.profile.hours = patch.hours.trim()
}
export function markNoticeRead(id: string) {
  const notice = portal.notices.find((item) => item.id === id)
  if (notice) notice.unread = false
}
export function markAllNoticesRead() {
  portal.notices.forEach((notice) => { notice.unread = false })
}
