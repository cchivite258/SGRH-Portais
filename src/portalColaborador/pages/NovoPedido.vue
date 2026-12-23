<script lang="ts" setup>
import { computed, nextTick, onMounted, reactive, ref, watch } from "vue"
import { useRoute, useRouter } from "vue-router"
import { useI18n } from "vue-i18n"
import { getFirstApiErrorMessage } from "@/app/common/apiErrors"
import { PageHeader, UiButton, UiDate, UiInput, UiSelect } from "@/app/ui"
import {
  canChangeRequest,
  loadInvoice,
  loadInvoiceForm,
  money,
  people,
  portal,
  procedureLabel,
  refreshInvoiceFormProcedures,
  saveEditedInvoice,
  submitInvoice,
  todayIso,
} from "@/portalColaborador/data/store"
import type { PortalInvoiceSubmitRequest, PortalInvoiceUpdateRequest } from "@/app/http/services/portal/employee/types"
import { calculateInvoiceLineAmounts, calculateInvoiceTotals } from "@/portalColaborador/invoiceTotals"

type DraftItem = {
  id: string
  existingId?: string
  procedureId: string
  unitPrice: string
  quantity: string
  taxRateId: string
  description: string
}

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const doneId = ref("")
const submitting = ref(false)
const submitError = ref("")
const locked = ref(false)
const existingAttachment = ref("")
const attachment = ref<File | null>(null)
const editId = computed(() => {
  if (route.name !== "ColaboradorEditarPedido") return ""
  return (Array.isArray(route.params.id) ? route.params.id[0] : route.params.id) || ""
})
const isEdit = computed(() => Boolean(editId.value))
const dragging = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)
const errors = ref<Record<string, string>>({})
const itemErrors = ref<Record<string, Record<string, string>>>({})
const openDescriptions = ref<Record<string, boolean>>({})

const emptyItem = (): DraftItem => ({
  id: `item-${Date.now()}-${Math.random().toString(16).slice(2)}`,
  procedureId: "",
  unitPrice: "",
  quantity: "1",
  taxRateId: "",
  description: "",
})

const form = reactive({
  serviceProvider: "",
  isEmployeeInvoice: true,
  dependentId: "",
  invoiceNumber: "",
  serviceProvisionDate: todayIso(),
  issueDate: todayIso(),
  currency: "",
  dueDate: todayIso(),
  invoiceReferenceNumber: "",
  items: [emptyItem()] as DraftItem[],
})

const holder = computed(() => people()[0])
const dependents = computed(() => portal.dependents.filter((item) => item.active))
const dependentItems = computed(() => dependents.value.map((item) => ({ value: item.id, label: item.name })))
const coverageActive = computed(() => portal.plan.status === "t-active")
const catalogsReady = computed(() => portal.invoiceForm.loaded && !portal.invoiceForm.loading)

const providerItems = computed(() =>
  portal.invoiceForm.serviceProviders.map((item) => ({
    label: item.name || item.code || String(item.id),
    value: String(item.id),
  })),
)
const currencyItems = computed(() =>
  portal.invoiceForm.currencies.map((item) => ({
    label: item.name || item.symbol || String(item.id),
    value: String(item.id),
  })),
)
const procedureItems = computed(() =>
  portal.invoiceForm.procedures.map((item) => ({
    label: procedureLabel(item),
    value: item.id,
  })),
)
const taxItems = computed(() =>
  portal.invoiceForm.taxRates.map((item) => ({
    label: item.rate != null ? `${item.rate}%` : item.name || t("t-tax-id", { id: item.id }),
    value: String(item.id),
    rate: item.rate ? item.rate / 100 : 0,
  })),
)

const parseNumber = (value: string) => Number(String(value).replace(/\s/g, "").replace(",", "."))
const lineAmounts = (item: DraftItem) => {
  const tax = taxItems.value.find((entry) => entry.value === item.taxRateId)
  return calculateInvoiceLineAmounts(
    parseNumber(item.unitPrice) || 0,
    parseNumber(item.quantity) || 0,
    tax?.rate || 0,
  )
}
const totals = computed(() => {
  const value = calculateInvoiceTotals(form.items.map(lineAmounts))
  return {
    ...value,
    label: money(value.total),
    subTotalLabel: money(value.subTotal),
    taxLabel: money(value.taxAmount),
  }
})

const beneficiaryName = computed(() => {
  if (form.isEmployeeInvoice) return holder.value?.name || ""
  return dependents.value.find((item) => item.id === form.dependentId)?.name || t("t-select-dependent")
})

const fileSize = computed(() => {
  if (!attachment.value) return ""
  const kb = attachment.value.size / 1024
  return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(kb))} KB`
})

const defaultCurrencyId = () => {
  const currencies = portal.invoiceForm.currencies
  const metical = currencies.find((item) => {
    const label = `${item.name || ""} ${item.symbol || ""}`.toUpperCase()
    return label.includes("METICAL") || label.includes("MZN") || item.symbol === "MT"
  })
  return String((metical || currencies[0])?.id || "")
}

const fillFromInvoice = () => {
  const invoice = portal.invoiceRecords.find((item) => item.id === editId.value)
  if (!invoice) return
  if (!canChangeRequest(invoice.invoiceStatus)) {
    locked.value = true
    return
  }
  form.serviceProvider = String(invoice.serviceProvider?.id || "")
  form.isEmployeeInvoice = invoice.isEmployeeInvoice !== false && !invoice.dependentId
  form.dependentId = invoice.dependentId || ""
  form.invoiceNumber = invoice.invoiceNumber || ""
  form.serviceProvisionDate = invoice.serviceProvisionDate || todayIso()
  form.issueDate = invoice.issueDate || todayIso()
  form.currency = String(invoice.currency?.id || "")
  form.dueDate = invoice.dueDate || todayIso()
  form.invoiceReferenceNumber = invoice.invoiceReferenceNumber || ""
  existingAttachment.value = invoice.invoiceAttachment?.originalFilename || ""
  form.items = (invoice.invoiceItems || []).map((item) => ({
    id: item.id,
    existingId: item.id,
    procedureId: item.contractAllowedHospitalProcedureId || "",
    unitPrice: String(item.unitPrice ?? ""),
    quantity: String(item.quantity ?? "1"),
    taxRateId: item.taxRateId ? String(item.taxRateId) : item.taxRate?.id ? String(item.taxRate.id) : "",
    description: item.description || "",
  }))
  if (!form.items.length) form.items = [emptyItem()]
  refreshInvoiceFormProcedures(form.isEmployeeInvoice ? undefined : form.dependentId || undefined)
  ;(invoice.invoiceItems || []).forEach((item) => {
    const id = item.contractAllowedHospitalProcedureId
    if (!id || portal.invoiceForm.procedures.some((procedure) => procedure.id === id)) return
    portal.invoiceForm.procedures.push({
      id,
      hospitalProcedureType: { id: 0, name: item.description || id },
    })
  })
}

onMounted(async () => {
  try {
    await loadInvoiceForm()
    if (editId.value) {
      await loadInvoice(editId.value)
      fillFromInvoice()
    }
    if (!form.currency) form.currency = defaultCurrencyId()
    if (!form.serviceProvider && providerItems.value.length === 1) {
      form.serviceProvider = providerItems.value[0].value
    }
  } catch {
    // A mensagem da API fica em portal.invoiceForm.error.
  }
})

watch(
  () => [form.isEmployeeInvoice, form.dependentId] as const,
  ([isEmployeeInvoice, dependentId]) => {
    if (isEmployeeInvoice) form.dependentId = ""
    refreshInvoiceFormProcedures(isEmployeeInvoice ? undefined : dependentId || undefined)
    form.items.forEach((item) => {
      if (item.procedureId && !portal.invoiceForm.procedures.some((procedure) => procedure.id === item.procedureId)) {
        item.procedureId = ""
      }
    })
  },
)

const clearError = (key: string) => {
  if (!errors.value[key]) return
  const next = { ...errors.value }
  delete next[key]
  errors.value = next
}

const addItem = () => {
  form.items.push(emptyItem())
}

const isDescriptionOpen = (item: DraftItem) => openDescriptions.value[item.id] ?? Boolean(item.description)

const toggleDescription = (item: DraftItem) => {
  openDescriptions.value = { ...openDescriptions.value, [item.id]: !isDescriptionOpen(item) }
}

const removeItem = (id: string) => {
  if (form.items.length === 1) {
    form.items = [emptyItem()]
    return
  }
  form.items = form.items.filter((item) => item.id !== id)
}

const setFile = (file: File | null) => {
  attachment.value = file
  if (file) clearError("attachment")
}

const onFile = (event: Event) => {
  const input = event.target as HTMLInputElement
  setFile(input.files?.[0] || null)
  input.value = ""
}

const onDrop = (event: DragEvent) => {
  dragging.value = false
  setFile(event.dataTransfer?.files?.[0] || null)
}

const validate = () => {
  const next: Record<string, string> = {}
  const nextItems: Record<string, Record<string, string>> = {}

  if (!form.serviceProvider) next.serviceProvider = "t-err-service-provider"
  if (!form.isEmployeeInvoice && !dependents.value.find((item) => item.id === form.dependentId)) {
    next.dependentId = "t-err-dependent"
  }
  const invoiceNumber = form.invoiceNumber.trim()
  if (!invoiceNumber) next.invoiceNumber = "t-err-invoice-number"
  else if (invoiceNumber.length < 2 || invoiceNumber.length > 20) next.invoiceNumber = "t-err-invoice-number-length"
  if (!form.serviceProvisionDate) next.serviceProvisionDate = "t-err-service-date"
  else if (form.serviceProvisionDate > todayIso()) next.serviceProvisionDate = "t-err-future"
  if (!form.issueDate) next.issueDate = "t-err-issue-date"
  if (!form.currency) next.currency = "t-err-currency"
  if (!form.dueDate) next.dueDate = "t-err-due-date"
  if (!attachment.value && !existingAttachment.value) next.attachment = "t-err-invoice-file"

  form.items.forEach((item) => {
    const current: Record<string, string> = {}
    if (!item.procedureId) current.procedureId = "t-err-procedure"
    if (!(parseNumber(item.unitPrice) > 0)) current.unitPrice = "t-err-unit-price"
    if (!(parseNumber(item.quantity) > 0)) current.quantity = "t-err-quantity"
    if (Object.keys(current).length) nextItems[item.id] = current
  })

  if (Object.keys(nextItems).length) next.items = "t-err-invoice-items"
  if (!(totals.value.total > 0)) next.total = "t-err-amount"
  if (!coverageActive.value) next.coverage = "t-err-coverage-inactive"

  errors.value = next
  itemErrors.value = nextItems
  return Object.keys(next).length === 0
}

const focusFirstError = async () => {
  await nextTick()
  document.querySelector<HTMLElement>(".refund-form [data-invalid='true']")?.scrollIntoView({ behavior: "smooth", block: "center" })
}

const itemPayload = () => form.items.map((item) => ({
  id: item.existingId,
  contractAllowedHospitalProcedure: item.procedureId,
  unitPrice: parseNumber(item.unitPrice),
  quantity: Math.round(parseNumber(item.quantity)),
  taxRate: item.taxRateId ? Number(item.taxRateId) : undefined,
  description: item.description.trim() || undefined,
}))

const submit = async () => {
  submitError.value = ""
  if (!validate() || (!isEdit.value && !attachment.value)) {
    await focusFirstError()
    return
  }

  const items = itemPayload()
  submitting.value = true
  try {
    if (isEdit.value) {
      const payload: PortalInvoiceUpdateRequest = {
        invoiceNumber: form.invoiceNumber.trim(),
        issueDate: form.issueDate,
        serviceProvisionDate: form.serviceProvisionDate,
        dueDate: form.dueDate,
        serviceProvider: Number(form.serviceProvider),
        currency: Number(form.currency),
      }
      if (!form.isEmployeeInvoice && form.dependentId) payload.dependent = form.dependentId
      if (form.invoiceReferenceNumber.trim()) payload.invoiceReferenceNumber = form.invoiceReferenceNumber.trim()
      await saveEditedInvoice(editId.value, payload, items, attachment.value)
      doneId.value = editId.value
      return
    }

    const payload: PortalInvoiceSubmitRequest = {
      invoiceNumber: form.invoiceNumber.trim(),
      issueDate: form.issueDate,
      serviceProvisionDate: form.serviceProvisionDate,
      dueDate: form.dueDate,
      totalAmount: totals.value.total,
      serviceProvider: Number(form.serviceProvider),
      currency: Number(form.currency),
      items: items.map(({ id: _id, ...item }) => item),
    }

    if (!form.isEmployeeInvoice && form.dependentId) payload.dependent = form.dependentId
    if (form.invoiceReferenceNumber.trim()) payload.invoiceReferenceNumber = form.invoiceReferenceNumber.trim()
    const created = await submitInvoice(payload, attachment.value as File)
    doneId.value = created.id
  } catch (error) {
    const fallback = isEdit.value ? t("t-invoice-update-error") : t("t-invoice-submit-error")
    submitError.value = getFirstApiErrorMessage(error, fallback) || fallback
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="refund-form">
    <PageHeader :kicker="$t('t-refunds')" :title="$t(isEdit ? 't-edit-request' : 't-ask-refund')" :lede="$t(isEdit ? 't-edit-request-lead' : 't-new-request-lead')" />

    <article v-if="locked" class="card card-pad">
      <p>{{ $t("t-invoice-locked") }}</p>
      <UiButton class="mt-4" :to="`/colaborador/pedidos/${editId}`" icon="mdi-eye-outline">{{ $t("t-view") }}</UiButton>
    </article>

    <article v-else-if="doneId" class="card card-pad done-card">
      <v-icon icon="mdi-check-circle-outline" size="32" color="success" />
      <h2 class="page-title">{{ $t(isEdit ? "t-invoice-updated" : "t-invoice-submitted") }}</h2>
      <p class="lede">{{ $t(isEdit ? "t-invoice-updated-lead" : "t-invoice-submitted-lead") }}</p>
      <UiButton class="mt-4" icon="mdi-file-document-outline" @click="router.push(`/colaborador/pedidos/${doneId}`)">
        {{ $t("t-see-request") }}
      </UiButton>
    </article>

    <article v-else-if="portal.loading || portal.invoiceForm.loading" class="card card-pad">
      <p class="muted">{{ $t("t-loading") }}</p>
    </article>

    <div v-else-if="portal.invoiceForm.error || portal.error" class="callout" data-tone="danger">
      <strong>{{ $t("t-load-error") }}</strong>
      <p>{{ portal.invoiceForm.error || portal.error }}</p>
    </div>

    <form v-else-if="!locked" class="refund-layout" @submit.prevent="submit">
      <div class="refund-main">
        <div v-if="!coverageActive" class="callout" data-tone="danger">
          <strong>{{ $t("t-no-coverage") }}</strong>
          <p>{{ $t("t-err-coverage-inactive") }}</p>
        </div>
        <div v-if="submitError" class="callout" data-tone="danger">
          <strong>{{ $t("t-invoice-submit-error") }}</strong>
          <p>{{ submitError }}</p>
        </div>

        <article class="card card-pad">
          <header class="block-head">
            <span class="block-ico"><v-icon icon="mdi-account-outline" size="18" /></span>
            <div>
              <h2>{{ $t("t-who-beneficiary") }}</h2>
              <p>{{ $t("t-who-beneficiary-lead") }}</p>
            </div>
          </header>
          <div class="choices">
            <button class="choice" :class="{ on: form.isEmployeeInvoice }" type="button" @click="form.isEmployeeInvoice = true">
              <strong>{{ $t("t-holder") }}</strong>
              <small>{{ holder?.name }}</small>
            </button>
            <button
              class="choice"
              :class="{ on: !form.isEmployeeInvoice }"
              type="button"
              :disabled="!dependents.length"
              @click="form.isEmployeeInvoice = false"
            >
              <strong>{{ $t("t-dependent") }}</strong>
              <small>{{ dependents.length ? $t("t-select-dependent") : $t("t-no-dependents") }}</small>
            </button>
          </div>
          <label v-if="!form.isEmployeeInvoice" class="field required" :class="{ 'has-error': errors.dependentId }" :data-invalid="errors.dependentId ? 'true' : undefined">
            <span>{{ $t("t-dependent") }}</span>
            <UiSelect
              v-model="form.dependentId"
              :options="dependentItems"
              :placeholder="$t('t-select-dependent')"
              :invalid="!!errors.dependentId"
              :aria-label="$t('t-dependent')"
              @change="clearError('dependentId')"
            />
            <small v-if="errors.dependentId" class="error">{{ $t(errors.dependentId) }}</small>
          </label>
        </article>

        <article class="card card-pad">
          <header class="block-head">
            <span class="block-ico"><v-icon icon="mdi-file-document-outline" size="18" /></span>
            <div>
              <h2>{{ $t("t-invoice-data") }}</h2>
              <p>{{ $t("t-invoice-data-lead") }}</p>
            </div>
          </header>
          <div class="fields form-grid">
            <label class="field required span-2" :class="{ 'has-error': errors.serviceProvider }" :data-invalid="errors.serviceProvider ? 'true' : undefined">
              <span>{{ $t("t-service-provider") }}</span>
              <UiSelect
                v-model="form.serviceProvider"
                :options="providerItems"
                :placeholder="$t('t-select-service-provider')"
                :disabled="!catalogsReady"
                :invalid="!!errors.serviceProvider"
                :aria-label="$t('t-service-provider')"
                @change="clearError('serviceProvider')"
              />
              <small v-if="catalogsReady && !providerItems.length" class="hint">{{ $t("t-providers-from-invoices") }}</small>
              <small v-if="errors.serviceProvider" class="error">{{ $t(errors.serviceProvider) }}</small>
            </label>

            <label class="field required" :class="{ 'has-error': errors.invoiceNumber }" :data-invalid="errors.invoiceNumber ? 'true' : undefined">
              <span>{{ $t("t-invoice-number") }}</span>
              <UiInput v-model="form.invoiceNumber" maxlength="20" :placeholder="$t('t-enter-invoice-number')" :invalid="!!errors.invoiceNumber" :aria-label="$t('t-invoice-number')" @input="clearError('invoiceNumber')" />
              <small v-if="errors.invoiceNumber" class="error">{{ $t(errors.invoiceNumber) }}</small>
            </label>

            <label class="field">
              <span>{{ $t("t-invoice-reference") }}</span>
              <UiInput v-model="form.invoiceReferenceNumber" :placeholder="$t('t-enter-invoice-reference')" :aria-label="$t('t-invoice-reference')" />
            </label>

            <div class="field required" :class="{ 'has-error': errors.serviceProvisionDate }" :data-invalid="errors.serviceProvisionDate ? 'true' : undefined">
              <span>{{ $t("t-service-provision-date") }}</span>
              <UiDate v-model="form.serviceProvisionDate" :max="todayIso()" :invalid="!!errors.serviceProvisionDate" :aria-label="$t('t-service-provision-date')" @change="clearError('serviceProvisionDate')" />
              <small v-if="errors.serviceProvisionDate" class="error">{{ $t(errors.serviceProvisionDate) }}</small>
            </div>

            <div class="field required" :class="{ 'has-error': errors.issueDate }" :data-invalid="errors.issueDate ? 'true' : undefined">
              <span>{{ $t("t-issue-date") }}</span>
              <UiDate v-model="form.issueDate" :invalid="!!errors.issueDate" :aria-label="$t('t-issue-date')" @change="clearError('issueDate')" />
              <small v-if="errors.issueDate" class="error">{{ $t(errors.issueDate) }}</small>
            </div>

            <div class="field required" :class="{ 'has-error': errors.dueDate }" :data-invalid="errors.dueDate ? 'true' : undefined">
              <span>{{ $t("t-due-date") }}</span>
              <UiDate v-model="form.dueDate" :invalid="!!errors.dueDate" :aria-label="$t('t-due-date')" @change="clearError('dueDate')" />
              <small v-if="errors.dueDate" class="error">{{ $t(errors.dueDate) }}</small>
            </div>

            <label class="field required" :class="{ 'has-error': errors.currency }" :data-invalid="errors.currency ? 'true' : undefined">
              <span>{{ $t("t-currency") }}</span>
              <UiSelect
                v-model="form.currency"
                :options="currencyItems"
                :placeholder="$t('t-select-currency')"
                :invalid="!!errors.currency"
                :aria-label="$t('t-currency')"
                @change="clearError('currency')"
              />
              <small v-if="errors.currency" class="error">{{ $t(errors.currency) }}</small>
            </label>
          </div>
        </article>

        <article class="card card-pad" :data-invalid="errors.items ? 'true' : undefined">
          <header class="block-head">
            <span class="block-ico"><v-icon icon="mdi-clipboard-pulse-outline" size="18" /></span>
            <div>
              <h2>{{ $t("t-invoice-procedures") }}</h2>
              <p>{{ $t("t-invoice-items-lead") }}</p>
            </div>
          </header>
          <p v-if="errors.items" class="error">{{ $t(errors.items) }}</p>
          <p v-if="catalogsReady && !procedureItems.length" class="hint">{{ $t("t-procedures-from-plan") }}</p>

          <div class="item-table-wrap">
            <table class="item-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th class="required">{{ $t("t-hospital-procedure") }}</th>
                  <th class="required">{{ $t("t-unit-price") }}</th>
                  <th class="required">{{ $t("t-quantity") }}</th>
                  <th v-if="taxItems.length">{{ $t("t-tax-rate") }}</th>
                  <th>{{ $t("t-amount") }}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <template v-for="(item, index) in form.items" :key="item.id">
                  <tr>
                    <td class="idx">{{ index + 1 }}</td>
                    <td>
                      <UiSelect
                        v-model="item.procedureId"
                        compact
                        :options="procedureItems"
                        :placeholder="$t('t-select-procedure')"
                        :invalid="!!itemErrors[item.id]?.procedureId"
                        :aria-label="$t('t-hospital-procedure')"
                      />
                      <small v-if="itemErrors[item.id]?.procedureId" class="error">{{ $t(itemErrors[item.id].procedureId) }}</small>
                    </td>
                    <td>
                      <UiInput v-model="item.unitPrice" compact inputmode="decimal" :aria-label="$t('t-unit-price')" :placeholder="$t('t-unit-price')" :invalid="!!itemErrors[item.id]?.unitPrice" />
                      <small v-if="itemErrors[item.id]?.unitPrice" class="error">{{ $t(itemErrors[item.id].unitPrice) }}</small>
                    </td>
                    <td>
                      <UiInput v-model="item.quantity" compact inputmode="numeric" :aria-label="$t('t-quantity')" :placeholder="$t('t-quantity')" :invalid="!!itemErrors[item.id]?.quantity" />
                      <small v-if="itemErrors[item.id]?.quantity" class="error">{{ $t(itemErrors[item.id].quantity) }}</small>
                    </td>
                    <td v-if="taxItems.length">
                      <UiSelect
                        v-model="item.taxRateId"
                        compact
                        :options="taxItems"
                        :placeholder="$t('t-select-tax-rate')"
                        :aria-label="$t('t-tax-rate')"
                      />
                    </td>
                    <td class="amount">{{ money(lineAmounts(item).total) }}</td>
                    <td class="act">
                      <button class="icon-note" type="button" :aria-label="$t('t-description')" :aria-expanded="isDescriptionOpen(item)" @click="toggleDescription(item)">
                        <v-icon icon="mdi-text-box-outline" size="18" />
                      </button>
                      <button class="icon-remove" type="button" :aria-label="$t('t-remove-item')" @click="removeItem(item.id)">
                        <v-icon icon="mdi-trash-can-outline" size="18" />
                      </button>
                    </td>
                  </tr>
                  <tr v-if="isDescriptionOpen(item)" class="desc-row">
                    <td></td>
                    <td :colspan="taxItems.length ? 6 : 5">
                      <UiInput v-model="item.description" compact :aria-label="$t('t-description')" :placeholder="$t('t-description')" />
                    </td>
                  </tr>
                </template>
              </tbody>
            </table>
          </div>

          <UiButton variant="ghost" icon="mdi-plus" @click="addItem">{{ $t("t-add-procedure") }}</UiButton>
        </article>

        <article class="card card-pad" :data-invalid="errors.attachment ? 'true' : undefined">
          <header class="block-head">
            <span class="block-ico"><v-icon icon="mdi-paperclip" size="18" /></span>
            <div>
              <h2 :class="{ 'required-mark': !existingAttachment }">{{ $t("t-original-invoice") }}</h2>
              <p>{{ $t("t-drop-invoice-hint") }}</p>
            </div>
          </header>
          <button
            class="dropzone"
            :class="{ on: dragging, filled: !!attachment || !!existingAttachment, bad: !!errors.attachment }"
            type="button"
            @click="fileInput?.click()"
            @dragenter.prevent="dragging = true"
            @dragover.prevent="dragging = true"
            @dragleave.prevent="dragging = false"
            @drop.prevent="onDrop"
          >
            <v-icon :icon="attachment ? 'mdi-file-check-outline' : 'mdi-tray-arrow-up'" size="28" />
            <strong>{{ attachment ? attachment.name : existingAttachment || $t("t-drop-invoice") }}</strong>
            <span>{{ attachment || existingAttachment ? `${attachment ? `${fileSize} · ` : ""}${$t("t-replace-file")}` : $t("t-drop-invoice-hint") }}</span>
          </button>
          <input ref="fileInput" class="vh" type="file" accept=".pdf,image/*" :aria-label="$t('t-upload-original-invoice')" @change="onFile" />
          <div v-if="attachment" class="file-actions">
            <button class="text-btn" type="button" @click="setFile(null)">
              <v-icon icon="mdi-close" size="16" />
              {{ $t("t-remove-attachment") }}
            </button>
          </div>
          <small v-if="errors.attachment" class="error">{{ $t(errors.attachment) }}</small>
        </article>
      </div>

      <aside class="card card-pad refund-summary">
        <h2>{{ $t("t-invoice-summary") }}</h2>
        <dl>
          <div>
            <dt>{{ $t("t-who-beneficiary") }}</dt>
            <dd>{{ beneficiaryName }}</dd>
          </div>
          <div>
            <dt>{{ $t("t-invoice-procedures") }}</dt>
            <dd>{{ form.items.length }}</dd>
          </div>
          <div>
            <dt>{{ $t("t-original-invoice") }}</dt>
            <dd>{{ attachment?.name || existingAttachment || $t("t-summary-missing-file") }}</dd>
          </div>
        </dl>
        <div class="summary-total">
          <span>{{ $t("t-incidence-base") }}</span>
          <strong>{{ totals.subTotalLabel }}</strong>
        </div>
        <div class="summary-total">
          <span>{{ $t("t-rate") }}</span>
          <strong>{{ totals.taxLabel }}</strong>
        </div>
        <div class="summary-total">
          <span>{{ $t("t-total-amount") }}</span>
          <strong>{{ totals.label }}</strong>
        </div>
        <p v-if="errors.total" class="error">{{ $t(errors.total) }}</p>
        <div class="summary-actions">
          <UiButton type="submit" icon="mdi-send-outline" :disabled="submitting || !coverageActive">
            {{ submitting ? $t("t-loading") : $t(isEdit ? "t-save-request" : "t-submit-request") }}
          </UiButton>
          <UiButton to="/colaborador/pedidos" variant="ghost" icon="mdi-arrow-left">{{ $t("t-back-to-list") }}</UiButton>
        </div>
      </aside>
    </form>
  </section>
</template>

<style scoped>
.refund-form { display: grid; gap: 12px; }
.refund-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  gap: 12px;
  align-items: start;
}
.refund-main { display: grid; gap: 12px; }
.block-head { display: flex; gap: 10px; align-items: flex-start; margin-bottom: 14px; }
.block-head h2 { margin: 0; font-size: 0.95rem; font-weight: 600; }
.block-head p { margin: 2px 0 0; color: var(--muted); font-size: 0.8125rem; }
.choices + .field { margin-top: 14px; }
.block-ico {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: var(--accent-soft);
  color: var(--accent);
  flex: none;
}
.dropzone {
  width: 100%;
  min-height: 132px;
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 4px;
  padding: 18px;
  border: 1px dashed var(--line);
  border-radius: 12px;
  background: var(--hover);
  cursor: pointer;
  text-align: center;
}
.dropzone.on, .dropzone.filled { border-color: var(--accent); background: var(--accent-soft); }
.dropzone.bad { border-color: var(--danger); }
.dropzone strong { font-size: 0.875rem; }
.dropzone span { color: var(--muted); font-size: 0.75rem; }
.file-actions { margin-top: 8px; }
.text-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 0;
  background: transparent;
  color: var(--accent);
  cursor: pointer;
  font-weight: 600;
  padding: 0;
}
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.span-2 { grid-column: span 2; }
.item-table-wrap { overflow-x: auto; margin-bottom: 10px; }
.item-table { width: 100%; border-collapse: collapse; }
.item-table th {
  text-align: left;
  font-size: 11px;
  font-weight: 600;
  color: var(--muted);
  padding: 0 6px 6px;
  white-space: nowrap;
}
.item-table td { padding: 4px 6px; vertical-align: top; }
.item-table .idx { width: 28px; padding-top: 12px; font-weight: 700; }
.item-table .amount { padding-top: 12px; font-weight: 600; white-space: nowrap; text-align: right; }
.item-table .act { width: 68px; padding-top: 6px; white-space: nowrap; }
.icon-note {
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
}
.icon-note:hover { background: var(--hover); color: var(--ink); }
.item-table .desc-row td { padding-top: 0; padding-bottom: 8px; border-bottom: 1px solid var(--line); }
.item-table .desc-row :deep(.ui-input) { min-height: 32px; background: var(--hover); }
.icon-remove {
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--danger);
  cursor: pointer;
}
.icon-remove:hover { background: var(--danger-bg); }
.refund-summary { position: sticky; top: 86px; }
.refund-summary h2 { margin: 0 0 12px; font-size: 0.95rem; }
.refund-summary dl { margin: 0; display: grid; gap: 10px; }
.refund-summary dt { color: var(--muted); font-size: 12px; }
.refund-summary dd { margin: 2px 0 0; font-weight: 600; overflow-wrap: anywhere; }
.summary-total {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
  margin: 14px 0;
  padding-top: 12px;
  border-top: 1px solid var(--line);
}
.summary-total strong { font-size: 1.05rem; }
.summary-actions { display: grid; gap: 8px; }
.summary-actions :deep(.btn) { width: 100%; }
.done-card { display: grid; justify-items: start; gap: 6px; }
.hint { color: var(--muted); font-weight: 400; font-size: 12px; }
@media (max-width: 960px) {
  .refund-layout { grid-template-columns: 1fr; }
  .refund-summary { position: sticky; bottom: 72px; top: auto; z-index: 8; }
}
@media (max-width: 700px) {
  .form-grid, .span-2 { grid-template-columns: 1fr; grid-column: auto; }
}
</style>
