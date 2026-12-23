<script lang="ts" setup>
import type { Tone } from '@/app/ui/types'

withDefaults(defineProps<{ label: string; tone?: Tone }>(), { tone: 'neutral' })
</script>

<template>
  <span class="pill" :data-tone="tone">{{ label }}</span>
</template>

<style scoped>
.pill {
  display: inline-flex;
  align-items: center;
  min-height: 22px;
  padding: 1px 7px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 500;
  background: #eef0f7;
  color: #1e1a22;
}
.pill[data-tone="info"] { background: var(--info-bg, rgba(74, 176, 193, 0.16)); color: var(--info, #2f8f9e); }
.pill[data-tone="success"] { background: var(--ok-bg, rgba(45, 203, 115, 0.16)); color: var(--ok, #1ea85c); }
.pill[data-tone="warning"] { background: var(--warn-bg, rgba(246, 183, 73, 0.18)); color: var(--warn, #b5811b); }
.pill[data-tone="danger"] { background: var(--danger-bg, rgba(255, 108, 108, 0.16)); color: var(--danger, #e25454); }
</style>
