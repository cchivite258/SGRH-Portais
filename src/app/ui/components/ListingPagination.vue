<script lang="ts" setup>
import { computed } from 'vue'
import UiSelect from '@/app/ui/components/UiSelect.vue'
import { PAGE_SIZE_OPTIONS } from '@/app/ui/composables/usePagination'

const page = defineModel<number>('page', { required: true })
const itemsPerPage = defineModel<number>('itemsPerPage', { required: true })
const sizeOptions = PAGE_SIZE_OPTIONS.map((size) => ({ value: String(size), label: String(size) }))
const size = computed({
  get: () => String(itemsPerPage.value),
  set: (value: string) => { itemsPerPage.value = Number(value) },
})

defineProps<{
  totalItems: number
  totalPages: number
  rangeStart: number
  rangeEnd: number
}>()
</script>

<template>
  <div v-if="totalItems > 0" class="listing-pagination">
    <div class="listing-pagination__meta">
      <p class="listing-pagination__summary">
        {{ $t('t-showing') }}
        <strong>{{ rangeStart }}-{{ rangeEnd }}</strong>
        {{ $t('t-of') }}
        <strong>{{ totalItems }}</strong>
        {{ $t('t-results') }}
      </p>
      <label class="listing-pagination__size">
        <span>{{ $t('t-items-per-page') }}</span>
        <UiSelect v-model="size" compact :options="sizeOptions" :aria-label="$t('t-items-per-page')" />
      </label>
    </div>
    <v-pagination
      v-model="page"
      :length="totalPages"
      color="secondary"
      density="compact"
      variant="text"
      :total-visible="5"
      prev-icon="mdi-chevron-left"
      next-icon="mdi-chevron-right"
      class="listing-pagination__control"
    />
  </div>
</template>

<style scoped>
.listing-pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--line, #e9ebec);
}
.listing-pagination__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 18px;
}
.listing-pagination__summary {
  margin: 0;
  color: var(--muted, #878a99);
  font-size: 0.8125rem;
}
.listing-pagination__summary strong {
  color: var(--ink, #1e1a22);
  font-weight: 600;
}
.listing-pagination__size {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--muted, #878a99);
  font-size: 0.8125rem;
}
.listing-pagination__size :deep(.ui-select) { width: 88px; }
.listing-pagination__control {
  margin-inline-start: auto;
}
@media (max-width: 720px) {
  .listing-pagination {
    flex-direction: column;
    align-items: stretch;
  }
  .listing-pagination__control {
    margin-inline-start: 0;
    justify-content: center;
  }
}
</style>
