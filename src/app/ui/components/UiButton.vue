<script lang="ts" setup>
import { computed } from 'vue'
import type { UiButtonVariant } from '@/app/ui/types'

const props = withDefaults(
  defineProps<{
    variant?: UiButtonVariant
    to?: string
    type?: 'button' | 'submit' | 'reset'
    icon?: string
    iconRight?: string
    disabled?: boolean
    ariaLabel?: string
  }>(),
  {
    variant: 'primary',
    type: 'button',
    disabled: false,
  },
)

const classes = computed(() => ['btn', props.variant === 'ghost' ? 'btn-ghost' : 'btn-primary'])
</script>

<template>
  <router-link v-if="to && !disabled" :to="to" :class="classes" :aria-label="ariaLabel">
    <v-icon v-if="icon" :icon="icon" size="18" />
    <slot />
    <v-icon v-if="iconRight" :icon="iconRight" size="18" />
  </router-link>
  <button v-else :type="type" :class="classes" :disabled="disabled" :aria-label="ariaLabel">
    <v-icon v-if="icon" :icon="icon" size="18" />
    <slot />
    <v-icon v-if="iconRight" :icon="iconRight" size="18" />
  </button>
</template>
