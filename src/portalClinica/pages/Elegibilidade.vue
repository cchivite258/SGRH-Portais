<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { StatusPill, UiInput } from '@/app/ui'
import { formatDate, searchBeneficiaries, type Beneficiary } from '@/portalClinica/data/store'

const router = useRouter()
const term = ref('')
const selected = ref<Beneficiary | null>(null)
const searched = ref(false)
const results = computed(() => searchBeneficiaries(term.value))
const runSearch = () => {
  searched.value = true
  selected.value = results.value.length === 1 ? results.value[0] : null
}
const pick = (person: Beneficiary) => { selected.value = person; searched.value = true; term.value = person.memberNumber }
</script>

<template>
  <section>
    <header class="page-head"><div><p class="kicker">{{ $t('t-before-act') }}</p><h1 class="page-title">{{ $t('t-eligibility') }}</h1><p class="lede">{{ $t('t-eligibility-lead') }}</p></div></header>
    <form class="card card-pad" @submit.prevent="runSearch">
      <label class="field required"><span>{{ $t('t-number-or-name') }}</span><UiInput v-model="term" type="search" :placeholder="$t('t-eligibility-ph')" :aria-label="$t('t-number-or-name')" /></label>
      <div class="actions"><span /><button class="btn btn-primary" type="submit"><v-icon icon="mdi-magnify" size="18" />{{ $t('t-check') }}</button></div>
    </form>
    <div v-if="searched && !selected && results.length > 1" class="choices" style="margin-top: 14px">
      <button v-for="person in results" :key="person.memberNumber" class="choice" type="button" @click="pick(person)"><strong>{{ person.name }}</strong><small>{{ person.memberNumber }}</small></button>
    </div>
    <div v-else-if="searched && !selected" class="card card-pad empty" style="margin-top: 14px"><h2>{{ $t('t-not-found') }}</h2><p>{{ $t('t-check-card') }}</p></div>
    <article v-else-if="selected" class="card card-pad" style="margin-top: 14px">
      <div class="page-head">
        <div><p class="kicker">{{ selected.memberNumber }}</p><h2 class="page-title">{{ selected.name }}</h2></div>
        <StatusPill :label="selected.status === 'activo' ? $t('t-coverage-active') : $t('t-no-coverage')" :tone="selected.status === 'activo' ? 'success' : 'danger'" />
      </div>
      <div class="callout" :data-tone="selected.status === 'activo' ? 'ok' : 'danger'">
        <strong>{{ selected.status === 'activo' ? $t('t-can-bill') : $t('t-do-not-bill') }}</strong>
        <p>{{ $t(selected.note) }}</p>
        <button v-if="selected.status === 'activo'" class="btn btn-primary" type="button" @click="router.push({ path: '/clinica/facturas/nova', query: { membro: selected.memberNumber } })"><v-icon icon="mdi-file-document-plus-outline" size="18" />{{ $t('t-create-invoice') }}</button>
      </div>
      <div class="meta" style="margin-top: 16px">
        <div><span>{{ $t('t-plan') }}</span><strong>{{ $t(selected.plan) }}</strong></div>
        <div><span>{{ $t('t-relation') }}</span><strong>{{ $t(selected.relation) }}</strong></div>
        <div><span>{{ $t('t-holder') }}</span><strong>{{ selected.holderName }}</strong></div>
        <div><span>{{ $t('t-valid-until') }}</span><strong>{{ formatDate(selected.validUntil) }}</strong></div>
      </div>
    </article>
  </section>
</template>
