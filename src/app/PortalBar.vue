<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import mzFlag from '@/assets/flags/mz.svg'
import usFlag from '@/assets/flags/us.svg'
import { preferences, setLocale, setTheme, type LocaleName } from '@/app/preferences'
import { closeTopOverlay, isTopOverlay, toggleTopOverlay, topOverlay } from '@/app/topOverlay'

const fullscreen = ref(false)

const languages: { id: LocaleName; label: string; flag: string }[] = [
  { id: 'pt', label: 'Português', flag: mzFlag },
  { id: 'en', label: 'English', flag: usFlag },
]

const open = computed(() => isTopOverlay('lang'))
const currentFlag = computed(() => (preferences.locale === 'en' ? usFlag : mzFlag))

const choose = (locale: LocaleName) => {
  setLocale(locale)
  closeTopOverlay()
}

const syncFullscreen = () => {
  fullscreen.value = Boolean(document.fullscreenElement)
}

const toggleFullscreen = async () => {
  closeTopOverlay()
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen()
    else await document.exitFullscreen()
  } catch {
    /* browser may deny fullscreen outside a gesture or in iframe */
  }
}

const onTheme = () => {
  closeTopOverlay()
  setTheme(preferences.theme === 'dark' ? 'light' : 'dark')
}

const onDocPointerDown = (event: PointerEvent) => {
  if (!topOverlay.open) return
  const target = event.target as Element | null
  if (target?.closest?.('[data-top-overlay]')) return
  closeTopOverlay()
}

const onKey = (event: KeyboardEvent) => {
  if (event.key === 'Escape') closeTopOverlay()
}

onMounted(() => {
  syncFullscreen()
  document.addEventListener('fullscreenchange', syncFullscreen)
  document.addEventListener('pointerdown', onDocPointerDown)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', syncFullscreen)
  document.removeEventListener('pointerdown', onDocPointerDown)
  document.removeEventListener('keydown', onKey)
})
</script>

<template>
  <div class="portal-tools">
    <div class="lang" data-top-overlay="lang">
      <button class="icon-btn" type="button" :aria-label="$t('t-language')" :aria-expanded="open" @click="toggleTopOverlay('lang')">
        <img class="flag" :src="currentFlag" alt="" height="20" width="20" />
      </button>
      <div v-if="open" class="lang-menu">
        <button
          v-for="language in languages"
          :key="language.id"
          type="button"
          :aria-current="preferences.locale === language.id ? 'true' : undefined"
          @click="choose(language.id)"
        >
          <img class="flag" :src="language.flag" alt="" height="18" width="18" />
          {{ language.label }}
        </button>
      </div>
    </div>

    <button class="icon-btn fullscreen-btn" type="button" :aria-label="$t('t-fullscreen')" @click="toggleFullscreen">
      <v-icon :icon="fullscreen ? 'mdi-fullscreen-exit' : 'mdi-fullscreen'" />
    </button>

    <button class="icon-btn" type="button" :aria-label="$t('t-theme')" @click="onTheme">
      <v-icon :icon="preferences.theme === 'dark' ? 'mdi-weather-night' : 'mdi-white-balance-sunny'" />
    </button>
  </div>
</template>

<style scoped>
.flag {
  display: block;
  border-radius: 4px;
  object-fit: cover;
}
.lang-menu button {
  display: flex;
  align-items: center;
  gap: 10px;
}
.fullscreen-btn {
  display: none;
}
@media (min-width: 600px) {
  .fullscreen-btn {
    display: inline-flex;
  }
}
</style>
