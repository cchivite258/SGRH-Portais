<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { getFirstApiErrorMessage } from '@/app/common/apiErrors'
import {
  ActionMenu,
  AdvancedSearch,
  EmptyState,
  ListingPagination,
  matchAll,
  PageHeader,
  StatusPill,
  UiButton,
  usePagination,
  type ActionMenuItem,
  type SearchOperator,
  type SearchRule,
} from '@/app/ui'
import { canChangeRequest, careLabel, deleteInvoice, downloadInvoiceAttachment, formatDate, invoiceStatusCodes, money, portal, requestStatusMeta } from '@/portalColaborador/data/store'

const { t } = useI18n()
const query = ref('')
const operator = ref<SearchOperator>('AND')
const rules = ref<SearchRule[]>([])
const statuses = invoiceStatusCodes
const actionError = ref('')
const pendingDelete = ref('')
const deleting = ref(false)
const fields = computed(() => [
  { id: 'code', label: t('t-request'), type: 'text' as const },
  { id: 'beneficiaryName', label: t('t-who'), type: 'text' as const },
  { id: 'provider', label: t('t-provider'), type: 'text' as const },
  { id: 'serviceDate', label: t('t-date'), type: 'date' as const },
  { id: 'amount', label: t('t-amount'), type: 'number' as const },
  { id: 'status', label: t('t-status'), type: 'select' as const, options: statuses.map((id) => ({ value: id, label: t(requestStatusMeta[id].label) })) },
])
const types = { code: 'text', beneficiaryName: 'text', provider: 'text', serviceDate: 'date', amount: 'number', status: 'select' } as const
const onSearch = (payload: { query: string; operator: SearchOperator; rules: SearchRule[] }) => {
  query.value = payload.query
  operator.value = payload.operator
  rules.value = payload.rules
}
const filtered = computed(() => portal.requests.filter((item) => matchAll(
  { code: item.code, beneficiaryName: item.beneficiaryName, provider: item.provider, serviceDate: item.serviceDate, amount: item.amount, status: item.status },
  types,
  query.value,
  `${item.code} ${item.provider} ${item.beneficiaryName}`,
  operator.value,
  rules.value,
)))
const { page, itemsPerPage, totalItems, totalPages, pageItems, rangeStart, rangeEnd } = usePagination(filtered)
const attachmentOf = (id: string) => portal.invoiceRecords.find((item) => item.id === id)?.invoiceAttachment
const attachmentName = (id: string) => attachmentOf(id)?.originalFilename || ''
const hasAttachment = (id: string) => Boolean(attachmentOf(id)?.id || attachmentOf(id)?.originalFilename)
const actionsFor = (item: { id: string; status: string }): ActionMenuItem[] => {
  const actions: ActionMenuItem[] = [
    { value: 'view', title: t('t-view'), icon: 'mdi-eye-outline', to: `/colaborador/pedidos/${item.id}` },
  ]
  if (canChangeRequest(item.status)) {
    actions.push({ value: 'edit', title: t('t-edit'), icon: 'mdi-pencil-outline', to: `/colaborador/pedidos/${item.id}/editar` })
  }
  if (hasAttachment(item.id)) {
    actions.push({ value: 'download', title: t('t-download-attachment'), icon: 'mdi-download-outline' })
  }
  if (canChangeRequest(item.status)) {
    actions.push({ value: 'delete', title: t('t-delete'), icon: 'mdi-delete-outline', danger: true })
  }
  return actions
}
const onAction = (value: string, id: string) => {
  if (value === 'download') download(id)
  if (value === 'delete') pendingDelete.value = id
}

const download = async (id: string) => {
  if (!hasAttachment(id)) return
  actionError.value = ''
  try {
    await downloadInvoiceAttachment(id, attachmentName(id))
  } catch (error) {
    actionError.value = getFirstApiErrorMessage(error, t('t-download-error')) || t('t-download-error')
  }
}

const confirmDelete = async () => {
  if (!pendingDelete.value) return
  deleting.value = true
  actionError.value = ''
  try {
    await deleteInvoice(pendingDelete.value)
    pendingDelete.value = ''
  } catch (error) {
    actionError.value = getFirstApiErrorMessage(error, t('t-delete-error')) || t('t-delete-error')
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <section>
    <PageHeader :kicker="$t('t-refunds')" :title="$t('t-requests')" :lede="$t('t-requests-lead')">
      <template #actions>
        <UiButton to="/colaborador/pedidos/novo" icon="mdi-plus">{{ $t('t-new-request') }}</UiButton>
      </template>
    </PageHeader>
    <p v-if="actionError" class="callout" data-tone="danger" style="margin-bottom: 12px">{{ actionError }}</p>
    <AdvancedSearch :fields="fields" :placeholder="$t('t-search-ph')" @search="onSearch" />
    <EmptyState v-if="!filtered.length" :title="$t('t-no-results')" />
    <div v-else class="card card-pad">
      <table class="data-table only-desktop">
        <thead><tr><th>{{ $t('t-request') }}</th><th>{{ $t('t-who') }}</th><th>{{ $t('t-provider') }}</th><th>{{ $t('t-date') }}</th><th class="amount">{{ $t('t-amount') }}</th><th>{{ $t('t-status') }}</th><th class="col-actions">{{ $t('t-action') }}</th></tr></thead>
        <tbody>
          <tr v-for="item in pageItems" :key="item.id">
            <td><router-link :to="`/colaborador/pedidos/${item.id}`">{{ item.code }}</router-link><div class="muted">{{ $t(careLabel(item.type)) }}</div></td>
            <td>{{ item.beneficiaryName }}</td><td>{{ item.provider }}</td><td>{{ formatDate(item.serviceDate) }}</td>
            <td class="amount">{{ money(item.amount) }}</td>
            <td><StatusPill :label="$t(requestStatusMeta[item.status]?.label || item.status)" :tone="requestStatusMeta[item.status]?.tone || 'neutral'" /></td>
            <td class="col-actions">
              <div class="row-actions">
                <ActionMenu :items="actionsFor(item)" @select="onAction($event, item.id)" />
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="only-mobile rows">
        <div v-for="item in pageItems" :key="item.id" class="row">
          <router-link :to="`/colaborador/pedidos/${item.id}`">
            <strong>{{ item.code }}</strong><small>{{ item.beneficiaryName }}</small>
          </router-link>
          <div class="amount">
            {{ money(item.amount) }}
            <div class="row-actions">
              <ActionMenu :items="actionsFor(item)" @select="onAction($event, item.id)" />
            </div>
          </div>
        </div>
      </div>
      <ListingPagination
        v-model:page="page"
        v-model:items-per-page="itemsPerPage"
        :total-items="totalItems"
        :total-pages="totalPages"
        :range-start="rangeStart"
        :range-end="rangeEnd"
      />
    </div>
    <div v-if="pendingDelete" class="dialog-scrim" @click.self="pendingDelete = ''">
      <div class="dialog" role="dialog" :aria-label="$t('t-delete-request')">
        <h2>{{ $t('t-delete-request') }}</h2>
        <p>{{ $t('t-delete-confirm') }}</p>
        <div class="dialog-actions">
          <UiButton variant="ghost" icon="mdi-close" @click="pendingDelete = ''">{{ $t('t-cancel') }}</UiButton>
          <UiButton icon="mdi-delete-outline" :disabled="deleting" @click="confirmDelete">{{ $t('t-confirm') }}</UiButton>
        </div>
      </div>
    </div>
  </section>
</template>
