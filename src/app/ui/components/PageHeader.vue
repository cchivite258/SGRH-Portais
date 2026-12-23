<script lang="ts" setup>
defineProps<{
  kicker?: string
  title: string
  lede?: string
}>()
</script>

<template>
  <header class="page-head">
    <div>
      <p v-if="kicker" class="kicker">{{ kicker }}</p>
      <h1 class="page-title">{{ title }}</h1>
      <p v-if="lede" class="lede">{{ lede }}</p>
      <slot name="meta" />
    </div>
    <div v-if="$slots.actions" class="page-actions">
      <slot name="actions" />
    </div>
  </header>
</template>

<style scoped>
.page-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
</style>
