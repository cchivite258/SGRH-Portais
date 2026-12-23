<script lang="ts" setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { usePopup } from '@/app/ui/composables/usePopup'
import type { UiSelectOption } from '@/app/ui/types'

const props = withDefaults(
  defineProps<{
    options: UiSelectOption[]
    placeholder?: string
    disabled?: boolean
    invalid?: boolean
    compact?: boolean
    ariaLabel?: string
  }>(),
  {
    placeholder: '',
    disabled: false,
    invalid: false,
    compact: false,
  },
)

const model = defineModel<string>({ default: '' })
const emit = defineEmits<{ change: [value: string] }>()

const uid = useId()
const { open, show, hide } = usePopup(uid)
const root = ref<HTMLElement | null>(null)
const control = ref<HTMLButtonElement | null>(null)
const panel = ref<HTMLElement | null>(null)
const host = ref<HTMLElement | string>('body')
const menuStyle = ref({ top: '0px', left: '0px', width: '0px' })
const selected = computed(() => props.options.find((item) => item.value === model.value))
const label = computed(() => selected.value?.label || props.placeholder)

const close = () => {
  hide()
}

const place = () => {
  const button = control.value
  const list = panel.value
  if (!button || !list) return
  const rect = button.getBoundingClientRect()
  const width = Math.max(rect.width, 160)
  const height = list.offsetHeight || 0
  let left = rect.left
  if (left + width > window.innerWidth - 8) left = Math.max(8, window.innerWidth - width - 8)
  let top = rect.bottom + 4
  if (height && top + height > window.innerHeight - 8) top = Math.max(8, rect.top - height - 4)
  menuStyle.value = { top: `${top}px`, left: `${left}px`, width: `${width}px` }
}

const toggle = async () => {
  if (props.disabled) return
  if (open.value) {
    close()
    return
  }
  show()
  await nextTick()
  place()
}

const pick = (value: string) => {
  model.value = value
  emit('change', value)
  close()
  control.value?.focus()
}

const onDoc = (event: MouseEvent) => {
  if (!open.value || !(event.target instanceof Node)) return
  if (root.value?.contains(event.target) || panel.value?.contains(event.target)) return
  close()
}

const onKey = (event: KeyboardEvent) => {
  if (event.key === 'Escape') close()
}

const onViewport = () => {
  if (open.value) place()
}

onMounted(() => {
  host.value = root.value?.closest('.portal-colaborador, .portal-clinica') || 'body'
  document.addEventListener('click', onDoc)
  document.addEventListener('keydown', onKey)
  window.addEventListener('resize', onViewport)
  window.addEventListener('scroll', onViewport, true)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDoc)
  document.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', onViewport)
  window.removeEventListener('scroll', onViewport, true)
  close()
})

watch(open, async (value) => {
  if (!value) return
  await nextTick()
  place()
})
</script>

<template>
  <div ref="root" class="ui-select" :class="{ open, compact, invalid, disabled }" @click.stop>
    <button
      ref="control"
      type="button"
      class="ui-select__control"
      :disabled="disabled"
      :aria-label="ariaLabel"
      :aria-expanded="open"
      aria-haspopup="listbox"
      @click="toggle"
    >
      <span :class="{ placeholder: !selected }">{{ label }}</span>
      <v-icon icon="mdi-chevron-down" size="18" />
    </button>
    <Teleport :to="host">
      <ul
        v-if="open"
        ref="panel"
        class="ui-select__menu"
        role="listbox"
        :aria-label="ariaLabel || placeholder"
        :style="menuStyle"
        @click.stop
      >
        <li v-if="placeholder" role="option" :aria-selected="!model">
          <button type="button" class="ui-select__option" :class="{ on: !model }" @click="pick('')">{{ placeholder }}</button>
        </li>
        <li v-for="option in options" :key="option.value" role="option" :aria-selected="option.value === model">
          <button type="button" class="ui-select__option" :class="{ on: option.value === model }" @click="pick(option.value)">
            {{ option.label }}
          </button>
        </li>
      </ul>
    </Teleport>
  </div>
</template>

<style scoped>
.ui-select { position: relative; width: 100%; }
.ui-select__control {
  width: 100%;
  min-height: 40px;
  padding: 6px 10px;
  border: 1px solid var(--line, #e9ebec);
  border-radius: 8px;
  background: var(--surface, #fff);
  color: var(--ink, #1e1a22);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  text-align: left;
  cursor: pointer;
  font: inherit;
  font-size: 0.875rem;
}
.ui-select.compact .ui-select__control {
  min-height: 36px;
  padding: 4px 8px;
  font-size: 0.8125rem;
}
.ui-select__control span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ui-select__control .placeholder { color: var(--muted, #878a99); font-weight: 400; }
.ui-select__control .v-icon { color: var(--muted, #878a99); flex: none; }
.ui-select.open .ui-select__control,
.ui-select__control:hover:not(:disabled) { border-color: var(--accent, #3762ea); }
.ui-select.invalid .ui-select__control { border-color: var(--danger, #e25454); }
.ui-select.disabled .ui-select__control { cursor: not-allowed; background: var(--hover, #f3f6f9); color: var(--muted, #878a99); }
.ui-select__menu {
  position: fixed;
  z-index: 36;
  margin: 0;
  padding: 6px;
  list-style: none;
  max-height: min(280px, calc(100vh - 16px));
  overflow: auto;
  border: 1px solid var(--line, #e9ebec);
  border-radius: 12px;
  background: var(--surface, #fff);
  box-shadow: var(--shadow, rgba(0, 0, 0, 0.08) 0px 8px 24px);
  color: var(--ink, #1e1a22);
  font-family: "Poppins", sans-serif;
  font-size: 0.8125rem;
}
.ui-select__option {
  width: 100%;
  min-height: 36px;
  padding: 6px 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
  font: inherit;
}
.ui-select__option:hover,
.ui-select__option:focus-visible { background: var(--hover, #f3f6f9); }
.ui-select__option.on {
  background: var(--accent-soft, rgba(55, 98, 234, 0.12));
  color: var(--accent, #3762ea);
  font-weight: 600;
}
</style>
