import { computed, ref, watch, type MaybeRefOrGetter, toValue } from 'vue'

export const PAGE_SIZE_OPTIONS = [5, 10, 25, 50] as const

/** Paginação local sobre uma lista já filtrada. */
export function usePagination<T>(source: MaybeRefOrGetter<T[]>, defaultPerPage = 10) {
  const page = ref(1)
  const itemsPerPage = ref(defaultPerPage)
  const list = computed(() => toValue(source))

  const totalItems = computed(() => list.value.length)
  const totalPages = computed(() => Math.max(1, Math.ceil(totalItems.value / itemsPerPage.value) || 1))

  const pageItems = computed(() => {
    const start = (page.value - 1) * itemsPerPage.value
    return list.value.slice(start, start + itemsPerPage.value)
  })

  const rangeStart = computed(() => (totalItems.value === 0 ? 0 : (page.value - 1) * itemsPerPage.value + 1))
  const rangeEnd = computed(() => Math.min(page.value * itemsPerPage.value, totalItems.value))

  watch(list, () => {
    page.value = 1
  })

  watch(itemsPerPage, () => {
    page.value = 1
  })

  watch(totalPages, (pages) => {
    if (page.value > pages) page.value = pages
  })

  return {
    page,
    itemsPerPage,
    totalItems,
    totalPages,
    pageItems,
    rangeStart,
    rangeEnd,
  }
}
