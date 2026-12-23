import { computed, ref, type Ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { NavItem } from '@/app/ui/types'

/** Filtra itens de navegação pela etiqueta traduzida. */
export function useMenuFilter(items: NavItem[] | Ref<NavItem[]>) {
  const { t } = useI18n()
  const menuQuery = ref('')

  const visibleItems = computed(() => {
    const list = Array.isArray(items) ? items : items.value
    const q = menuQuery.value.trim().toLocaleLowerCase()
    if (!q) return list
    return list.filter((item) => t(item.label).toLocaleLowerCase().includes(q))
  })

  const clearMenuQuery = () => {
    menuQuery.value = ''
  }

  return { menuQuery, visibleItems, clearMenuQuery }
}
