<script lang="ts" setup>
const props = withDefaults(
  defineProps<{
    type?: string
    placeholder?: string
    disabled?: boolean
    invalid?: boolean
    compact?: boolean
    maxlength?: number | string
    inputmode?: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url'
    autocomplete?: string
    ariaLabel?: string
    min?: number | string
    max?: number | string
  }>(),
  {
    type: 'text',
    disabled: false,
    invalid: false,
    compact: false,
  },
)

const model = defineModel<string | number>({ default: '' })
const emit = defineEmits<{ input: [value: string] }>()

const onInput = (event: Event) => {
  const value = (event.target as HTMLInputElement).value
  model.value = typeof model.value === 'number' && value !== '' ? Number(value) : value
  emit('input', value)
}
</script>

<template>
  <input
    class="ui-input"
    :class="{ compact, invalid }"
    :value="model"
    :type="type"
    :placeholder="placeholder"
    :disabled="disabled"
    :maxlength="maxlength"
    :inputmode="inputmode"
    :autocomplete="autocomplete"
    :aria-label="ariaLabel"
    :min="min"
    :max="max"
    @input="onInput"
  />
</template>

<style scoped>
.ui-input {
  width: 100%;
  min-height: 40px;
  padding: 6px 10px;
  border: 1px solid var(--line, #e9ebec);
  border-radius: 8px;
  background: var(--surface, #fff);
  color: var(--ink, #1e1a22);
  font: inherit;
  font-size: 0.875rem;
}
.ui-input.compact {
  min-height: 36px;
  padding: 4px 8px;
  font-size: 0.8125rem;
}
.ui-input::placeholder { color: var(--muted, #878a99); }
.ui-input:hover:not(:disabled),
.ui-input:focus { border-color: var(--accent, #3762ea); outline: none; }
.ui-input.invalid { border-color: var(--danger, #e25454); }
.ui-input:disabled { cursor: not-allowed; background: var(--hover, #f3f6f9); color: var(--muted, #878a99); }
</style>
