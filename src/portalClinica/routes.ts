import type { RouteRecordRaw } from 'vue-router'
import PortalShell from '@/portalClinica/layout/PortalShell.vue'

export const clinicaRoutes: RouteRecordRaw[] = [
  {
    path: '/clinica',
    component: PortalShell,
    children: [
      { path: '', name: 'ClinicaInicio', component: () => import('@/portalClinica/pages/Inicio.vue'), meta: { title: 't-clinic-portal' } },
      { path: 'elegibilidade', name: 'ClinicaElegibilidade', component: () => import('@/portalClinica/pages/Elegibilidade.vue'), meta: { title: 't-eligibility' } },
      { path: 'facturas', name: 'ClinicaFacturas', component: () => import('@/portalClinica/pages/Facturas.vue'), meta: { title: 't-invoices' } },
      { path: 'facturas/nova', name: 'ClinicaNovaFactura', component: () => import('@/portalClinica/pages/NovaFactura.vue'), meta: { title: 't-new-invoice' } },
      { path: 'facturas/:id', name: 'ClinicaFactura', component: () => import('@/portalClinica/pages/FacturaDetalhe.vue'), meta: { title: 't-invoice' } },
      { path: 'pagamentos', name: 'ClinicaPagamentos', component: () => import('@/portalClinica/pages/Pagamentos.vue'), meta: { title: 't-payments' } },
      { path: 'perfil', name: 'ClinicaPerfil', component: () => import('@/portalClinica/pages/Perfil.vue'), meta: { title: 't-clinic' } },
    ],
  },
]
