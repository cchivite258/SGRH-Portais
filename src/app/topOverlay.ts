import { reactive } from 'vue'

export type TopOverlay = 'lang' | 'notices' | 'user' | null

export const topOverlay = reactive({
  open: null as TopOverlay,
})

export function toggleTopOverlay(id: Exclude<TopOverlay, null>) {
  topOverlay.open = topOverlay.open === id ? null : id
}

export function closeTopOverlay() {
  topOverlay.open = null
}

export function isTopOverlay(id: Exclude<TopOverlay, null>) {
  return topOverlay.open === id
}
