<script lang="ts" setup>
import { computed } from 'vue'
import { PageHeader, StatusPill, UiButton } from '@/app/ui'
import { formatDate, invoiceStatusMeta, invoiceTotal, longDate, money, portal } from '@/portalClinica/data/store'

const openInvoices = computed(() => portal.invoices.filter((item) => item.status === 'submetida' || item.status === 'em-analise'))
const rejected = computed(() => portal.invoices.filter((item) => item.status === 'recusada'))
const nextPayment = computed(() => portal.payments.find((item) => item.status === 'em-processamento'))
</script>

<template>
  <section>
    <PageHeader :kicker="longDate()" :title="portal.profile.name" :lede="$t('t-clinic-home-lead')">
      <template #actions>
        <UiButton to="/clinica/elegibilidade" icon="mdi-shield-check-outline">{{ $t('t-check-eligibility') }}</UiButton>
      </template>
    </PageHeader>
    <div class="stats">
      <article class="card card-pad stat"><span>{{ $t('t-open') }}</span><strong>{{ openInvoices.length }}</strong></article>
      <article class="card card-pad stat"><span>{{ $t('t-to-review') }}</span><strong>{{ rejected.length }}</strong></article>
      <article v-if="nextPayment" class="card card-pad stat"><span>{{ $t('t-next-batch') }}</span><strong style="font-size: 1.1rem">{{ money(nextPayment.amount) }}</strong><span>{{ formatDate(nextPayment.payDate) }}</span></article>
    </div>
    <h2 class="section-title">{{ $t('t-recent-invoices') }}</h2>
    <div class="card card-pad">
      <div class="rows">
        <router-link v-for="item in portal.invoices" :key="item.id" class="row" :to="`/clinica/facturas/${item.id}`">
          <div><strong>{{ item.number }} · {{ item.beneficiaryName }}</strong><small>{{ item.memberNumber }}</small></div>
          <div class="amount">{{ money(invoiceTotal(item)) }}<StatusPill :label="$t(invoiceStatusMeta[item.status].label)" :tone="invoiceStatusMeta[item.status].tone" /></div>
        </router-link>
      </div>
    </div>
  </section>
</template>
