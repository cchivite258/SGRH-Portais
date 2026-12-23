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
  usePagination,
  type SearchOperator,
  type SearchRule,
} from '@/app/ui'
import { formatDate, invoiceStatusCodes, invoiceStatusMeta, money, portal } from '@/portalColaborador/data/store'

const { t } = useI18n()
const query = ref('')
const operator = ref<SearchOperator>('AND')
const rules = ref<SearchRule[]>([])
const statuses = invoiceStatusCodes
const fields = computed(() => [
  { id: 'number', label: t('t-invoice'), type: 'text' as const },
  { id: 'provider', label: t('t-provider'), type: 'text' as const },
  { id: 'beneficiaryName', label: t('t-beneficiary'), type: 'text' as const },
  { id: 'issueDate', label: t('t-date'), type: 'date' as const },
  { id: 'amount', label: t('t-amount'), type: 'number' as const },
  { id: 'status', label: t('t-status'), type: 'select' as const, options: statuses.map((id) => ({ value: id, label: t(invoiceStatusMeta[id].label) })) },
])
const types = { number: 'text', provider: 'text', beneficiaryName: 'text', issueDate: 'date', amount: 'number', status: 'select' } as const
const onSearch = (payload: { query: string; operator: SearchOperator; rules: SearchRule[] }) => {
  query.value = payload.query
  operator.value = payload.operator
  rules.value = payload.rules
}
const filtered = computed(() => portal.invoices.filter((item) => matchAll(
  { number: item.number, provider: item.provider, beneficiaryName: item.beneficiaryName, issueDate: item.issueDate, amount: item.amount, status: item.status },
  types,
  query.value,
  `${item.number} ${item.provider} ${item.beneficiaryName}`,
  operator.value,
  rules.value,
)))
const { page, itemsPerPage, totalItems, totalPages, pageItems, rangeStart, rangeEnd } = usePagination(filtered)
</script>

<template>
  <section>
    <PageHeader :kicker="$t('t-network')" :title="$t('t-invoices')" :lede="$t('t-invoices-lead')" />
    <AdvancedSearch :fields="fields" :placeholder="$t('t-search-ph')" @search="onSearch" />
    <EmptyState v-if="!filtered.length" :title="$t('t-no-results')" />
    <div v-else class="card card-pad">
      <table class="data-table">
        <thead><tr><th>{{ $t('t-invoice') }}</th><th>{{ $t('t-provider') }}</th><th>{{ $t('t-beneficiary') }}</th><th>{{ $t('t-date') }}</th><th class="amount">{{ $t('t-amount') }}</th><th>{{ $t('t-status') }}</th></tr></thead>
        <tbody>
          <tr v-for="item in pageItems" :key="item.id">
            <td><router-link :to="`/colaborador/facturas/${item.id}`">{{ item.number }}</router-link></td>
            <td>{{ item.provider }}</td><td>{{ item.beneficiaryName }}</td><td>{{ formatDate(item.issueDate) }}</td>
            <td class="amount">{{ money(item.amount) }}</td>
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
