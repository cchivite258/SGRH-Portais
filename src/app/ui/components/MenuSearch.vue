<script lang="ts" setup>
const model = defineModel<string>({ default: '' })
</script>

<template>
  <label class="menu-search">
    <span class="vh">{{ $t('t-search-for-menu') }}</span>
    <v-icon icon="mdi-magnify" size="16" />
    <input v-model="model" type="search" :placeholder="$t('t-search-for-menu')" autocomplete="off" />
  </label>
</template>
