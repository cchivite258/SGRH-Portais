import { reactive } from 'vue'
import type { Tone } from '@/app/ui/types'
import { formatDate, longDate, money, ratio, todayIso } from '@/app/ui/utils'
import { getFirstApiErrorMessage } from '@/app/common/apiErrors'
import {
  employeeDependentService,
  employeeHealthPlanService,
  employeeInvoiceItemService,
  employeeInvoiceService,
  employeePaymentOrderService,
  employeeReportService,
} from '@/app/http/httpServiceProvider'
import type {
  InvoiceStatusCode,
  PortalDependent,
  PortalFormCurrency,
  PortalFormServiceProvider,
  PortalFormTaxRate,
  PortalHealthPlan,
  PortalHealthPlanLimit,
  PortalHealthPlanUsage,
  PortalInvoice,
  PortalInvoiceItemRequest,
  PortalInvoiceSubmitRequest,
  PortalInvoiceUpdateRequest,
  PortalPaymentOrder,
  PortalPlanProcedure,
  RelationshipCode,
} from '@/app/http/services/portal/employee/types'

export type { Tone }
export { formatDate, longDate, money, ratio, todayIso }
export type CareType = 'consulta' | 'medicamento' | 'exame' | 'internamento' | 'estomatologia'
export type RequestStatus = InvoiceStatusCode
export type InvoiceStatus = InvoiceStatusCode

export interface TimelineEvent {
  label: string
  detail: string
  at: string
  done: boolean
}

export interface RequestDocument {
  label: string
  fileName: string
}

export interface CareRequest {
  id: string
  code: string
  type: CareType
  beneficiaryId: string
  beneficiaryName: string
  provider: string
  serviceDate: string
  amount: number
  approvedAmount: number | null
  status: RequestStatus
  description: string
  requiredDocuments: string[]
  documents: RequestDocument[]
  timeline: TimelineEvent[]
  rejection?: string
}

export interface MemberInvoice {
  id: string
  number: string
  provider: string
  beneficiaryName: string
  issueDate: string
  amount: number
  covered: number
  status: InvoiceStatus
  note: string
  attachmentName?: string
  items?: { id: string; description: string; quantity: number; unitPrice: number; totalAmount: number; procedureId: string; taxRateId: string }[]
}

export interface Dependent {
  id: string
  name: string
  relation: string
  memberNumber: string
  active: boolean
  note: string
}

export const careTypes: { id: CareType; label: string; hint: string; requiredDocuments: string[] }[] = [
  { id: 'consulta', label: 't-care-consulta', hint: 't-care-consulta-hint', requiredDocuments: ['t-doc-invoice', 't-doc-payment'] },
  { id: 'medicamento', label: 't-care-medicamento', hint: 't-care-medicamento-hint', requiredDocuments: ['t-doc-invoice', 't-doc-prescription'] },
  { id: 'exame', label: 't-care-exame', hint: 't-care-exame-hint', requiredDocuments: ['t-doc-invoice', 't-doc-request'] },
  { id: 'internamento', label: 't-care-internamento', hint: 't-care-internamento-hint', requiredDocuments: ['t-doc-invoice', 't-doc-report'] },
  { id: 'estomatologia', label: 't-care-estomatologia', hint: 't-care-estomatologia-hint', requiredDocuments: ['t-doc-invoice', 't-doc-plan'] },
]

export const invoiceStatusCodes: InvoiceStatusCode[] = ['DRAFT', 'PENDING', 'SUBMITTED', 'REJECTED', 'DELETED', 'PAID', 'POSTED', 'REVERSED', 'CANCELLED']

export const requestStatusMeta: Record<RequestStatus, { label: string; tone: Tone }> = {
  DRAFT: { label: 't-status-draft', tone: 'info' },
  PENDING: { label: 't-status-pending', tone: 'warning' },
  SUBMITTED: { label: 't-status-submitted-f', tone: 'info' },
  REJECTED: { label: 't-status-rejected-f', tone: 'danger' },
  DELETED: { label: 't-status-deleted', tone: 'danger' },
  PAID: { label: 't-status-paid-f', tone: 'success' },
  POSTED: { label: 't-status-posted', tone: 'success' },
  REVERSED: { label: 't-status-reversed', tone: 'info' },
  CANCELLED: { label: 't-status-cancelled', tone: 'danger' },
}

export const invoiceStatusMeta = requestStatusMeta

export function statusMeta(status?: string) {
  const code = invoiceStatusOf(status)
  return requestStatusMeta[code]
}

const lockedStatuses: InvoiceStatusCode[] = ['POSTED', 'PAID', 'CANCELLED', 'REVERSED', 'DELETED']

export function canChangeRequest(status?: string) {
  return !lockedStatuses.includes(invoiceStatusOf(status))
}

export function careLabel(type: CareType) {
  return careTypes.find((item) => item.id === type)?.label || type
}

export function missingDocuments(request: CareRequest) {
  return request.requiredDocuments.filter((label) => !request.documents.some((document) => document.label === label))
}

const fullName = (...parts: Array<string | undefined>) => parts.filter(Boolean).join(' ').trim()

const relationKey = (relationship?: RelationshipCode) => {
  if (relationship === 'SPOUSE') return 't-relation-spouse'
  if (relationship === 'CHILD') return 't-relation-child'
  if (relationship === 'PARENT') return 't-relation-parent'
  return 't-relation-other'
}

const statusFromInvoice = (invoice: PortalInvoice) => {
  const raw = invoice.invoiceStatus as unknown
  if (typeof raw === 'string') return raw
  if (raw && typeof raw === 'object') {
    const record = raw as Record<string, unknown>
    if (typeof record.code === 'string') return record.code
    if (typeof record.name === 'string') return record.name
    if (typeof record.status === 'string') return record.status
  }
  const fallback = (invoice as PortalInvoice & { status?: unknown }).status
  return typeof fallback === 'string' ? fallback : undefined
}

const invoiceStatusOf = (status?: string): InvoiceStatusCode => {
  const code = String(status || '').trim().toUpperCase()
  return invoiceStatusCodes.includes(code as InvoiceStatusCode) ? code as InvoiceStatusCode : 'SUBMITTED'
}

const requestStatusOf = (status?: string): RequestStatus => invoiceStatusOf(status)

const amountOf = (value: unknown) => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0
  if (typeof value === 'string') {
    const parsed = Number(value.replace(/\s/g, '').replace(',', '.'))
    return Number.isFinite(parsed) ? parsed : 0
  }
  return 0
}

const beneficiaryOf = (invoice: PortalInvoice) => {
  if (invoice.dependent) return fullName(invoice.dependent.firstName, invoice.dependent.middleName, invoice.dependent.lastName)
  if (invoice.employee) return fullName(invoice.employee.firstName, invoice.employee.middleName, invoice.employee.lastName)
  return portal.profile.name
}

const coveredOf = (invoiceId: string, executions: PortalHealthPlanUsage[]) =>
  executions.filter((item) => item.invoiceId === invoiceId || item.invoice?.id === invoiceId)
    .reduce((sum, item) => sum + (item.amountCovered || 0), 0)

const mapInvoice = (invoice: PortalInvoice, executions: PortalHealthPlanUsage[]): MemberInvoice => ({
  id: invoice.id,
  number: invoice.invoiceNumber || invoice.id,
  provider: invoice.serviceProvider?.name || '',
  beneficiaryName: beneficiaryOf(invoice),
  issueDate: invoice.issueDate || '',
  amount: amountOf(invoice.totalAmount),
  covered: coveredOf(invoice.id, executions),
  status: invoiceStatusOf(statusFromInvoice(invoice)),
  note: invoice.invoiceReferenceNumber || invoice.reason?.description || invoice.reason?.name || '',
  attachmentName: invoice.invoiceAttachment?.originalFilename,
  items: (invoice.invoiceItems || []).map((item) => ({
    id: item.id,
    description: item.description || '',
    quantity: item.quantity || 0,
    unitPrice: amountOf(item.unitPrice),
    totalAmount: amountOf(item.totalAmount),
    procedureId: item.contractAllowedHospitalProcedureId || '',
    taxRateId: item.taxRateId ? String(item.taxRateId) : item.taxRate?.id ? String(item.taxRate.id) : '',
  })),
})

const mapRequest = (invoice: PortalInvoice, executions: PortalHealthPlanUsage[]): CareRequest => ({
  id: invoice.id,
  code: invoice.invoiceNumber || invoice.id,
  type: 'consulta',
  beneficiaryId: invoice.dependentId || 'self',
  beneficiaryName: beneficiaryOf(invoice),
  provider: invoice.serviceProvider?.name || '',
  serviceDate: invoice.serviceProvisionDate || invoice.issueDate || '',
  amount: amountOf(invoice.totalAmount),
  approvedAmount: coveredOf(invoice.id, executions) || null,
  status: requestStatusOf(statusFromInvoice(invoice)),
  description: invoice.invoiceReferenceNumber || invoice.invoiceItems?.[0]?.description || '',
  requiredDocuments: ['t-doc-invoice'],
  documents: invoice.invoiceAttachment?.originalFilename
    ? [{ label: 't-doc-invoice', fileName: invoice.invoiceAttachment.originalFilename }]
    : [],
  timeline: [
    { label: 't-tl-submitted', detail: 't-tl-complete', at: invoice.issueDate ? formatDate(invoice.issueDate) : '', done: true },
    { label: 't-status-review', detail: 't-tl-review-detail', at: '', done: invoiceStatusOf(statusFromInvoice(invoice)) !== 'DRAFT' && invoiceStatusOf(statusFromInvoice(invoice)) !== 'SUBMITTED' },
  ],
  rejection: invoice.reason?.description || invoice.reason?.name,
})

const mapDependent = (dependent: PortalDependent): Dependent => ({
  id: dependent.id,
  name: fullName(dependent.firstName, dependent.middleName, dependent.lastName),
  relation: relationKey(dependent.relationship),
  memberNumber: dependent.idCardNumber || dependent.id,
  active: dependent.enabled !== false,
  note: dependent.enabled === false ? 't-note-age' : 't-note-covered',
})

const mapLimit = (limit: PortalHealthPlanLimit) => ({
  id: limit.id,
  label: limit.hospitalProcedureType?.name || limit.hospitalProcedureGroup?.name || limit.id,
  used: limit.usedBalance || 0,
  ceiling: limit.allocatedBalance || 0,
  hint: limit.hospitalProcedureType?.description || limit.hospitalProcedureType?.categoryName || '',
})

const applyHealthPlan = (plan?: PortalHealthPlan) => {
  if (!plan) return
  const contractPlan = plan.contractHealthPlan
  portal.plan.name = 't-plan-family'
  portal.plan.status = plan.status === 'ACTIVE' ? 't-active' : 't-no-coverage'
  portal.plan.validFrom = plan.startDate || ''
  portal.plan.validUntil = plan.endDate || plan.closingDate || ''
  portal.plan.annualUsed = plan.usedBalance || 0
  portal.plan.annualCeiling = plan.allocatedBalance || 0
  portal.plan.annualRemaining = plan.remainingBalance ?? Math.max((plan.allocatedBalance || 0) - (plan.usedBalance || 0), 0)
  portal.plan.contractHealthPlanId = plan.contractHealthPlanId || contractPlan?.id || ''
  portal.plan.contributionPercentage = contractPlan?.contractContributionPercentage ?? null
  portal.plan.limitKind = contractPlan?.healthPlanLimit || ''
  portal.plan.fixedAmount = contractPlan?.fixedAmount ?? null
  portal.plan.waitingPeriodDays = contractPlan?.waitingPeriodDays ?? null
  portal.plan.maxDependents = contractPlan?.maxNumberOfDependents ?? null
  portal.plan.childrenMaxAge = contractPlan?.childrenMaxAge ?? null
  portal.plan.childrenUniversityMaxAge = contractPlan?.childrenInUniversityMaxAge ?? null
  if (plan.employee) {
    portal.profile.name = fullName(plan.employee.firstName, plan.employee.middleName, plan.employee.lastName) || portal.profile.name
    portal.profile.employeeNumber = plan.employee.employeeNumber || portal.profile.employeeNumber
    portal.profile.email = plan.employee.email || portal.profile.email
    portal.profile.phone = plan.employee.mobile || plan.employee.phone || portal.profile.phone
    portal.profile.admissionDate = plan.employee.hireDate || portal.profile.admissionDate
    portal.profile.memberNumber = plan.employee.employeeNumber || portal.profile.memberNumber
  }
}

export const portal = reactive({
  loading: false,
  loaded: false,
  error: '',
  profile: {
    name: '',
    role: 't-role-hr',
    department: 't-dept-hr',
    employeeNumber: '',
    memberNumber: '',
    email: '',
    phone: '',
    channel: 'email' as 'email' | 'sms',
    admissionDate: '',
    iban: '',
  },
  plan: {
    name: 't-plan-family',
    status: 't-active',
    validFrom: '',
    validUntil: '',
    annualUsed: 0,
    annualCeiling: 0,
    annualRemaining: 0,
    copay: 't-plan-copay',
    contractHealthPlanId: '',
    contributionPercentage: null as number | null,
    limitKind: '',
    fixedAmount: null as number | null,
    waitingPeriodDays: null as number | null,
    maxDependents: null as number | null,
    childrenMaxAge: null as number | null,
    childrenUniversityMaxAge: null as number | null,
  },
  invoiceForm: {
    loading: false,
    loaded: false,
    error: '',
    serviceProviders: [] as PortalFormServiceProvider[],
    currencies: [] as PortalFormCurrency[],
    taxRates: [] as PortalFormTaxRate[],
    procedures: [] as PortalPlanProcedure[],
  },
  dependents: [] as Dependent[],
  limits: [] as { id: string; label: string; used: number; ceiling: number; hint: string }[],
  planLimits: [] as PortalHealthPlanLimit[],
  invoiceRecords: [] as PortalInvoice[],
  requests: [] as CareRequest[],
  invoices: [] as MemberInvoice[],
  executions: [] as PortalHealthPlanUsage[],
  paymentOrders: [] as PortalPaymentOrder[],
  refunds: [] as PortalPaymentOrder[],
  deductions: [] as PortalPaymentOrder[],
  documents: [] as { id: string; name: string; group: string; date: string; detail: string }[],
  notices: [] as { id: string; title: string; body: string; code: string; href: string; unread: boolean }[],
})

export function people() {
  return [
    { id: 'self', name: portal.profile.name, relation: 't-holder', memberNumber: portal.profile.memberNumber, active: true, note: 't-note-covered' },
    ...portal.dependents,
  ]
}

export async function loadPortal() {
  portal.loading = true
  portal.error = ''
  try {
    const [plans, limits, dependents, invoices, executions, paymentOrders, refunds, deductions] = await Promise.all([
      employeeHealthPlanService.getHealthPlan({ size: 20, sortColumn: 'createdAt', direction: 'desc' }),
      employeeHealthPlanService.getHealthPlanLimits({ size: 500 }),
      employeeDependentService.getDependents({ size: 100 }),
      employeeInvoiceService.getInvoices({ size: 200, direction: 'desc' }),
      employeeHealthPlanService.getHealthPlanExecutions({ size: 200, direction: 'desc' }),
      employeePaymentOrderService.getPaymentOrders({ size: 100, direction: 'desc' }),
      employeeReportService.getRefundsReport({ size: 100, direction: 'desc' }),
      employeeReportService.getDeductionsReport({ size: 100, direction: 'desc' }),
    ])

    const currentPlan = plans.content.find((item) => item.status === 'ACTIVE') || plans.content[0]
    applyHealthPlan(currentPlan)
    portal.planLimits = limits.content
    portal.limits = limits.content.filter((item) => item.isEmployee !== false).map(mapLimit)
    portal.dependents = dependents.content.map(mapDependent)
    portal.executions = executions.content
    portal.invoiceRecords = invoices.content
    portal.invoices = invoices.content.map((item) => mapInvoice(item, executions.content))
    portal.requests = invoices.content.filter((item) => item.isEmployeeInvoice !== false).map((item) => mapRequest(item, executions.content))
    applyInvoiceFormCatalogs()
    portal.paymentOrders = paymentOrders.content
    portal.refunds = refunds.content
    portal.deductions = deductions.content
    portal.loaded = true
  } catch (error) {
    portal.error = getFirstApiErrorMessage(error, 'Não foi possível carregar os dados do portal.') || 'Não foi possível carregar os dados do portal.'
    throw error
  } finally {
    portal.loading = false
  }
}

const procedureIdOf = (limit: PortalHealthPlanLimit) =>
  limit.contractHealthPlanHospitalProceduresId || limit.contractHealthPlanHospitalProcedures?.id || ''

const applyInvoiceFormCatalogs = (dependentId?: string) => {
  const providers = new Map<number, PortalFormServiceProvider>()
  const currencies = new Map<number, PortalFormCurrency>()
  const taxRates = new Map<number, PortalFormTaxRate>(
    portal.invoiceForm.taxRates.map((item) => [item.id, item]),
  )
  portal.invoiceRecords.forEach((invoice) => {
    if (invoice.serviceProvider?.id) {
      providers.set(invoice.serviceProvider.id, {
        id: invoice.serviceProvider.id,
        code: invoice.serviceProvider.code,
        name: invoice.serviceProvider.name,
      })
    }
    if (invoice.currency?.id) {
      currencies.set(invoice.currency.id, {
        id: invoice.currency.id,
        name: invoice.currency.name,
        symbol: invoice.currency.symbol,
      })
    }
    ;(invoice.invoiceItems || []).forEach((item) => {
      const taxRateId = item.taxRate?.id || item.taxRateId
      if (!taxRateId) return
      const current = taxRates.get(taxRateId)
      taxRates.set(taxRateId, {
        id: taxRateId,
        name: item.taxRate?.name || current?.name,
        rate: item.taxRate?.rate ?? current?.rate,
      })
    })
  })

  const matchingLimits = portal.planLimits.filter((limit) => {
    if (dependentId) return limit.dependentId === dependentId
    return limit.isEmployee !== false
  })
  const sourceLimits = matchingLimits.length ? matchingLimits : portal.planLimits.filter((limit) => limit.isEmployee !== false)
  const procedures = new Map<string, PortalPlanProcedure>()
  sourceLimits.forEach((limit) => {
    const id = procedureIdOf(limit)
    if (!id || procedures.has(id)) return
    procedures.set(id, {
      id,
      hospitalProcedureTypeId: limit.hospitalProcedureTypeId,
      hospitalProcedureGroupId: limit.hospitalProcedureGroupId,
      hospitalProcedureType: limit.hospitalProcedureType,
      hospitalProcedureGroup: limit.hospitalProcedureGroup,
    })
  })

  portal.invoiceForm.serviceProviders = [...providers.values()]
  portal.invoiceForm.currencies = [...currencies.values()]
  portal.invoiceForm.taxRates = [...taxRates.values()]
  portal.invoiceForm.procedures = [...procedures.values()]
}

const rememberInvoice = (invoice: PortalInvoice) => {
  const index = portal.invoiceRecords.findIndex((item) => item.id === invoice.id)
  if (index >= 0) portal.invoiceRecords[index] = invoice
  else portal.invoiceRecords.unshift(invoice)
  portal.invoices = portal.invoiceRecords.map((item) => mapInvoice(item, portal.executions))
  portal.requests = portal.invoiceRecords.filter((item) => item.isEmployeeInvoice !== false).map((item) => mapRequest(item, portal.executions))
  applyInvoiceFormCatalogs()
}

export async function loadInvoice(id: string) {
  let invoice = await employeeInvoiceService.getInvoiceById(id)
  if (!invoice.invoiceItems?.length || !invoice.invoiceAttachment) {
    const invoices = await employeeInvoiceService.getInvoices({ size: 200, direction: 'desc' })
    invoice = invoices.content.find((item) => item.id === id) || invoice
  }
  if (!invoice?.id) throw new Error('Factura não encontrada')
  rememberInvoice(invoice)
  return mapInvoice(invoice, portal.executions)
}

export function procedureLabel(procedure: PortalPlanProcedure) {
  const type = procedure.hospitalProcedureType
  if (type?.code && type?.name) return `${type.code} - ${type.name}`
  return type?.name || procedure.hospitalProcedureGroup?.name || procedure.id
}

export type PlanProcedure = {
  id: string
  dependentId: string
  isEmployee: boolean
  code: string
  name: string
  category: string
  group: string
  description: string
  limitTypeDefinition: string
  percentage: number | null
  fixedAmount: number | null
  allocated: number
  used: number
  remaining: number
  belongsToGroup: boolean
  sharedInGroup: boolean
  groupAllocated: number
  groupUsed: number
  groupLimitKind: string
  groupFixedAmount: number | null
  groupPercentage: number | null
  limitType: string
  allowedFrequencyUse: number | null
  frequencyInterval: number | null
  countUsedFrequency: number | null
  waitingPeriodDays: number | null
}

const numberOrNull = (value: number | null | undefined) => (typeof value === 'number' && Number.isFinite(value) ? value : null)

const mapPlanProcedure = (limit: PortalHealthPlanLimit): PlanProcedure => {
  const rule = limit.contractHealthPlanHospitalProcedures
  const allocated = limit.allocatedBalance || 0
  const used = limit.usedBalance || 0
  return {
    id: limit.id,
    dependentId: limit.dependentId || '',
    isEmployee: limit.isEmployee !== false && !limit.dependentId,
    code: limit.hospitalProcedureType?.code || '',
    name: limit.hospitalProcedureType?.name || limit.hospitalProcedureGroup?.name || limit.id,
    category: limit.hospitalProcedureType?.categoryName || '',
    group: limit.hospitalProcedureGroup?.name || '',
    description: limit.hospitalProcedureType?.description || '',
    limitTypeDefinition: rule?.limitTypeDefinition || '',
    percentage: numberOrNull(rule?.percentage),
    fixedAmount: numberOrNull(rule?.fixedAmount),
    allocated,
    used,
    remaining: limit.remainingBalance ?? Math.max(allocated - used, 0),
    belongsToGroup: !!(limit.belongsToGroup || rule?.belongsToGroup),
    sharedInGroup: !!rule?.limitsAreSharedInGroup,
    groupAllocated: limit.groupAllocatedBalance || 0,
    groupUsed: limit.groupUsedBalance || 0,
    groupLimitKind: rule?.hospitalProcedureGroupLimit || '',
    groupFixedAmount: numberOrNull(rule?.groupFixedAmount),
    groupPercentage: numberOrNull(rule?.groupPercentage),
    limitType: limit.limitType || rule?.limitType || 'NONE',
    allowedFrequencyUse: numberOrNull(limit.allowedFrequencyUse ?? rule?.allowedFrequencyUse),
    frequencyInterval: numberOrNull(limit.frequencyInterval ?? rule?.frequencyInterval),
    countUsedFrequency: numberOrNull(limit.countUsedFrequency),
    waitingPeriodDays: numberOrNull(limit.waitingPeriodDays ?? rule?.waitingPeriodDays),
  }
}

export function planProcedures(dependentId?: string) {
  return portal.planLimits
    .filter((limit) => (dependentId ? limit.dependentId === dependentId : limit.isEmployee !== false))
    .map(mapPlanProcedure)
}

export function refreshInvoiceFormProcedures(dependentId?: string) {
  applyInvoiceFormCatalogs(dependentId)
}

async function loadInvoiceFormTaxRates() {
  const taxRates = await employeeInvoiceService.getTaxRates()
  if (!taxRates.length) return

  const merged = new Map<number, PortalFormTaxRate>(
    portal.invoiceForm.taxRates.map((item) => [item.id, item]),
  )
  taxRates.forEach((item) => {
    if (!item?.id) return
    merged.set(item.id, {
      id: item.id,
      name: item.name,
      rate: item.rate,
    })
  })
  portal.invoiceForm.taxRates = [...merged.values()]
}

export async function loadInvoiceForm() {
  portal.invoiceForm.loading = true
  portal.invoiceForm.error = ''
  try {
    if (!portal.loaded) await loadPortal()
    else applyInvoiceFormCatalogs()
    await loadInvoiceFormTaxRates()
    portal.invoiceForm.loaded = true
  } catch (error) {
    portal.invoiceForm.error = getFirstApiErrorMessage(error, 'Não foi possível carregar o formulário da factura.') || 'Não foi possível carregar o formulário da factura.'
    throw error
  } finally {
    portal.invoiceForm.loading = false
  }
}

export async function submitInvoice(invoice: PortalInvoiceSubmitRequest, attachment: File) {
  const result = await employeeInvoiceService.submitInvoice(invoice, attachment)
  if (result.status === 'success' && result.data) {
    try {
      await loadPortal()
    } catch {
      // A factura já foi criada; a lista actualiza-se no próximo carregamento.
    }
    return result.data
  }
  throw result.error
}

export async function updateInvoice(id: string, invoice: PortalInvoiceUpdateRequest) {
  const result = await employeeInvoiceService.updateInvoice(id, invoice)
  if (result.status === 'success' && result.data) {
    return loadInvoice(id)
  }
  throw result.error
}

export async function deleteInvoice(id: string) {
  await employeeInvoiceService.deleteInvoice(id)
  portal.invoiceRecords = portal.invoiceRecords.filter((item) => item.id !== id)
  portal.invoices = portal.invoices.filter((item) => item.id !== id)
  portal.requests = portal.requests.filter((item) => item.id !== id)
}

export async function saveEditedInvoice(
  id: string,
  invoice: PortalInvoiceUpdateRequest,
  items: Array<PortalInvoiceItemRequest & { id?: string }>,
  attachment?: File | null,
) {
  const current = portal.invoiceRecords.find((item) => item.id === id)
  if (current && !canChangeRequest(statusFromInvoice(current))) {
    throw new Error('Este pedido já não pode ser alterado.')
  }

  const updated = await employeeInvoiceService.updateInvoice(id, invoice)
  if (updated.status !== 'success') throw updated.error

  const originalIds = new Set((current?.invoiceItems || []).map((item) => item.id))
  const keptIds = new Set(items.map((item) => item.id).filter((itemId): itemId is string => Boolean(itemId)))
  for (const itemId of originalIds) {
    if (!keptIds.has(itemId)) await employeeInvoiceItemService.deleteItem(id, itemId)
  }
  for (const item of items) {
    const payload: PortalInvoiceItemRequest = {
      contractAllowedHospitalProcedure: item.contractAllowedHospitalProcedure,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      taxRate: item.taxRate,
      description: item.description,
    }
    const result = item.id && originalIds.has(item.id)
      ? await employeeInvoiceItemService.updateItem(id, item.id, payload)
      : await employeeInvoiceItemService.addItem(id, payload)
    if (result.status !== 'success') throw result.error
  }
  if (attachment) {
    const replaced = await employeeInvoiceService.replaceAttachment(id, attachment)
    if (replaced.status !== 'success') throw replaced.error
  }
  return loadInvoice(id)
}

export async function addInvoiceItem(invoiceId: string, item: PortalInvoiceItemRequest) {
  const result = await employeeInvoiceItemService.addItem(invoiceId, item)
  if (result.status === 'success') return loadInvoice(invoiceId)
  throw result.error
}

export async function updateInvoiceItem(invoiceId: string, itemId: string, item: PortalInvoiceItemRequest) {
  const result = await employeeInvoiceItemService.updateItem(invoiceId, itemId, item)
  if (result.status === 'success') return loadInvoice(invoiceId)
  throw result.error
}

export async function deleteInvoiceItem(invoiceId: string, itemId: string) {
  await employeeInvoiceItemService.deleteItem(invoiceId, itemId)
  return loadInvoice(invoiceId)
}

export async function downloadInvoiceAttachment(id: string, fileName?: string) {
  const blob = await employeeInvoiceService.downloadAttachment(id)
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName || `factura-${id}`
  link.click()
  URL.revokeObjectURL(url)
}

export async function replaceInvoiceAttachment(id: string, attachment: File) {
  const result = await employeeInvoiceService.replaceAttachment(id, attachment)
  if (result.status === 'success') return loadInvoice(id)
  throw result.error
}

export function submitRequest(input: {
  type: CareType
  beneficiaryId: string
  provider: string
  serviceDate: string
  amount: number
  description: string
  documents: RequestDocument[]
}) {
  const person = people().find((item) => item.id === input.beneficiaryId)
  const created: CareRequest = {
    id: `ped-${Date.now()}`,
    code: `PED-${Date.now()}`,
    type: input.type,
    beneficiaryId: input.beneficiaryId,
    beneficiaryName: person?.name || portal.profile.name,
    provider: input.provider.trim(),
    serviceDate: input.serviceDate,
    amount: input.amount,
    approvedAmount: null,
    status: 'SUBMITTED',
    description: input.description.trim(),
    requiredDocuments: careTypes.find((item) => item.id === input.type)?.requiredDocuments || [],
    documents: input.documents,
    timeline: [
      { label: 't-tl-submitted', detail: 't-tl-received-local', at: formatDate(todayIso()), done: true },
      { label: 't-tl-analysis', detail: 't-tl-not-started', at: '', done: false },
    ],
  }
  portal.requests.unshift(created)
  return created
}

export function addRequestDocument(id: string, label: string, fileName: string) {
  const request = portal.requests.find((item) => item.id === id)
  if (!request || !fileName) return
  const existing = request.documents.find((document) => document.label === label)
  if (existing) existing.fileName = fileName
  else request.documents.push({ label, fileName })
  if (request.status === 'DRAFT' && missingDocuments(request).length === 0) {
    request.status = 'SUBMITTED'
    request.timeline.push({ label: 't-tl-submitted', detail: 't-tl-back-queue', at: formatDate(todayIso()), done: true })
  }
}

export function updateProfile(patch: { email: string; phone: string; channel: 'email' | 'sms' }) {
  portal.profile.email = patch.email.trim()
  portal.profile.phone = patch.phone.trim()
  portal.profile.channel = patch.channel
}

export function markNoticeRead(id: string) {
  const notice = portal.notices.find((item) => item.id === id)
  if (notice) notice.unread = false
}

export function markAllNoticesRead() {
  portal.notices.forEach((notice) => {
    notice.unread = false
  })
}
