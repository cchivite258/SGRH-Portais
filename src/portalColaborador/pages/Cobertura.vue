<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { EmptyState, PageHeader, StatusPill } from '@/app/ui'
import { formatDate, money, planProcedures, portal, ratio, type PlanProcedure } from '@/portalColaborador/data/store'

const { t } = useI18n()
const query = ref('')
const category = ref('')
const beneficiaryId = ref('self')

const beneficiaries = computed(() => [
  { id: 'self', name: portal.profile.name || t('t-holder') },
  ...portal.dependents.map((person) => ({ id: person.id, name: person.name })),
])

const procedures = computed(() => planProcedures(beneficiaryId.value === 'self' ? undefined : beneficiaryId.value))

const categories = computed(() => {
  const names = [...new Set(procedures.value.map((item) => item.category).filter(Boolean))]
  return names.sort((a, b) => a.localeCompare(b, 'pt'))
})

const filtered = computed(() => {
  const term = query.value.trim().toLowerCase()
  return procedures.value.filter((item) => {
    if (category.value && item.category !== category.value) return false
    if (!term) return true
    return [item.code, item.name, item.category, item.group, item.description]
      .some((value) => value.toLowerCase().includes(term))
  })
})

const groups = computed(() => {
  const buckets = new Map<string, PlanProcedure[]>()
  filtered.value.forEach((item) => {
    const key = item.group || item.category || t('t-ungrouped')
    const list = buckets.get(key) || []
    list.push(item)
    buckets.set(key, list)
  })
  return [...buckets.entries()]
    .sort(([a], [b]) => a.localeCompare(b, 'pt'))
    .map(([name, items]) => ({
      name,
      items: items.sort((a, b) => a.name.localeCompare(b.name, 'pt')),
      shared: items.find((item) => item.sharedInGroup && item.groupAllocated > 0),
    }))
})

const planLede = computed(() => {
  if (portal.plan.contributionPercentage != null) {
    return t('t-plan-copay-percent', { percent: portal.plan.contributionPercentage })
  }
  return t(portal.plan.copay)
})

const planName = computed(() => (portal.plan.name.startsWith('t-') ? t(portal.plan.name) : portal.plan.name))

const limitKindLabel = computed(() => {
  if (portal.plan.limitKind === 'FIXED_AMOUNT') return t('t-limit-fixed')
  if (portal.plan.limitKind === 'ANUAL_SALARY') return t('t-limit-annual-salary')
  return portal.plan.limitKind || '—'
})

const coverageLabel = (item: PlanProcedure) => {
  if (item.limitTypeDefinition === 'PERCENTAGE' && item.percentage != null) return t('t-percent-value', { value: item.percentage })
  if (item.limitTypeDefinition === 'FIXED_AMOUNT' && item.fixedAmount != null) return money(item.fixedAmount)
  if (item.percentage != null) return t('t-percent-value', { value: item.percentage })
  if (item.fixedAmount != null) return money(item.fixedAmount)
  return '—'
}

const frequencyLabel = (item: PlanProcedure) => {
  if (!item.limitType || item.limitType === 'NONE' || item.allowedFrequencyUse == null) return t('t-limit-type-none')
  const period = item.limitType === 'DAY'
    ? t('t-limit-type-day')
    : item.limitType === 'MONTH'
      ? t('t-limit-type-month')
      : item.limitType === 'YEAR'
        ? t('t-limit-type-year')
        : item.limitType
  const interval = item.frequencyInterval && item.frequencyInterval > 1 ? `${item.frequencyInterval} ` : ''
  return t('t-frequency-rule', {
    used: item.countUsedFrequency ?? 0,
    allowed: item.allowedFrequencyUse,
    period: `${interval}${period}`.trim(),
  })
}

const waitingLabel = (days: number | null) => (days == null ? '—' : t('t-waiting-days', { days }))
const optionalNumber = (value: number | null) => (value == null ? '—' : String(value))
</script>

<template>
  <section>
    <PageHeader :kicker="$t('t-plan')" :title="$t('t-your-coverage')" :lede="planLede" />

    <article v-if="portal.loading && !portal.loaded" class="card card-pad">
      <p class="muted">{{ $t('t-loading') }}</p>
    </article>
    <div v-else-if="portal.error" class="callout" data-tone="danger">
      <strong>{{ $t('t-load-error') }}</strong>
      <p>{{ portal.error }}</p>
    </div>
    <template v-else>

    <article class="card card-pad plan-card">
      <div class="meta">
        <div><span>{{ $t('t-plan') }}</span><strong>{{ planName }}</strong></div>
        <div><span>{{ $t('t-status') }}</span><strong>{{ $t(portal.plan.status) }}</strong></div>
        <div><span>{{ $t('t-valid-from') }}</span><strong>{{ portal.plan.validFrom ? formatDate(portal.plan.validFrom) : '—' }}</strong></div>
        <div><span>{{ $t('t-valid-until') }}</span><strong>{{ portal.plan.validUntil ? formatDate(portal.plan.validUntil) : '—' }}</strong></div>
        <div><span>{{ $t('t-beneficiary') }}</span><strong>{{ portal.profile.memberNumber || '—' }}</strong></div>
        <div><span>{{ $t('t-contribution') }}</span><strong>{{ portal.plan.contributionPercentage != null ? $t('t-percent-value', { value: portal.plan.contributionPercentage }) : '—' }}</strong></div>
        <div><span>{{ $t('t-health-plan-limit') }}</span><strong>{{ limitKindLabel }}</strong></div>
        <div><span>{{ $t('t-plan-ceiling') }}</span><strong>{{ money(portal.plan.annualCeiling) }}</strong></div>
        <div><span>{{ $t('t-plan-used') }}</span><strong>{{ money(portal.plan.annualUsed) }}</strong></div>
        <div><span>{{ $t('t-plan-remaining') }}</span><strong>{{ money(portal.plan.annualRemaining) }}</strong></div>
        <div><span>{{ $t('t-waiting-period') }}</span><strong>{{ waitingLabel(portal.plan.waitingPeriodDays) }}</strong></div>
        <div><span>{{ $t('t-max-dependents') }}</span><strong>{{ optionalNumber(portal.plan.maxDependents) }}</strong></div>
        <div><span>{{ $t('t-children-max-age') }}</span><strong>{{ optionalNumber(portal.plan.childrenMaxAge) }}</strong></div>
        <div><span>{{ $t('t-university-max-age') }}</span><strong>{{ optionalNumber(portal.plan.childrenUniversityMaxAge) }}</strong></div>
      </div>
      <div class="meter-label plan-meter">
        <span>{{ $t('t-annual-used') }}</span>
        <strong>{{ ratio(portal.plan.annualUsed, portal.plan.annualCeiling) }}%</strong>
      </div>
      <div class="meter" :data-hot="ratio(portal.plan.annualUsed, portal.plan.annualCeiling) >= 80">
        <span :style="{ width: Math.min(ratio(portal.plan.annualUsed, portal.plan.annualCeiling), 100) + '%' }" />
      </div>
    </article>

    <h2 class="section-title">{{ $t('t-plan-procedures') }}</h2>
    <p class="lede procedures-lead">{{ $t('t-plan-procedures-lead') }}</p>

    <div class="toolbar">
      <div class="filters" role="group" :aria-label="$t('t-view-limits-of')">
        <button
          v-for="person in beneficiaries"
          :key="person.id"
          class="chip"
          type="button"
          :aria-pressed="beneficiaryId === person.id"
          @click="beneficiaryId = person.id"
        >
          {{ person.name }}
        </button>
      </div>
      <label class="search">
        <span class="vh">{{ $t('t-search') }}</span>
        <input v-model="query" type="search" :placeholder="$t('t-search-procedure')" />
      </label>
      <div v-if="categories.length" class="filters" role="group" :aria-label="$t('t-category')">
        <button class="chip" type="button" :aria-pressed="!category" @click="category = ''">{{ $t('t-all-procedures') }}</button>
        <button
          v-for="name in categories"
          :key="name"
          class="chip"
          type="button"
          :aria-pressed="category === name"
          @click="category = name"
        >
          {{ name }}
        </button>
      </div>
    </div>

    <EmptyState
      v-if="!procedures.length"
      :title="$t('t-no-procedures')"
      :message="$t('t-procedures-from-plan')"
    />
    <EmptyState
      v-else-if="!filtered.length"
      :title="$t('t-no-procedures-match')"
      :message="$t('t-search-procedure')"
    />

    <div v-else class="stack">
      <article v-for="group in groups" :key="group.name" class="card card-pad">
        <header class="group-head">
          <div>
            <h3>{{ group.name }}</h3>
            <p class="muted">{{ $t('t-procedure-count', { count: group.items.length }) }}</p>
          </div>
          <p v-if="group.shared" class="muted">
            {{ $t('t-shared-group-limit') }}:
            {{ $t('t-amount-of', { used: money(group.shared.groupUsed), total: money(group.shared.groupAllocated) }) }}
          </p>
        </header>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>{{ $t('t-procedure') }}</th>
                <th>{{ $t('t-coverage-rule') }}</th>
                <th>{{ $t('t-usage') }}</th>
                <th>{{ $t('t-frequency') }}</th>
                <th>{{ $t('t-waiting-period') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in group.items" :key="item.id">
                <td>
                  <strong>{{ item.code ? `${item.code} · ${item.name}` : item.name }}</strong>
                  <small>{{ [item.category, item.group].filter(Boolean).join(' · ') || '—' }}</small>
                  <small v-if="item.description">{{ item.description }}</small>
                </td>
                <td>{{ coverageLabel(item) }}</td>
                <td>
                  <div class="usage">
                    <span>{{ $t('t-amount-of', { used: money(item.used), total: money(item.allocated) }) }}</span>
                    <div class="meter" :data-hot="ratio(item.used, item.allocated) >= 80">
                      <span :style="{ width: Math.min(ratio(item.used, item.allocated), 100) + '%' }" />
                    </div>
                  </div>
                </td>
                <td>{{ frequencyLabel(item) }}</td>
                <td>{{ waitingLabel(item.waitingPeriodDays) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>
    </div>

    <h2 class="section-title">{{ $t('t-who-covered') }}</h2>
    <div class="choices">
      <article class="choice" style="cursor: default">
        <strong>{{ portal.profile.name }}</strong>
        <small>{{ $t('t-holder') }} · {{ portal.profile.memberNumber }}</small>
        <StatusPill :label="$t('t-active')" tone="success" />
      </article>
      <article v-for="person in portal.dependents" :key="person.id" class="choice" style="cursor: default">
        <strong>{{ person.name }}</strong>
        <small>{{ $t(person.relation) }} · {{ person.memberNumber }}</small>
        <em>{{ $t(person.note) }}</em>
        <StatusPill :label="person.active ? $t('t-active') : $t('t-no-coverage')" :tone="person.active ? 'success' : 'neutral'" />
      </article>
    </div>
    </template>
  </section>
</template>

<style scoped>
.plan-meter { margin-top: 14px; }
.procedures-lead { margin: 0 0 12px; }
.group-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: flex-start;
  margin-bottom: 10px;
}
.group-head h3 { margin: 0; font-size: 0.9rem; }
.group-head p { margin: 2px 0 0; }
.table-wrap { overflow-x: auto; }
.data-table small { display: block; color: var(--muted); font-weight: 400; margin-top: 2px; }
.usage { display: grid; gap: 6px; min-width: 160px; }
.usage span { font-variant-numeric: tabular-nums; }
@media (max-width: 800px) {
  .group-head { flex-direction: column; }
}
</style>
