<script lang="ts" setup>
defineProps<{ icon: string; size?: number | string }>()
</script>

<template>
  <span class="nav-ico" aria-hidden="true">
    <v-icon :icon="icon" :size="size ?? 16" />
  </span>
</template>
