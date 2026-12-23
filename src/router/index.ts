import { createRouter, createWebHistory } from 'vue-router'
import { colaboradorRoutes } from '@/portalColaborador/routes'
import { clinicaRoutes } from '@/portalClinica/routes'
import i18n from '@/plugins/i18n'
import { isSignedIn, type PortalId } from '@/app/session'

const portalOf = (path: string): PortalId | null => {
  if (path === '/colaborador' || path.startsWith('/colaborador/')) return 'colaborador'
  if (path === '/clinica' || path.startsWith('/clinica/')) return 'clinica'
  return null
}

const tail = (value: unknown) => (Array.isArray(value) ? value.filter(Boolean).join('/') : typeof value === 'string' ? value : '')
const move = (base: string, value: unknown) => {
  const rest = tail(value)
  return rest ? `${base}/${rest}` : base
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'Entrada', component: () => import('@/pages/Entrada.vue'), meta: { title: 't-portals' } },
    { path: '/colaborador/entrar', name: 'ColaboradorEntrar', component: () => import('@/pages/LoginScreen.vue'), props: { portal: 'colaborador' }, meta: { title: 't-login' } },
    { path: '/clinica/entrar', name: 'ClinicaEntrar', component: () => import('@/pages/LoginScreen.vue'), props: { portal: 'clinica' }, meta: { title: 't-login' } },
    { path: '/portal/colaborador/:pathMatch(.*)*', redirect: (to) => move('/colaborador', to.params.pathMatch) },
    { path: '/portal/clinica/:pathMatch(.*)*', redirect: (to) => move('/clinica', to.params.pathMatch) },
    ...colaboradorRoutes,
    ...clinicaRoutes,
  ],
})

router.beforeEach((to) => {
  const portal = portalOf(to.path)
  if (!portal) return true
  const loginPath = `/${portal}/entrar`
  if (to.path === loginPath) return isSignedIn(portal) ? `/${portal}` : true
  if (!isSignedIn(portal)) return { path: loginPath, query: { redirect: to.fullPath } }
  return true
})

router.afterEach((to) => {
  const title = typeof to.meta.title === 'string' ? String(i18n.global.t(to.meta.title)) : 'Portais'
  document.title = `${title} | SIGRH Portais`
})

export default router
