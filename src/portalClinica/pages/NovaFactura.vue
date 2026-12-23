<script lang="ts" setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { UiDate, UiInput } from '@/app/ui'
import { findBeneficiary, formatDate, invoiceTotal, money, nextLineId, procedureCatalog, searchBeneficiaries, submitInvoice, todayIso, type InvoiceLine } from '@/portalClinica/data/store'

const route = useRoute()
const router = useRouter()
const step = ref(1)
const doneId = ref('')
const errors = ref<Record<string, string>>({})
const lookup = ref('')
const form = reactive({
  memberNumber: '',
  serviceDate: todayIso(),
  lines: [{ id: nextLineId(), label: '', quantity: 1, unitPrice: 0 }],
  facturaFile: '',
})
const beneficiary = computed(() => (form.memberNumber ? findBeneficiary(form.memberNumber) : undefined))
const matches = computed(() => searchBeneficiaries(lookup.value))
const total = computed(() => invoiceTotal({ lines: form.lines }))
const steps = [{ id: 1, label: 't-step-person' }, { id: 2, label: 't-step-acts' }, { id: 3, label: 't-step-file' }, { id: 4, label: 't-step-review' }]

onMounted(() => {
  const query = route.query.membro
  const member = Array.isArray(query) ? query[0] : query
  if (typeof member === 'string' && findBeneficiary(member)) {
    form.memberNumber = member
    lookup.value = member
  }
})

const validLines = () => form.lines.filter((line) => line.label.trim() && line.quantity >= 1 && Number(line.unitPrice) > 0)
const validateStep = (current: number) => {
  const next: Record<string, string> = {}
  if (current === 1) {
    if (!beneficiary.value) next.member = 't-err-member'
    else if (beneficiary.value.status !== 'activo') next.member = 't-err-member-inactive'
  }
  if (current === 2) {
    if (!form.serviceDate || form.serviceDate > todayIso()) next.serviceDate = 't-err-service-date'
    if (!validLines().length) next.lines = 't-err-lines'
  }
  if (current === 3 && !form.facturaFile) next.file = 't-err-file'
  errors.value = next
  return Object.keys(next).length === 0
}
const goNext = () => { if (validateStep(step.value)) step.value += 1 }
const goTo = (target: number) => { if (target < step.value) step.value = target }
const addCatalog = (label: string, price: number) => {
  const empty = form.lines.find((line) => !line.label.trim())
  if (empty) { empty.label = label; empty.unitPrice = price; return }
  form.lines.push({ id: nextLineId(), label, quantity: 1, unitPrice: price })
}
const onFile = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) form.facturaFile = file.name
  input.value = ''
}
const submit = () => {
  for (const current of [1, 2, 3]) {
    if (!validateStep(current)) { step.value = current; return }
  }
  const lines: InvoiceLine[] = validLines().map((line) => ({ label: line.label.trim(), quantity: Number(line.quantity), unitPrice: Number(line.unitPrice) }))
  const created = submitInvoice({ memberNumber: form.memberNumber, serviceDate: form.serviceDate, lines, facturaFile: form.facturaFile })
  if (created) doneId.value = created.id
}
</script>

<template>
  <section>
    <router-link class="back" to="/clinica/facturas">{{ $t('t-invoices') }}</router-link>
    <header class="page-head"><div><p class="kicker">{{ $t('t-billing') }}</p><h1 class="page-title">{{ $t('t-new-invoice') }}</h1><p class="lede">{{ $t('t-new-invoice-lead') }}</p></div></header>
    <article v-if="doneId" class="card card-pad">
      <h2 class="page-title">{{ $t('t-invoice-saved') }}</h2>
      <button class="btn btn-primary" type="button" @click="router.push(`/clinica/facturas/${doneId}`)"><v-icon icon="mdi-eye-outline" size="18" />{{ $t('t-see-invoice') }}</button>
    </article>
    <form v-else class="card card-pad" @submit.prevent="submit">
      <ol class="steps">
        <li v-for="item in steps" :key="item.id" :class="{ on: step === item.id }"><button type="button" @click="goTo(item.id)"><span class="idx">{{ $t('t-step', { n: item.id }) }}</span>{{ $t(item.label) }}</button></li>
      </ol>
      <div v-if="step === 1" class="fields">
        <label class="field required"><span>{{ $t('t-search-beneficiary') }}</span><UiInput v-model="lookup" type="search" :aria-label="$t('t-search-beneficiary')" /><small v-if="errors.member" class="error">{{ $t(errors.member) }}</small></label>
        <div class="choices">
          <button v-for="person in matches" :key="person.memberNumber" type="button" class="choice" :class="{ on: form.memberNumber === person.memberNumber }" @click="form.memberNumber = person.memberNumber">
            <strong>{{ person.name }}</strong><small>{{ person.memberNumber }} · {{ person.status === 'activo' ? $t('t-coverage-active') : $t('t-no-coverage') }}</small>
          </button>
        </div>
        <div v-if="beneficiary" class="callout" :data-tone="beneficiary.status === 'activo' ? 'ok' : 'danger'"><strong>{{ beneficiary.status === 'activo' ? $t('t-coverage-active') : $t('t-cannot-bill') }}</strong><p>{{ $t(beneficiary.note) }}</p></div>
      </div>
      <div v-else-if="step === 2" class="fields">
        <div class="field required"><span>{{ $t('t-service-date') }}</span><UiDate v-model="form.serviceDate" :max="todayIso()" :invalid="!!errors.serviceDate" :aria-label="$t('t-service-date')" /><small v-if="errors.serviceDate" class="error">{{ $t(errors.serviceDate) }}</small></div>
        <div class="filters"><button v-for="item in procedureCatalog" :key="item.id" class="chip" type="button" @click="addCatalog(item.label, item.price)">{{ $t(item.label) }}</button></div>
        <div v-for="line in form.lines" :key="line.id" class="split">
          <label class="field required"><span>{{ $t('t-description') }}</span><UiInput v-model="line.label" :aria-label="$t('t-description')" /></label>
          <label class="field required"><span>{{ $t('t-price') }}</span><UiInput v-model="line.unitPrice" type="number" min="0" :aria-label="$t('t-price')" /></label>
        </div>
        <p v-if="errors.lines" class="error">{{ $t(errors.lines) }}</p>
        <strong>{{ $t('t-total') }} {{ money(total) }}</strong>
      </div>
      <div v-else-if="step === 3" class="file">
        <div><strong class="required-mark">{{ $t('t-clinic-invoice') }}</strong><div class="muted">{{ form.facturaFile || $t('t-not-attached') }}</div></div>
        <label class="btn btn-ghost"><v-icon icon="mdi-paperclip" size="18" />{{ $t('t-attach') }}<input type="file" :aria-label="$t('t-attach')" @change="onFile" /></label>
        <p v-if="errors.file" class="error">{{ $t(errors.file) }}</p>
      </div>
      <div v-else class="meta">
        <div><span>{{ $t('t-beneficiary') }}</span><strong>{{ beneficiary?.name }}</strong></div>
        <div><span>{{ $t('t-date') }}</span><strong>{{ formatDate(form.serviceDate) }}</strong></div>
        <div><span>{{ $t('t-total') }}</span><strong>{{ money(total) }}</strong></div>
      </div>
      <div class="actions">
        <button v-if="step > 1" class="btn btn-ghost" type="button" @click="step -= 1"><v-icon icon="mdi-arrow-left" size="18" />{{ $t('t-previous') }}</button><span v-else />
        <button v-if="step < 4" class="btn btn-primary" type="button" @click="goNext">{{ $t('t-continue') }}<v-icon icon="mdi-arrow-right" size="18" /></button>
        <button v-else class="btn btn-primary" type="submit"><v-icon icon="mdi-send-outline" size="18" />{{ $t('t-submit-invoice') }}</button>
      </div>
    </form>
  </section>
</template>
