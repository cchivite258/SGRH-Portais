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
import { formatDate, money, portal } from '@/portalClinica/data/store'

const { t } = useI18n()
const query = ref('')
const operator = ref<SearchOperator>('AND')
const rules = ref<SearchRule[]>([])
const fields = computed(() => [
  { id: 'reference', label: t('t-batch'), type: 'text' as const },
  { id: 'payDate', label: t('t-date'), type: 'date' as const },
  { id: 'invoices', label: t('t-invoices'), type: 'number' as const },
  { id: 'amount', label: t('t-amount'), type: 'number' as const },
  { id: 'status', label: t('t-status'), type: 'select' as const, options: [
    { value: 'pago', label: t('t-paid') },
    { value: 'em-processamento', label: t('t-processing') },
  ] },
])
const types = { reference: 'text', payDate: 'date', invoices: 'number', amount: 'number', status: 'select' } as const
const onSearch = (payload: { query: string; operator: SearchOperator; rules: SearchRule[] }) => {
  query.value = payload.query
  operator.value = payload.operator
  rules.value = payload.rules
}
const filtered = computed(() => portal.payments.filter((item) => matchAll(
  { reference: item.reference, payDate: item.payDate, invoices: item.invoices, amount: item.amount, status: item.status },
  types,
  query.value,
  item.reference,
  operator.value,
  rules.value,
)))
const { page, itemsPerPage, totalItems, totalPages, pageItems, rangeStart, rangeEnd } = usePagination(filtered)
</script>

<template>
  <section>
    <PageHeader :kicker="$t('t-receipts')" :title="$t('t-payments')" :lede="$t('t-payments-lead')" />
    <AdvancedSearch :fields="fields" :placeholder="$t('t-search-ph')" @search="onSearch" />
    <EmptyState v-if="!filtered.length" :title="$t('t-no-results')" />
    <div v-else class="card card-pad">
      <table class="data-table">
        <thead><tr><th>{{ $t('t-batch') }}</th><th>{{ $t('t-date') }}</th><th>{{ $t('t-invoices') }}</th><th>{{ $t('t-amount') }}</th><th>{{ $t('t-status') }}</th></tr></thead>
        <tbody>
          <tr v-for="item in pageItems" :key="item.id">
            <td>{{ item.reference }}</td>
            <td>{{ formatDate(item.payDate) }}</td>
            <td>{{ item.invoices }}</td>
            <td class="amount">{{ money(item.amount) }}</td>
            <td><StatusPill :label="item.status === 'pago' ? $t('t-paid') : $t('t-processing')" :tone="item.status === 'pago' ? 'success' : 'warning'" /></td>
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
