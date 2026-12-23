<script lang="ts" setup>
import type { Tone } from '@/app/ui/types'

withDefaults(
  defineProps<{
    title: string
    tone?: Tone
  }>(),
  { tone: 'warning' },
)
</script>

<template>
  <article class="callout" :data-tone="tone === 'warning' ? undefined : tone">
    <strong>{{ title }}</strong>
    <p v-if="$slots.default"><slot /></p>
    <div v-if="$slots.actions" class="callout-actions">
      <slot name="actions" />
    </div>
  </article>
</template>

<style scoped>
.callout-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
