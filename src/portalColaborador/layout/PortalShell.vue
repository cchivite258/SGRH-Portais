<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { signOut } from '@/app/session'
import { authService } from '@/app/http/httpServiceProvider'
import { loadPortal, markAllNoticesRead, markNoticeRead, portal } from '@/portalColaborador/data/store'
import { preferences, toggleMenu } from '@/app/preferences'
import { closeTopOverlay, isTopOverlay, toggleTopOverlay } from '@/app/topOverlay'
import PortalBar from '@/app/PortalBar.vue'
import { MenuSearch, NavIcon, useMenuFilter, type NavItem } from '@/app/ui'
import './portal.css'

const route = useRoute()
const router = useRouter()
const leave = async () => {
  await authService.logout()
  signOut('colaborador')
  closeTopOverlay()
  router.push('/colaborador/entrar')
}
const navOpen = ref(false)
const noticesOpen = computed(() => isTopOverlay('notices'))
const userOpen = computed(() => isTopOverlay('user'))

const items: NavItem[] = [
  { to: '/colaborador', label: 't-home', icon: 'mdi-home-variant-outline', exact: true, mobile: true },
  { to: '/colaborador/cobertura', label: 't-coverage', icon: 'mdi-shield-check-outline', mobile: true },
  { to: '/colaborador/pedidos', label: 't-requests', icon: 'mdi-clipboard-text-outline', mobile: true },
  { to: '/colaborador/perfil', label: 't-profile', icon: 'mdi-account-circle-outline', mobile: false },
]
const { menuQuery, visibleItems, clearMenuQuery } = useMenuFilter(items)

const onMenu = () => {
  if (window.innerWidth <= 960) navOpen.value = !navOpen.value
  else toggleMenu()
}

const isActive = (item: NavItem) =>
  item.exact ? route.path === item.to : route.path === item.to || route.path.startsWith(`${item.to}/`)

const pendingDocs = computed(() => portal.requests.filter((item) => item.status === 'DRAFT').length)
const unread = computed(() => portal.notices.filter((item) => item.unread).length)
const closeOverlays = () => {
  navOpen.value = false
  closeTopOverlay()
}

watch(() => route.fullPath, () => {
  closeOverlays()
  clearMenuQuery()
})
const onKey = (event: KeyboardEvent) => {
  if (event.key === 'Escape') closeOverlays()
}
onMounted(() => {
  window.addEventListener('keydown', onKey)
  if (!portal.loaded && !portal.loading) loadPortal().catch(() => undefined)
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="portal-colaborador" :class="{ 'is-collapsed': !preferences.menuExpanded }">
    <a class="skip" href="#conteudo">{{ $t('t-skip') }}</a>
    <div class="frame">
      <aside class="aside" :class="{ open: navOpen }">
        <div class="brand">
          <span class="mark"><v-icon icon="mdi-heart-pulse" size="20" /></span>
          <div>
            <strong>{{ $t('t-collaborator-portal') }}</strong>
            <small>{{ $t('t-medical-assistance') }}</small>
          </div>
        </div>
        <MenuSearch v-model="menuQuery" />
        <nav class="nav" :aria-label="$t('t-collaborator-portal')">
          <router-link v-for="item in visibleItems" :key="item.to" :to="item.to" class="nav-link" :title="$t(item.label)" :aria-current="isActive(item) ? 'page' : undefined">
            <NavIcon :icon="item.icon" />
            <span>{{ $t(item.label) }}</span>
            <em v-if="item.to.endsWith('/pedidos') && pendingDocs" class="nav-count">{{ pendingDocs }}</em>
          </router-link>
          <p v-if="!visibleItems.length" class="nav-empty">{{ $t('t-menu-not-found') }}</p>
        </nav>
      </aside>
      <div class="maincol">
        <header class="top">
          <button class="menu-btn" type="button" :aria-label="preferences.menuExpanded ? $t('t-collapse-menu') : $t('t-expand-menu')" @click="onMenu"><v-icon :icon="preferences.menuExpanded ? 'mdi-backburger' : 'mdi-menu'" /></button>
          <div class="brand brand-mobile"><span class="mark"><v-icon icon="mdi-heart-pulse" size="18" /></span><strong>{{ $t('t-collaborator') }}</strong></div>
          <div class="spacer" />
          <PortalBar />
          <button class="icon-btn" type="button" data-top-overlay="notices" :aria-label="$t('t-notices')" :aria-expanded="noticesOpen" @click="toggleTopOverlay('notices')">
            <v-icon icon="mdi-bell-outline" />
            <span v-if="unread" class="badge">{{ unread }}</span>
          </button>
          <button class="icon-btn user-btn" type="button" data-top-overlay="user" :aria-label="$t('t-profile')" :aria-expanded="userOpen" @click="toggleTopOverlay('user')">
            <v-icon icon="mdi-account-circle-outline" />
          </button>
        </header>
        <div v-if="noticesOpen" class="pop" data-top-overlay="notices" role="dialog" :aria-label="$t('t-notices')">
          <header><strong>{{ $t('t-notices') }}</strong><button type="button" @click="markAllNoticesRead"><v-icon icon="mdi-email-check-outline" size="18" />{{ $t('t-mark-read') }}</button></header>
          <router-link v-for="notice in portal.notices" :key="notice.id" :to="notice.href" @click="markNoticeRead(notice.id)">
            <strong>{{ $t(notice.title) }}</strong><span>{{ $t(notice.body, { code: notice.code || '' }) }}</span>
          </router-link>
        </div>
        <div v-if="userOpen" class="pop menu-pop" data-top-overlay="user">
          <router-link to="/colaborador/perfil"><v-icon icon="mdi-account-circle-outline" size="18" />{{ $t('t-profile') }}</router-link>
          <button type="button" @click="leave"><v-icon icon="mdi-logout" size="18" />{{ $t('t-sign-out') }}</button>
        </div>
        <main id="conteudo" class="content"><div class="content-inner">
          <p v-if="portal.loading" class="muted">{{ $t('t-loading') }}</p>
          <p v-else-if="portal.error" class="callout" data-tone="danger">{{ $t('t-load-error') }}</p>
          <router-view v-if="!portal.loading" />
        </div></main>
      </div>
    </div>
    <button v-if="navOpen" class="scrim" type="button" :aria-label="$t('t-close-menu')" @click="navOpen = false" />
    <nav class="bottom" :aria-label="$t('t-shortcuts')">
      <router-link v-for="item in items.filter((entry) => entry.mobile)" :key="item.to" :to="item.to" :aria-current="isActive(item) ? 'page' : undefined">
        <NavIcon :icon="item.icon" />{{ $t(item.label) }}
      </router-link>
    </nav>
  </div>
</template>
