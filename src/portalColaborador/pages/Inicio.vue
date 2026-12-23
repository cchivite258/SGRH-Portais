<script lang="ts" setup>
import { computed } from 'vue'
import { Callout, PageHeader, StatusPill, UiButton } from '@/app/ui'
import { careLabel, formatDate, longDate, money, portal, ratio, requestStatusMeta } from '@/portalColaborador/data/store'

const firstName = computed(() => portal.profile.name.split(' ')[0])
const attention = computed(() => portal.requests.find((item) => item.status === 'DRAFT'))
const recent = computed(() => portal.requests.filter((item) => item.id !== attention.value?.id).slice(0, 3))
const inReview = computed(() => portal.requests.filter((item) => ['DRAFT', 'PENDING', 'SUBMITTED'].includes(item.status)))
const usedRatio = computed(() => ratio(portal.plan.annualUsed, portal.plan.annualCeiling))
</script>

<template>
  <section>
    <PageHeader
      :kicker="longDate()"
      :title="$t('t-hello', { name: firstName })"
      :lede="$t('t-home-lead', { plan: portal.plan.name.startsWith('t-') ? $t(portal.plan.name) : portal.plan.name, date: formatDate(portal.plan.validUntil) })"
    >
      <template #actions>
        <UiButton to="/colaborador/pedidos/novo" icon="mdi-cash-refund">{{ $t('t-ask-refund') }}</UiButton>
      </template>
    </PageHeader>
    <div class="grid-2">
      <article class="card card-pad plan-card">
        <p class="kicker">{{ portal.plan.name.startsWith('t-') ? $t(portal.plan.name) : portal.plan.name }} · {{ portal.profile.memberNumber }}</p>
        <div class="meter-label"><span>{{ $t('t-annual-used') }}</span><strong>{{ usedRatio }}%</strong></div>
        <div class="meter" :data-hot="usedRatio >= 80"><span :style="{ width: Math.min(usedRatio, 100) + '%' }" /></div>
        <p class="muted">{{ $t('t-amount-of', { used: money(portal.plan.annualUsed), total: money(portal.plan.annualCeiling) }) }}</p>
      </article>
      <Callout v-if="attention" :title="$t('t-request-stuck')">
        {{ $t('t-request-stuck-body', { code: attention.code }) }}
        <template #actions>
          <UiButton :to="`/colaborador/pedidos/${attention.id}`" icon="mdi-file-document-edit-outline">{{ $t('t-complete-request') }}</UiButton>
        </template>
      </Callout>
      <article v-else class="card card-pad">
        <strong>{{ $t('t-nothing-stuck') }}</strong>
        <p class="muted">{{ $t('t-nothing-stuck-body') }}</p>
      </article>
    </div>
    <div class="stats" style="margin-top: 14px">
      <article class="card card-pad stat"><span>{{ $t('t-in-review') }}</span><strong>{{ inReview.length }}</strong></article>
      <article class="card card-pad stat"><span>{{ $t('t-active-dependents') }}</span><strong>{{ portal.dependents.filter((item) => item.active).length }}</strong></article>
      <article class="card card-pad stat"><span>{{ $t('t-requests') }}</span><strong>{{ portal.requests.length }}</strong></article>
    </div>
    <h2 class="section-title">{{ $t('t-recent') }}</h2>
    <div class="card card-pad">
      <div class="rows">
        <router-link v-for="item in recent" :key="item.id" class="row" :to="`/colaborador/pedidos/${item.id}`">
          <div>
            <strong>{{ $t(careLabel(item.type)) }} · {{ item.beneficiaryName }}</strong>
            <small>{{ item.code }} · {{ item.provider }}</small>
          </div>
          <div class="amount">{{ money(item.amount) }}<StatusPill :label="$t(requestStatusMeta[item.status]?.label || item.status)" :tone="requestStatusMeta[item.status]?.tone || 'neutral'" /></div>
        </router-link>
      </div>
    </div>
  </section>
</template>
