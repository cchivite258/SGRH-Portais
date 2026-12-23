<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import UiDate from '@/app/ui/components/UiDate.vue'
import UiInput from '@/app/ui/components/UiInput.vue'
import UiSelect from '@/app/ui/components/UiSelect.vue'
import type { FieldType, SearchField, SearchOperator, SearchRule } from '@/app/ui/utils/matchSearch'

const props = defineProps<{
  fields: SearchField[]
  placeholder: string
}>()

const emit = defineEmits<{
  search: [payload: { query: string; operator: SearchOperator; rules: SearchRule[] }]
}>()

const { t } = useI18n()
const open = ref(false)
const query = ref('')
const operator = ref<SearchOperator>('AND')
const draft = ref<SearchRule[]>([])

const operatorsFor = (type: FieldType) => {
  if (type === 'number') return [
    { value: 'eq', label: t('t-op-equals') },
    { value: 'gt', label: t('t-op-gt') },
    { value: 'lt', label: t('t-op-lt') },
  ]
  if (type === 'date') return [
    { value: 'eq', label: t('t-op-equals') },
    { value: 'before', label: t('t-op-before') },
    { value: 'after', label: t('t-op-after') },
  ]
  if (type === 'select') return [{ value: 'eq', label: t('t-op-equals') }]
  return [
    { value: 'contains', label: t('t-op-contains') },
    { value: 'eq', label: t('t-op-equals') },
  ]
}

const fieldOf = (id: string) => props.fields.find((field) => field.id === id)
const comparisons = (id: string) => operatorsFor(fieldOf(id)?.type || 'text')

const emitSearch = () => {
  emit('search', {
    query: query.value,
    operator: operator.value,
    rules: draft.value.filter((rule) => rule.field && rule.comparison && rule.value !== ''),
  })
}

const onField = (index: number) => {
  const rule = draft.value[index]
  const next = comparisons(rule.field)[0]?.value || 'eq'
  rule.comparison = next
  const field = fieldOf(rule.field)
  rule.value = field?.type === 'select' ? field.options?.[0]?.value || '' : ''
}

const add = () => {
  const field = props.fields[0]
  if (!field) return
  draft.value.push({
    field: field.id,
    comparison: operatorsFor(field.type)[0].value,
    value: field.type === 'select' ? field.options?.[0]?.value || '' : '',
  })
  open.value = true
}

const remove = (index: number) => {
  draft.value.splice(index, 1)
}

const clear = () => {
  query.value = ''
  operator.value = 'AND'
  draft.value = []
  emitSearch()
}

const inputType = (id: string) => {
  const type = fieldOf(id)?.type
  if (type === 'number') return 'number'
  if (type === 'date') return 'date'
  return 'text'
}

const complete = computed(() => draft.value.every((rule) => rule.field && rule.comparison && String(rule.value).trim() !== ''))
</script>

<template>
  <section class="card card-pad advanced">
    <label class="search">
      <span class="vh">{{ $t('t-search') }}</span>
      <UiInput v-model="query" type="search" :placeholder="placeholder" :aria-label="$t('t-search')" @input="emitSearch" />
    </label>
    <button class="advanced-toggle" type="button" :aria-expanded="open" @click="open = !open">
      <v-icon icon="mdi-tune-variant" size="18" />
      {{ $t('t-advanced-filters') }}
    </button>
    <div v-if="open" class="advanced-body">
      <div class="ops">
        <label><input v-model="operator" type="radio" value="AND" /> {{ $t('t-and-operator') }}</label>
        <label><input v-model="operator" type="radio" value="OR" /> {{ $t('t-or-operator') }}</label>
      </div>
      <div v-for="(rule, index) in draft" :key="index" class="advanced-row">
        <label class="field">
          <span>{{ $t('t-field') }}</span>
          <UiSelect v-model="rule.field" :options="fields.map((field) => ({ value: field.id, label: field.label }))" :aria-label="$t('t-field')" @change="onField(index)" />
        </label>
        <label class="field">
          <span>{{ $t('t-operator') }}</span>
          <UiSelect v-model="rule.comparison" :options="comparisons(rule.field)" :aria-label="$t('t-operator')" />
        </label>
        <label class="field">
          <span>{{ $t('t-value') }}</span>
          <UiSelect v-if="fieldOf(rule.field)?.type === 'select'" v-model="rule.value" :options="fieldOf(rule.field)?.options || []" :aria-label="$t('t-value')" />
          <UiDate v-else-if="fieldOf(rule.field)?.type === 'date'" v-model="rule.value" :aria-label="$t('t-value')" />
          <UiInput v-else v-model="rule.value" :type="inputType(rule.field)" :aria-label="$t('t-value')" />
        </label>
        <button class="icon-btn remove" type="button" :aria-label="$t('t-clear')" @click="remove(index)">
          <v-icon icon="mdi-trash-can-outline" size="18" />
        </button>
      </div>
      <div class="advanced-actions">
        <button class="btn btn-ghost" type="button" @click="add"><v-icon icon="mdi-plus" size="18" />{{ $t('t-add-filter') }}</button>
        <button class="btn btn-primary" type="button" :disabled="draft.length > 0 && !complete" @click="emitSearch"><v-icon icon="mdi-filter-check-outline" size="18" />{{ $t('t-apply-filters') }}</button>
        <button class="btn btn-ghost" type="button" @click="clear"><v-icon icon="mdi-filter-off-outline" size="18" />{{ $t('t-clear') }}</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.advanced { display: grid; gap: 10px; margin-bottom: 12px; }
.advanced-toggle { justify-self: start; display: inline-flex; align-items: center; gap: 6px; border: 0; background: transparent; color: var(--accent, #3762ea); font-size: 0.8125rem; font-weight: 500; cursor: pointer; padding: 0; }
.ops { display: flex; gap: 14px; font-size: 12px; }
.ops label { display: inline-flex; align-items: center; gap: 6px; }
.advanced-row { display: grid; grid-template-columns: 1.2fr 1fr 1.2fr auto; gap: 8px; align-items: end; }
.remove { color: #e25454; }
.advanced-actions { display: flex; flex-wrap: wrap; gap: 6px; }
@media (max-width: 800px) { .advanced-row { grid-template-columns: 1fr; } }
</style>
