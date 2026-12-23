<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { StatusPill, UiButton } from '@/app/ui'
import { downloadInvoiceAttachment, formatDate, invoiceStatusMeta, loadInvoice, money, portal } from '@/portalColaborador/data/store'

const route = useRoute()
const loading = ref(false)
const invoiceId = computed(() => (Array.isArray(route.params.id) ? route.params.id[0] : route.params.id) || '')
const invoice = computed(() => portal.invoices.find((item) => item.id === invoiceId.value))

onMounted(async () => {
  if (!invoiceId.value) return
  loading.value = true
  try {
    await loadInvoice(invoiceId.value)
  } finally {
    loading.value = false
  }
})

const download = () => {
  if (!invoice.value) return
  downloadInvoiceAttachment(invoice.value.id, invoice.value.attachmentName)
}
</script>

<template>
  <section v-if="loading" class="card card-pad"><p class="muted">{{ $t('t-loading') }}</p></section>
  <section v-else-if="invoice">
    <router-link class="back" to="/colaborador/facturas">{{ $t('t-invoices') }}</router-link>
    <header class="page-head">
      <div><p class="kicker">{{ invoice.number }}</p><h1 class="page-title">{{ invoice.provider }}</h1><p class="lede">{{ invoice.note }}</p></div>
      <StatusPill :label="$t(invoiceStatusMeta[invoice.status].label)" :tone="invoiceStatusMeta[invoice.status].tone" />
    </header>
    <article class="card card-pad">
      <div class="meta">
        <div><span>{{ $t('t-beneficiary') }}</span><strong>{{ invoice.beneficiaryName }}</strong></div>
        <div><span>{{ $t('t-date') }}</span><strong>{{ formatDate(invoice.issueDate) }}</strong></div>
        <div><span>{{ $t('t-total') }}</span><strong>{{ money(invoice.amount) }}</strong></div>
        <div><span>{{ $t('t-covered') }}</span><strong>{{ money(invoice.covered) }}</strong></div>
      </div>
      <div v-if="invoice.attachmentName" style="margin-top: 16px">
        <UiButton icon="mdi-paperclip" @click="download">{{ $t('t-download-attachment') }}</UiButton>
        <p class="muted">{{ invoice.attachmentName }}</p>
      </div>
    </article>
    <article v-if="invoice.items?.length" class="card card-pad" style="margin-top: 14px">
      <h2 class="section-title">{{ $t('t-invoice-items') }}</h2>
      <table class="data-table">
        <thead><tr><th>{{ $t('t-description') }}</th><th>{{ $t('t-qty') }}</th><th class="amount">{{ $t('t-price') }}</th><th class="amount">{{ $t('t-total') }}</th></tr></thead>
        <tbody>
          <tr v-for="item in invoice.items" :key="item.id">
            <td>{{ item.description }}</td>
            <td>{{ item.quantity }}</td>
            <td class="amount">{{ money(item.unitPrice) }}</td>
            <td class="amount">{{ money(item.totalAmount) }}</td>
          </tr>
        </tbody>
      </table>
    </article>
  </section>
  <section v-else class="card card-pad empty"><h2>{{ $t('t-invoice-missing') }}</h2></section>
</template>
