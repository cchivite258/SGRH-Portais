<script lang="ts" setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { StatusPill } from '@/app/ui'
import { formatDate, invoiceStatusMeta, invoiceTotal, money, portal } from '@/portalClinica/data/store'

const route = useRoute()
const invoice = computed(() => portal.invoices.find((item) => item.id === (Array.isArray(route.params.id) ? route.params.id[0] : route.params.id)))
</script>

<template>
  <section v-if="invoice">
    <router-link class="back" to="/clinica/facturas">{{ $t('t-invoices') }}</router-link>
    <header class="page-head">
      <div><p class="kicker">{{ invoice.number }}</p><h1 class="page-title">{{ invoice.beneficiaryName }}</h1><p class="lede">{{ invoice.memberNumber }} · {{ formatDate(invoice.serviceDate) }}</p></div>
      <StatusPill :label="$t(invoiceStatusMeta[invoice.status].label)" :tone="invoiceStatusMeta[invoice.status].tone" />
    </header>
    <div v-if="invoice.rejection" class="callout" data-tone="danger" style="margin-bottom: 14px"><strong>{{ $t('t-why-refused') }}</strong><p>{{ $t(invoice.rejection) }}</p></div>
    <article class="card card-pad">
      <table class="data-table">
        <thead><tr><th>{{ $t('t-act') }}</th><th>{{ $t('t-qty') }}</th><th>{{ $t('t-price') }}</th><th>{{ $t('t-total') }}</th></tr></thead>
        <tbody>
          <tr v-for="(line, index) in invoice.lines" :key="index">
            <td>{{ $t(line.label) }}</td><td>{{ line.quantity }}</td><td>{{ money(line.unitPrice) }}</td><td class="amount">{{ money(line.quantity * line.unitPrice) }}</td>
          </tr>
        </tbody>
      </table>
      <p style="text-align: right"><strong>{{ $t('t-total') }} {{ money(invoiceTotal(invoice)) }}</strong></p>
    </article>
  </section>
  <section v-else class="card card-pad empty"><h2>{{ $t('t-invoice-missing') }}</h2></section>
</template>
