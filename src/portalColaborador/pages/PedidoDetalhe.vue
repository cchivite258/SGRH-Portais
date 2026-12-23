<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { getFirstApiErrorMessage } from '@/app/common/apiErrors'
import { EmptyState, PageHeader, StatusPill, UiButton } from '@/app/ui'
import {
  canChangeRequest,
  deleteInvoice,
  downloadInvoiceAttachment,
  formatDate,
  loadInvoice,
  money,
  portal,
  replaceInvoiceAttachment,
  requestStatusMeta,
} from '@/portalColaborador/data/store'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const loading = ref(false)
const actionError = ref('')
const pendingDelete = ref(false)
const deleting = ref(false)
const replacing = ref(false)
const requestId = computed(() => (Array.isArray(route.params.id) ? route.params.id[0] : route.params.id) || '')
const record = computed(() => portal.invoiceRecords.find((item) => item.id === requestId.value))
const request = computed(() => portal.requests.find((item) => item.id === requestId.value))
const invoice = computed(() => portal.invoices.find((item) => item.id === requestId.value))
const editable = computed(() => canChangeRequest(invoice.value?.status || request.value?.status))
const hasAttachment = computed(() => Boolean(record.value?.invoiceAttachment?.id || record.value?.invoiceAttachment?.originalFilename))
const statusLabel = computed(() => t(requestStatusMeta[invoice.value?.status || '']?.label || invoice.value?.status || ''))
const statusTone = computed(() => requestStatusMeta[invoice.value?.status || '']?.tone || 'neutral')
const attachmentLabel = computed(() => record.value?.invoiceAttachment?.originalFilename || t('t-not-attached'))

const dateLabel = (value?: string) => (value ? formatDate(value) : '—')
const textLabel = (value?: string) => value?.trim() || '—'

onMounted(async () => {
  if (!requestId.value) return
  loading.value = true
  try {
    await loadInvoice(requestId.value)
  } catch (error) {
    actionError.value = getFirstApiErrorMessage(error, t('t-request-missing')) || t('t-request-missing')
  } finally {
    loading.value = false
  }
})

const download = async () => {
  if (!requestId.value || !hasAttachment.value) return
  actionError.value = ''
  try {
    await downloadInvoiceAttachment(requestId.value, record.value?.invoiceAttachment?.originalFilename)
  } catch (error) {
    actionError.value = getFirstApiErrorMessage(error, t('t-download-error')) || t('t-download-error')
  }
}

const onReplace = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || !requestId.value) return
  replacing.value = true
  actionError.value = ''
  try {
    await replaceInvoiceAttachment(requestId.value, file)
  } catch (error) {
    actionError.value = getFirstApiErrorMessage(error, t('t-attachment-error')) || t('t-attachment-error')
  } finally {
    replacing.value = false
  }
}

const confirmDelete = async () => {
  if (!requestId.value) return
  deleting.value = true
  actionError.value = ''
  try {
    await deleteInvoice(requestId.value)
    await router.push('/colaborador/pedidos')
  } catch (error) {
    actionError.value = getFirstApiErrorMessage(error, t('t-delete-error')) || t('t-delete-error')
    pendingDelete.value = false
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <section v-if="loading" class="card card-pad"><p class="muted">{{ $t('t-loading') }}</p></section>
  <section v-else-if="invoice" class="request-view">
    <router-link class="back" to="/colaborador/pedidos">{{ $t('t-requests') }}</router-link>
    <PageHeader :kicker="invoice.number" :title="invoice.provider || $t('t-request')" :lede="`${invoice.beneficiaryName} · ${dateLabel(record?.issueDate || invoice.issueDate)}`">
      <template #actions>
        <StatusPill :label="statusLabel" :tone="statusTone" />
        <UiButton v-if="editable" :to="`/colaborador/pedidos/${invoice.id}/editar`" icon="mdi-pencil-outline">{{ $t('t-edit') }}</UiButton>
        <UiButton v-if="editable" variant="ghost" icon="mdi-delete-outline" @click="pendingDelete = true">{{ $t('t-delete') }}</UiButton>
      </template>
    </PageHeader>

    <p v-if="actionError" class="callout" data-tone="danger">{{ actionError }}</p>
    <div v-if="request?.rejection" class="callout" data-tone="danger"><strong>{{ $t('t-why-rejected') }}</strong><p>{{ request.rejection }}</p></div>

    <div class="amount-strip">
      <div>
        <span>{{ $t('t-total') }}</span>
        <strong>{{ money(invoice.amount) }}</strong>
      </div>
      <div>
        <span>{{ $t('t-covered') }}</span>
        <strong>{{ money(invoice.covered) }}</strong>
      </div>
    </div>

    <div class="view-layout">
      <div class="view-main">
        <article class="card card-pad">
          <header class="block-head">
            <span class="block-ico"><v-icon icon="mdi-account-outline" size="18" /></span>
            <div>
              <h2>{{ $t('t-who-beneficiary') }}</h2>
              <p>{{ $t('t-request-beneficiary-lead') }}</p>
            </div>
          </header>
          <div class="facts">
            <div>
              <span>{{ $t('t-name') }}</span>
              <strong>{{ invoice.beneficiaryName }}</strong>
            </div>
            <div>
              <span>{{ $t('t-provider') }}</span>
              <strong>{{ textLabel(invoice.provider) }}</strong>
            </div>
          </div>
        </article>

        <article class="card card-pad">
          <header class="block-head">
            <span class="block-ico"><v-icon icon="mdi-file-document-outline" size="18" /></span>
            <div>
              <h2>{{ $t('t-invoice-data') }}</h2>
              <p>{{ $t('t-invoice-data-lead') }}</p>
            </div>
          </header>
          <div class="facts">
            <div>
              <span>{{ $t('t-issue-date') }}</span>
              <strong>{{ dateLabel(record?.issueDate || invoice.issueDate) }}</strong>
            </div>
            <div>
              <span>{{ $t('t-service-provision-date') }}</span>
              <strong>{{ dateLabel(record?.serviceProvisionDate || invoice.issueDate) }}</strong>
            </div>
            <div>
              <span>{{ $t('t-due-date') }}</span>
              <strong>{{ dateLabel(record?.dueDate) }}</strong>
            </div>
            <div>
              <span>{{ $t('t-currency') }}</span>
              <strong>{{ textLabel(record?.currency?.name || record?.currency?.symbol) }}</strong>
            </div>
            <div>
              <span>{{ $t('t-invoice-reference') }}</span>
              <strong>{{ textLabel(record?.invoiceReferenceNumber) }}</strong>
            </div>
            <div>
              <span>{{ $t('t-invoice-number') }}</span>
              <strong>{{ textLabel(invoice.number) }}</strong>
            </div>
          </div>
        </article>

        <article class="card card-pad">
          <header class="block-head">
            <span class="block-ico"><v-icon icon="mdi-clipboard-pulse-outline" size="18" /></span>
            <div>
              <h2>{{ $t('t-invoice-items') }}</h2>
              <p>{{ $t('t-request-items-lead') }}</p>
            </div>
          </header>
          <div v-if="invoice.items?.length" class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>{{ $t('t-description') }}</th>
                  <th>{{ $t('t-qty') }}</th>
                  <th class="amount">{{ $t('t-price') }}</th>
                  <th class="amount">{{ $t('t-total') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in invoice.items" :key="item.id">
                  <td>{{ item.description || '—' }}</td>
                  <td>{{ item.quantity }}</td>
                  <td class="amount">{{ money(item.unitPrice) }}</td>
                  <td class="amount">{{ money(item.totalAmount) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-else class="muted">{{ $t('t-no-invoice-items') }}</p>
        </article>

        <article class="card card-pad">
          <header class="block-head">
            <span class="block-ico"><v-icon icon="mdi-paperclip" size="18" /></span>
            <div>
              <h2>{{ $t('t-documents') }}</h2>
              <p>{{ $t('t-request-documents-lead') }}</p>
            </div>
          </header>
          <div class="file-card" :data-missing="hasAttachment ? 'false' : 'true'">
            <span class="file-ico"><v-icon :icon="hasAttachment ? 'mdi-file-check-outline' : 'mdi-file-outline'" size="20" /></span>
            <div>
              <strong>{{ $t('t-original-invoice') }}</strong>
              <p>{{ attachmentLabel }}</p>
            </div>
            <div v-if="hasAttachment || editable" class="head-actions">
              <UiButton v-if="hasAttachment" variant="ghost" icon="mdi-download-outline" @click="download">{{ $t('t-download-attachment') }}</UiButton>
              <label v-if="editable" class="btn btn-ghost">
                <v-icon icon="mdi-paperclip" size="18" />
                {{ replacing ? $t('t-loading') : $t('t-replace-attachment') }}
                <input type="file" accept=".pdf,image/*" :aria-label="$t('t-replace-attachment')" :disabled="replacing" @change="onReplace" />
              </label>
            </div>
          </div>
        </article>
      </div>

      <aside class="card card-pad view-summary">
        <h2>{{ $t('t-invoice-summary') }}</h2>
        <dl>
          <div>
            <dt>{{ $t('t-status') }}</dt>
            <dd><StatusPill :label="statusLabel" :tone="statusTone" /></dd>
          </div>
          <div>
            <dt>{{ $t('t-who-beneficiary') }}</dt>
            <dd>{{ invoice.beneficiaryName }}</dd>
          </div>
          <div>
            <dt>{{ $t('t-provider') }}</dt>
            <dd>{{ textLabel(invoice.provider) }}</dd>
          </div>
          <div>
            <dt>{{ $t('t-original-invoice') }}</dt>
            <dd>{{ attachmentLabel }}</dd>
          </div>
        </dl>
        <div class="summary-total">
          <span>{{ $t('t-total') }}</span>
          <strong>{{ money(invoice.amount) }}</strong>
        </div>
        <div class="summary-total">
          <span>{{ $t('t-covered') }}</span>
          <strong>{{ money(invoice.covered) }}</strong>
        </div>
        <div class="summary-actions">
          <UiButton v-if="hasAttachment" icon="mdi-download-outline" @click="download">{{ $t('t-download-attachment') }}</UiButton>
          <UiButton to="/colaborador/pedidos" variant="ghost" icon="mdi-arrow-left">{{ $t('t-back-to-list') }}</UiButton>
        </div>
      </aside>
    </div>

    <div v-if="pendingDelete" class="dialog-scrim" @click.self="pendingDelete = false">
      <div class="dialog" role="dialog" :aria-label="$t('t-delete-request')">
        <h2>{{ $t('t-delete-request') }}</h2>
        <p>{{ $t('t-delete-confirm') }}</p>
        <div class="dialog-actions">
          <UiButton variant="ghost" icon="mdi-close" @click="pendingDelete = false">{{ $t('t-cancel') }}</UiButton>
          <UiButton icon="mdi-delete-outline" :disabled="deleting" @click="confirmDelete">{{ $t('t-confirm') }}</UiButton>
        </div>
      </div>
    </div>
  </section>
  <EmptyState v-else :title="$t('t-request-missing')">
    <p v-if="actionError" class="muted">{{ actionError }}</p>
    <UiButton to="/colaborador/pedidos" icon="mdi-arrow-left">{{ $t('t-back') }}</UiButton>
  </EmptyState>
</template>

<style scoped>
.request-view { display: grid; gap: 12px; }
.request-view .callout { margin: 0; }
.amount-strip {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  box-shadow: var(--shadow);
  overflow: hidden;
}
.amount-strip div { padding: 14px 16px; }
.amount-strip div + div { border-left: 1px solid var(--line); }
.amount-strip span { display: block; color: var(--muted); font-size: 12px; }
.amount-strip strong { display: block; margin-top: 2px; font-size: 1.15rem; font-weight: 600; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.view-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  gap: 12px;
  align-items: start;
}
.view-main { display: grid; gap: 12px; }
.block-head { display: flex; gap: 10px; align-items: flex-start; margin-bottom: 14px; }
.block-head h2 { margin: 0; font-size: 0.95rem; font-weight: 600; }
.block-head p { margin: 2px 0 0; color: var(--muted); font-size: 0.8125rem; }
.block-ico,
.file-ico {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: var(--accent-soft);
  color: var(--accent);
  flex: none;
}
.facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 16px; }
.facts span { display: block; color: var(--muted); font-size: 12px; }
.facts strong { display: block; margin-top: 2px; font-size: 0.875rem; overflow-wrap: anywhere; }
.table-wrap { overflow-x: auto; }
.file-card {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 12px;
  align-items: center;
  padding: 12px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--hover);
}
.file-card[data-missing="true"] { background: var(--surface); }
.file-card p { margin: 2px 0 0; color: var(--muted); overflow-wrap: anywhere; }
.view-summary { position: sticky; top: 86px; }
.view-summary h2 { margin: 0 0 12px; font-size: 0.95rem; }
.view-summary dl { margin: 0; display: grid; gap: 10px; }
.view-summary dt { color: var(--muted); font-size: 12px; }
.view-summary dd { margin: 2px 0 0; font-weight: 600; overflow-wrap: anywhere; }
.summary-total {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
}
.summary-total strong { font-size: 1.05rem; font-variant-numeric: tabular-nums; }
.summary-actions { display: grid; gap: 8px; margin-top: 14px; }
.summary-actions :deep(.btn) { width: 100%; }
@media (max-width: 960px) {
  .view-layout { grid-template-columns: 1fr; }
  .view-summary { position: static; }
}
@media (max-width: 700px) {
  .facts,
  .amount-strip { grid-template-columns: 1fr; }
  .amount-strip div + div { border-left: 0; border-top: 1px solid var(--line); }
  .file-card { grid-template-columns: auto minmax(0, 1fr); }
  .file-card .head-actions { grid-column: 1 / -1; }
}
</style>
