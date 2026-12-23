<script lang="ts" setup>
withDefaults(
  defineProps<{
    placeholder?: string
    disabled?: boolean
    invalid?: boolean
    ariaLabel?: string
    rows?: number
  }>(),
  {
    disabled: false,
    invalid: false,
    rows: 4,
  },
)

const model = defineModel<string>({ default: '' })
</script>

<template>
  <textarea
    class="ui-textarea"
    :class="{ invalid }"
    :value="model"
    :placeholder="placeholder"
    :disabled="disabled"
    :aria-label="ariaLabel"
    :rows="rows"
    @input="model = ($event.target as HTMLTextAreaElement).value"
  />
</template>

<style scoped>
.ui-textarea {
  width: 100%;
  min-height: 96px;
  padding: 8px 10px;
  border: 1px solid var(--line, #e9ebec);
  border-radius: 8px;
  background: var(--surface, #fff);
  color: var(--ink, #1e1a22);
  font: inherit;
  font-size: 0.875rem;
  resize: vertical;
}
.ui-textarea::placeholder { color: var(--muted, #878a99); }
.ui-textarea:hover:not(:disabled),
.ui-textarea:focus { border-color: var(--accent, #3762ea); outline: none; }
.ui-textarea.invalid { border-color: var(--danger, #e25454); }
.ui-textarea:disabled { cursor: not-allowed; background: var(--hover, #f3f6f9); color: var(--muted, #878a99); }
</style>
