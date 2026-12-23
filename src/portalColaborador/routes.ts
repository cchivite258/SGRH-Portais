import type { RouteRecordRaw } from 'vue-router'
import PortalShell from '@/portalColaborador/layout/PortalShell.vue'

export const colaboradorRoutes: RouteRecordRaw[] = [
  {
    path: '/colaborador',
    component: PortalShell,
    children: [
      { path: '', name: 'ColaboradorInicio', component: () => import('@/portalColaborador/pages/Inicio.vue'), meta: { title: 't-collaborator-portal' } },
      { path: 'cobertura', name: 'ColaboradorCobertura', component: () => import('@/portalColaborador/pages/Cobertura.vue'), meta: { title: 't-coverage' } },
      { path: 'pedidos', name: 'ColaboradorPedidos', component: () => import('@/portalColaborador/pages/Pedidos.vue'), meta: { title: 't-requests' } },
      { path: 'pedidos/novo', name: 'ColaboradorNovoPedido', component: () => import('@/portalColaborador/pages/NovoPedido.vue'), meta: { title: 't-new-request' } },
      { path: 'pedidos/:id/editar', name: 'ColaboradorEditarPedido', component: () => import('@/portalColaborador/pages/NovoPedido.vue'), meta: { title: 't-edit-request' } },
      { path: 'pedidos/:id', name: 'ColaboradorPedido', component: () => import('@/portalColaborador/pages/PedidoDetalhe.vue'), meta: { title: 't-request' } },
      { path: 'facturas', redirect: '/colaborador/pedidos' },
      { path: 'facturas/:id', redirect: (to) => `/colaborador/pedidos/${Array.isArray(to.params.id) ? to.params.id[0] : to.params.id}` },
      { path: 'perfil', name: 'ColaboradorPerfil', component: () => import('@/portalColaborador/pages/Perfil.vue'), meta: { title: 't-profile' } },
    ],
  },
]
