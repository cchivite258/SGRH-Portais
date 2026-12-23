<script lang="ts" setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import type { ActionMenuItem } from '@/app/ui/types'

const openId = ref('')

const props = defineProps<{
  items: ActionMenuItem[]
  label?: string
}>()

const emit = defineEmits<{
  select: [value: string]
}>()

const uid = useId()
const root = ref<HTMLElement | null>(null)
const activator = ref<HTMLButtonElement | null>(null)
const panel = ref<HTMLElement | null>(null)
const host = ref<HTMLElement | string>('body')
const menuStyle = ref({ top: '0px', left: '0px' })
const open = computed(() => openId.value === uid)

const close = () => {
  if (openId.value === uid) openId.value = ''
}

const place = () => {
  const button = activator.value
  const list = panel.value
  if (!button || !list) return
  const rect = button.getBoundingClientRect()
  const width = list.offsetWidth || 220
  const height = list.offsetHeight || 0
  let left = rect.right - width
  if (left < 8) left = 8
  if (left + width > window.innerWidth - 8) left = Math.max(8, window.innerWidth - width - 8)
  let top = rect.bottom + 4
  if (height && top + height > window.innerHeight - 8) top = Math.max(8, rect.top - height - 4)
  menuStyle.value = { top: `${top}px`, left: `${left}px` }
}

const toggle = async () => {
  if (open.value) {
    close()
    return
  }
  openId.value = uid
  await nextTick()
  place()
}

const onSelect = (item: ActionMenuItem) => {
  close()
  if (!item.to) emit('select', item.value)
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
  <div ref="root" class="action-menu" @click.stop>
    <button
      ref="activator"
      type="button"
      class="action-menu__btn"
      :aria-label="label || $t('t-action')"
      :aria-expanded="open"
      aria-haspopup="menu"
      @click="toggle"
    >
      <v-icon icon="mdi-dots-vertical" size="20" />
    </button>
    <Teleport :to="host">
      <div
        v-if="open"
        ref="panel"
        class="action-menu__panel"
        role="menu"
        :aria-label="label || $t('t-action')"
        :style="menuStyle"
        @click.stop
      >
        <template v-for="item in props.items" :key="item.value">
          <router-link
            v-if="item.to"
            class="action-menu__item"
            :class="{ danger: item.danger }"
            role="menuitem"
            :to="item.to"
            @click="onSelect(item)"
          >
            <v-icon :icon="item.icon" size="16" />
            <span>{{ item.title }}</span>
          </router-link>
          <button
            v-else
            type="button"
            class="action-menu__item"
            :class="{ danger: item.danger }"
            role="menuitem"
            @click="onSelect(item)"
          >
            <v-icon :icon="item.icon" size="16" />
            <span>{{ item.title }}</span>
          </button>
        </template>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.action-menu {
  display: inline-flex;
  justify-content: flex-end;
}
.action-menu__btn {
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
.action-menu__btn:hover,
.action-menu__btn[aria-expanded="true"] {
  background: var(--hover, #f3f6f9);
  color: var(--accent, #3762ea);
}
.action-menu__panel {
  position: fixed;
  z-index: 35;
  width: min(240px, calc(100vw - 16px));
  padding: 6px;
  border: 1px solid var(--line, #e9ebec);
  border-radius: 12px;
  background: var(--surface, #fff);
  box-shadow: var(--shadow, rgba(0, 0, 0, 0.08) 0px 8px 24px);
  color: var(--ink, #1e1a22);
  font-family: "Poppins", sans-serif;
  font-size: 0.8125rem;
}
.action-menu__item {
  width: 100%;
  min-height: 36px;
  padding: 0 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  font: inherit;
}
.action-menu__item:hover,
.action-menu__item:focus-visible {
  background: var(--hover, #f3f6f9);
}
.action-menu__item.danger {
  color: var(--danger, #e25454);
}
.action-menu__item.danger:hover,
.action-menu__item.danger:focus-visible {
  background: var(--danger-bg, rgba(255, 108, 108, 0.16));
}
</style>
