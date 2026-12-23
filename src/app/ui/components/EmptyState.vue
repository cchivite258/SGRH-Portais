<script lang="ts" setup>
defineProps<{
  title: string
  message?: string
}>()
</script>

<template>
  <section class="card card-pad empty">
    <h2>{{ title }}</h2>
    <p v-if="message">{{ message }}</p>
    <div v-if="$slots.default" class="empty-actions">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.empty-actions {
  margin-top: 12px;
  display: flex;
  justify-content: center;
  gap: 8px;
}
</style>
