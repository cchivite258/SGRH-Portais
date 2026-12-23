<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  AdvancedSearch,
  EmptyState,
  ListingPagination,
  matchAll,
  PageHeader,
  StatusPill,
  UiButton,
  usePagination,
  type SearchOperator,
  type SearchRule,
} from '@/app/ui'
import { formatDate, invoiceStatusMeta, invoiceTotal, money, portal, type InvoiceStatus } from '@/portalClinica/data/store'

const { t } = useI18n()
const query = ref('')
const operator = ref<SearchOperator>('AND')
const rules = ref<SearchRule[]>([])
const statuses: InvoiceStatus[] = ['submetida', 'em-analise', 'aprovada', 'paga', 'recusada']
const fields = computed(() => [
  { id: 'number', label: t('t-invoice'), type: 'text' as const },
  { id: 'beneficiaryName', label: t('t-beneficiary'), type: 'text' as const },
  { id: 'memberNumber', label: t('t-number-or-name'), type: 'text' as const },
  { id: 'serviceDate', label: t('t-date'), type: 'date' as const },
  { id: 'amount', label: t('t-amount'), type: 'number' as const },
  { id: 'status', label: t('t-status'), type: 'select' as const, options: statuses.map((id) => ({ value: id, label: t(invoiceStatusMeta[id].label) })) },
])
const types = { number: 'text', beneficiaryName: 'text', memberNumber: 'text', serviceDate: 'date', amount: 'number', status: 'select' } as const
const onSearch = (payload: { query: string; operator: SearchOperator; rules: SearchRule[] }) => {
  query.value = payload.query
  operator.value = payload.operator
  rules.value = payload.rules
}
const filtered = computed(() => portal.invoices.filter((item) => matchAll(
  { number: item.number, beneficiaryName: item.beneficiaryName, memberNumber: item.memberNumber, serviceDate: item.serviceDate, amount: invoiceTotal(item), status: item.status },
  types,
  query.value,
  `${item.number} ${item.beneficiaryName} ${item.memberNumber}`,
  operator.value,
  rules.value,
)))
const { page, itemsPerPage, totalItems, totalPages, pageItems, rangeStart, rangeEnd } = usePagination(filtered)
</script>

<template>
  <section>
    <PageHeader :kicker="$t('t-billing')" :title="$t('t-invoices')" :lede="$t('t-invoices-clinic-lead')">
      <template #actions>
        <UiButton to="/clinica/facturas/nova" icon="mdi-file-document-plus-outline">{{ $t('t-new-invoice') }}</UiButton>
      </template>
    </PageHeader>
    <AdvancedSearch :fields="fields" :placeholder="$t('t-search-ph')" @search="onSearch" />
    <EmptyState v-if="!filtered.length" :title="$t('t-no-results')" />
    <div v-else class="card card-pad">
      <table class="data-table">
        <thead><tr><th>{{ $t('t-invoice') }}</th><th>{{ $t('t-beneficiary') }}</th><th>{{ $t('t-date') }}</th><th>{{ $t('t-amount') }}</th><th>{{ $t('t-status') }}</th></tr></thead>
        <tbody>
          <tr v-for="item in pageItems" :key="item.id">
            <td><router-link :to="`/clinica/facturas/${item.id}`">{{ item.number }}</router-link></td>
            <td>{{ item.beneficiaryName }}<div class="muted">{{ item.memberNumber }}</div></td>
            <td>{{ formatDate(item.serviceDate) }}</td>
            <td class="amount">{{ money(invoiceTotal(item)) }}</td>
            <td><StatusPill :label="$t(invoiceStatusMeta[item.status].label)" :tone="invoiceStatusMeta[item.status].tone" /></td>
          </tr>
        </tbody>
      </table>
      <ListingPagination
        v-model:page="page"
        v-model:items-per-page="itemsPerPage"
        :total-items="totalItems"
        :total-pages="totalPages"
        :range-start="rangeStart"
        :range-end="rangeEnd"
      />
    </div>
  </section>
</template>
