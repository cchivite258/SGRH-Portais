export type InvoiceStatusCode =
  | 'DRAFT'
  | 'PENDING'
  | 'SUBMITTED'
  | 'REJECTED'
  | 'DELETED'
  | 'PAID'
  | 'POSTED'
  | 'REVERSED'
  | 'CANCELLED'

export type InvoiceFlagCode = 'EXCEEDS_GLOBAL_LIMIT' | 'INSUFFICIENT_FUNDS' | 'ITEMS_FLAGGED' | 'UNFLAGGED'
export type InvoiceItemFlagCode = 'EXCEEDS_LIMIT' | 'FREQUENCY_FLAGGED' | 'INSUFFICIENT_FUNDS' | 'UNFLAGGED' | 'WAITING_PERIOD'
export type GenderCode = 'MALE' | 'FEMALE' | 'OTHER' | 'UNSPECIFIED'
export type RelationshipCode = 'SPOUSE' | 'CHILD' | 'PARENT' | 'OTHER'
export type HealthPlanStatusCode = 'INACTIVE' | 'ACTIVE' | 'CLOSED'
export type PaymentOrderTypeCode = 'DEDUCTION' | 'REFUND'
export type LimitPeriodCode = 'NONE' | 'DAY' | 'MONTH' | 'YEAR'

export type EmployeeSummary = {
  id: string
  employeeNumber?: string
  firstName?: string
  middleName?: string
  lastName?: string
  gender?: GenderCode
  birthDate?: string
  email?: string
  phone?: string
  mobile?: string
  hireDate?: string
  enabled?: boolean
  status?: string
}

export type DependentSummary = {
  id: string
  firstName?: string
  middleName?: string
  lastName?: string
  gender?: GenderCode
  birthDate?: string
  relationship?: RelationshipCode
  idCardNumber?: string
  enabled?: boolean
}

export type ServiceProviderSummary = {
  id: number
  code?: string
  name?: string
  description?: string
  address?: string
  phone?: string
  email?: string
}

export type CurrencySummary = {
  id: number
  name?: string
  symbol?: string
}

export type FileMetadataSummary = {
  id: string
  originalFilename?: string
  contentType?: string
  fileSize?: number
  extension?: string
}

export type CoveragePeriodSummary = {
  id: number
  name?: string
  startDate?: string
  endDate?: string
  status?: string
}

export type InvoiceItemSummary = {
  id: string
  unitPrice?: number
  quantity?: number
  totalAmount?: number
  description?: string
  contractAllowedHospitalProcedureId?: string
  invoiceId?: string
  flag?: InvoiceItemFlagCode
  taxRateId?: number
  taxRate?: {
    id: number
    name?: string
    rate?: number
  }
}

export type PortalInvoice = {
  id: string
  invoiceNumber?: string
  issueDate?: string
  serviceProvisionDate?: string
  dueDate?: string
  totalAmount?: number
  invoiceStatus?: InvoiceStatusCode
  flag?: InvoiceFlagCode
  employeeId?: string
  dependentId?: string
  isEmployeeInvoice?: boolean
  invoiceReferenceNumber?: string
  coveragePeriodId?: number
  contractId?: number
  areItemsFlagged?: boolean
  employee?: EmployeeSummary
  serviceProvider?: ServiceProviderSummary
  currency?: CurrencySummary
  invoiceAttachment?: FileMetadataSummary
  invoiceItems?: InvoiceItemSummary[]
  dependent?: DependentSummary
  coveragePeriod?: CoveragePeriodSummary
  reason?: { id: number; name?: string; description?: string }
}

export type PortalInvoiceItemRequest = {
  contractAllowedHospitalProcedure: string
  unitPrice: number
  quantity?: number
  taxRate?: number
  description?: string
}

export type PortalInvoiceSubmitRequest = {
  invoiceNumber: string
  issueDate: string
  serviceProvisionDate: string
  dueDate: string
  totalAmount: number
  serviceProvider: number
  currency: number
  dependent?: string
  invoiceReferenceNumber?: string
  items: PortalInvoiceItemRequest[]
}

export type PortalInvoiceUpdateRequest = {
  invoiceNumber: string
  issueDate: string
  serviceProvisionDate: string
  dueDate: string
  serviceProvider: number
  currency: number
  dependent?: string
  invoiceReferenceNumber?: string
}

export type HealthPlanLimitCode = 'FIXED_AMOUNT' | 'ANUAL_SALARY'
export type LimitTypeDefinitionCode = 'FIXED_AMOUNT' | 'PERCENTAGE'

export type ContractHealthPlanSummary = {
  id: string
  maxNumberOfDependents?: number
  childrenMaxAge?: number
  childrenInUniversityMaxAge?: number
  healthPlanLimit?: HealthPlanLimitCode | string
  fixedAmount?: number
  contractContributionPercentage?: number
  status?: HealthPlanStatusCode
  waitingPeriodDays?: number
}

export type PortalHealthPlan = {
  id: string
  allocatedBalance?: number
  usedBalance?: number
  remainingBalance?: number
  employeeId?: string
  contractHealthPlanId?: string
  status?: HealthPlanStatusCode
  startDate?: string
  endDate?: string
  closingDate?: string
  employee?: EmployeeSummary
  contractHealthPlan?: ContractHealthPlanSummary
}

export type HospitalProcedureTypeSummary = {
  id: number
  name?: string
  code?: string
  description?: string
  categoryName?: string
}

export type HospitalProcedureGroupSummary = {
  id: number
  name?: string
  code?: string
}

export type ContractHealthPlanProcedureSummary = {
  id: string
  fixedAmount?: number
  percentage?: number
  limitTypeDefinition?: LimitTypeDefinitionCode | string
  belongsToGroup?: boolean
  hospitalProcedureTypeId?: number
  hospitalProcedureGroupId?: number
  contractHealthPlanId?: string
  groupFixedAmount?: number
  groupPercentage?: number
  hospitalProcedureGroupLimit?: LimitTypeDefinitionCode | string
  limitsAreSharedInGroup?: boolean
  limitType?: LimitPeriodCode | string
  frequencyInterval?: number
  allowedFrequencyUse?: number
  waitingPeriodDays?: number
}

export type PortalHealthPlanLimit = {
  id: string
  allocatedBalance?: number
  usedBalance?: number
  remainingBalance?: number
  employeeHealthPlanId?: string
  contractHealthPlanHospitalProceduresId?: string
  hospitalProcedureTypeId?: number
  hospitalProcedureGroupId?: number
  dependentId?: string
  isEmployee?: boolean
  belongsToGroup?: boolean
  groupAllocatedBalance?: number
  groupUsedBalance?: number
  groupRemainingBalance?: number
  limitType?: LimitPeriodCode
  frequencyInterval?: number
  allowedFrequencyUse?: number
  countUsedFrequency?: number
  waitingPeriodDays?: number
  hospitalProcedureType?: HospitalProcedureTypeSummary
  hospitalProcedureGroup?: HospitalProcedureGroupSummary
  contractHealthPlanHospitalProcedures?: ContractHealthPlanProcedureSummary
}

export type PortalInvoiceSummary = {
  id: string
  invoiceNumber?: string
  issueDate?: string
  totalAmount?: number
  invoiceStatus?: InvoiceStatusCode
}

export type PortalHealthPlanUsage = {
  id: string
  billedAmount?: number
  allowedAmount?: number
  amountCovered?: number
  memberPaidAmount?: number
  employeeId?: string
  invoiceId?: string
  isEmployee?: boolean
  invoice?: PortalInvoiceSummary
}

export type PortalDependent = {
  id: string
  firstName?: string
  middleName?: string
  lastName?: string
  gender?: GenderCode
  birthDate?: string
  relationship?: RelationshipCode
  idCardNumber?: string
  enabled?: boolean
  employee?: EmployeeSummary
}

export type PortalPaymentOrderPeriod = {
  id: string
  type?: string
  year?: number
  month?: number
  startDate?: string
  endDate?: string
  status?: string
}

export type PortalPaymentOrder = {
  id: string
  startDate?: string
  endDate?: string
  employeeId?: string
  type?: PaymentOrderTypeCode
  totalRefund?: number
  totalDeduction?: number
  previousBalance?: number
  amountToPay?: number
  amountSettled?: number
  balance?: number
  paymentOrderPeriod?: PortalPaymentOrderPeriod
  employee?: EmployeeSummary
  details?: { invoice?: PortalInvoiceSummary }[]
}

export type PortalFormServiceProvider = {
  id: number
  code?: string
  name?: string
}

export type PortalFormCurrency = {
  id: number
  name?: string
  symbol?: string
}

export type PortalFormTaxRate = {
  id: number
  name?: string
  rate?: number
}

export type PortalPlanProcedure = {
  id: string
  hospitalProcedureTypeId?: number
  hospitalProcedureGroupId?: number
  hospitalProcedureType?: HospitalProcedureTypeSummary
  hospitalProcedureGroup?: HospitalProcedureGroupSummary
}
