<script lang="ts" setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { localeTag, preferences } from '@/app/preferences'
import { usePopup } from '@/app/ui/composables/usePopup'
import { formatDate, todayIso } from '@/app/ui/utils/format'

const props = withDefaults(
  defineProps<{
    placeholder?: string
    disabled?: boolean
    invalid?: boolean
    ariaLabel?: string
    min?: string
    max?: string
  }>(),
  {
    placeholder: '',
    disabled: false,
    invalid: false,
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
const menuStyle = ref({ top: '0px', left: '0px' })
const cursor = ref(todayIso())
const display = computed(() => (model.value ? formatDate(model.value) : ''))

const parseIso = (iso: string) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!match) return null
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) }
}

const toIso = (year: number, month: number, day: number) =>
  `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`

const monthLabel = computed(() => {
  const parts = parseIso(cursor.value) || parseIso(todayIso())
  if (!parts) return ''
  const text = new Intl.DateTimeFormat(localeTag(), { month: 'long', year: 'numeric' }).format(new Date(parts.year, parts.month - 1, 1))
  return text.charAt(0).toUpperCase() + text.slice(1)
})

const weekdays = computed(() => (
  preferences.locale === 'en'
    ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    : ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
))

const days = computed(() => {
  const parts = parseIso(cursor.value) || parseIso(todayIso())
  if (!parts) return []
  const first = new Date(parts.year, parts.month - 1, 1)
  const weekStart = preferences.locale === 'en' ? 0 : 1
  const lead = (first.getDay() - weekStart + 7) % 7
  const start = new Date(parts.year, parts.month - 1, 1 - lead)
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index)
    const iso = toIso(date.getFullYear(), date.getMonth() + 1, date.getDate())
    const outside = date.getMonth() !== parts.month - 1
    const disabled = Boolean((props.min && iso < props.min) || (props.max && iso > props.max))
    return { iso, day: date.getDate(), outside, disabled, today: iso === todayIso(), selected: iso === model.value }
  })
})

const close = () => {
  hide()
}

const place = () => {
  const button = control.value
  const box = panel.value
  if (!button || !box) return
  const rect = button.getBoundingClientRect()
  const width = box.offsetWidth || 280
  const height = box.offsetHeight || 0
  let left = rect.left
  if (left + width > window.innerWidth - 8) left = Math.max(8, window.innerWidth - width - 8)
  let top = rect.bottom + 4
  if (height && top + height > window.innerHeight - 8) top = Math.max(8, rect.top - height - 4)
  menuStyle.value = { top: `${top}px`, left: `${left}px` }
}

const toggle = async () => {
  if (props.disabled) return
  if (open.value) {
    close()
    return
  }
  cursor.value = model.value || todayIso()
  show()
  await nextTick()
  place()
}

const shiftMonth = (delta: number) => {
  const parts = parseIso(cursor.value) || parseIso(todayIso())
  if (!parts) return
  const date = new Date(parts.year, parts.month - 1 + delta, 1)
  cursor.value = toIso(date.getFullYear(), date.getMonth() + 1, 1)
}

const pick = (iso: string, disabled: boolean) => {
  if (disabled) return
  model.value = iso
  emit('change', iso)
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
  <div ref="root" class="ui-date" :class="{ open, invalid, disabled }" @click.stop>
    <button
      ref="control"
      type="button"
      class="ui-date__control"
      :disabled="disabled"
      :aria-label="ariaLabel"
      :aria-expanded="open"
      aria-haspopup="dialog"
      @click="toggle"
    >
      <span :class="{ placeholder: !display }">{{ display || placeholder || $t('t-choose-date') }}</span>
      <v-icon icon="mdi-calendar-blank-outline" size="18" />
    </button>
    <Teleport :to="host">
      <div
        v-if="open"
        ref="panel"
        class="ui-date__panel"
        role="dialog"
        :aria-label="ariaLabel || $t('t-choose-date')"
        :style="menuStyle"
        @click.stop
      >
        <header class="ui-date__head">
          <button type="button" class="ui-date__nav" :aria-label="$t('t-prev-month')" @click="shiftMonth(-1)">
            <v-icon icon="mdi-chevron-left" size="18" />
          </button>
          <strong>{{ monthLabel }}</strong>
          <button type="button" class="ui-date__nav" :aria-label="$t('t-next-month')" @click="shiftMonth(1)">
            <v-icon icon="mdi-chevron-right" size="18" />
          </button>
        </header>
        <div class="ui-date__grid">
          <span v-for="(day, index) in weekdays" :key="`weekday-${index}`" class="ui-date__weekday">{{ day }}</span>
          <button
            v-for="item in days"
            :key="item.iso"
            type="button"
            class="ui-date__day"
            :class="{ outside: item.outside, today: item.today, on: item.selected }"
            :disabled="item.disabled"
            @click="pick(item.iso, item.disabled)"
          >
            {{ item.day }}
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.ui-date { position: relative; width: 100%; }
.ui-date__control {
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
.ui-date__control .placeholder { color: var(--muted, #878a99); font-weight: 400; }
.ui-date__control .v-icon { color: var(--muted, #878a99); flex: none; }
.ui-date.open .ui-date__control,
.ui-date__control:hover:not(:disabled) { border-color: var(--accent, #3762ea); }
.ui-date.invalid .ui-date__control { border-color: var(--danger, #e25454); }
.ui-date.disabled .ui-date__control { cursor: not-allowed; background: var(--hover, #f3f6f9); color: var(--muted, #878a99); }
.ui-date__panel {
  position: fixed;
  z-index: 36;
  width: 280px;
  padding: 10px;
  border: 1px solid var(--line, #e9ebec);
  border-radius: 12px;
  background: var(--surface, #fff);
  box-shadow: var(--shadow, rgba(0, 0, 0, 0.08) 0px 8px 24px);
  color: var(--ink, #1e1a22);
  font-family: "Poppins", sans-serif;
  font-size: 0.8125rem;
}
.ui-date__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}
.ui-date__head strong { font-size: 0.8125rem; font-weight: 600; }
.ui-date__nav {
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--muted, #878a99);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.ui-date__nav:hover { background: var(--hover, #f3f6f9); color: var(--accent, #3762ea); }
.ui-date__grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 2px;
}
.ui-date__weekday {
  display: grid;
  place-items: center;
  min-height: 24px;
  color: var(--muted, #878a99);
  font-size: 11px;
  font-weight: 500;
  line-height: 1;
}
.ui-date__day {
  width: 100%;
  min-height: 32px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  display: grid;
  place-items: center;
  cursor: pointer;
  font: inherit;
}
.ui-date__day:hover:not(:disabled) { background: var(--hover, #f3f6f9); }
.ui-date__day.outside { color: var(--muted, #878a99); }
.ui-date__day.today { box-shadow: inset 0 0 0 1px var(--accent, #3762ea); }
.ui-date__day.on { background: var(--accent, #3762ea); color: #fff; }
.ui-date__day:disabled { color: var(--muted, #878a99); opacity: 0.45; cursor: not-allowed; }
</style>
