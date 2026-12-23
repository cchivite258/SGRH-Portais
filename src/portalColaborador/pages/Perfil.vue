<script lang="ts" setup>
import { computed, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { PageHeader, UiInput, UiSelect } from '@/app/ui'
import { formatDate, portal, updateProfile } from '@/portalColaborador/data/store'

const { t } = useI18n()
const channelItems = computed(() => [
  { value: 'email', label: t('t-email') },
  { value: 'sms', label: t('t-sms') },
])

const saved = ref(false)
const dirty = ref(false)
const errors = ref<Record<string, string>>({})
const form = reactive({ email: portal.profile.email, phone: portal.profile.phone, channel: portal.profile.channel })
const initials = computed(() => portal.profile.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || '—')
const textLabel = (value?: string) => value?.trim() || '—'
const dateLabel = (value?: string) => (value ? formatDate(value) : '—')

const syncForm = () => {
  form.email = portal.profile.email
  form.phone = portal.profile.phone
  form.channel = portal.profile.channel
}

watch(() => [portal.loaded, portal.profile.email, portal.profile.phone, portal.profile.channel] as const, () => {
  if (!dirty.value) syncForm()
})

const markDirty = () => {
  dirty.value = true
  saved.value = false
}

const save = () => {
  const next: Record<string, string> = {}
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 't-err-email'
  if (form.phone.replace(/\D/g, '').length < 9) next.phone = 't-err-phone'
  errors.value = next
  if (Object.keys(next).length) { saved.value = false; return }
  updateProfile(form)
  dirty.value = false
  saved.value = true
}
</script>

<template>
  <section class="profile-page">
    <PageHeader :kicker="$t('t-account')" :title="$t('t-profile')" :lede="$t('t-profile-lead')" />

    <article class="card card-pad identity">
      <span class="identity-avatar" aria-hidden="true">{{ initials }}</span>
      <div>
        <h2>{{ textLabel(portal.profile.name) }}</h2>
        <p>{{ textLabel(portal.profile.employeeNumber) }} · {{ $t(portal.profile.department) }}</p>
        <p class="muted">{{ $t(portal.profile.role) }}</p>
      </div>
    </article>

    <div class="profile-layout">
      <article class="card card-pad">
        <header class="block-head">
          <span class="block-ico"><v-icon icon="mdi-badge-account-outline" size="18" /></span>
          <div>
            <h2>{{ $t('t-contract-data') }}</h2>
            <p>{{ $t('t-contract-data-lead') }}</p>
          </div>
        </header>
        <dl class="facts">
          <div>
            <dt>{{ $t('t-name') }}</dt>
            <dd>{{ textLabel(portal.profile.name) }}</dd>
          </div>
          <div>
            <dt>{{ $t('t-role') }}</dt>
            <dd>{{ $t(portal.profile.role) }}</dd>
          </div>
          <div>
            <dt>{{ $t('t-unit') }}</dt>
            <dd>{{ $t(portal.profile.department) }}</dd>
          </div>
          <div>
            <dt>{{ $t('t-employee-no') }}</dt>
            <dd>{{ textLabel(portal.profile.employeeNumber) }}</dd>
          </div>
          <div>
            <dt>{{ $t('t-admission') }}</dt>
            <dd>{{ dateLabel(portal.profile.admissionDate) }}</dd>
          </div>
          <div>
            <dt>{{ $t('t-refund-account') }}</dt>
            <dd>{{ portal.profile.iban.trim() ? portal.profile.iban : $t('t-no-refund-account') }}</dd>
          </div>
        </dl>
      </article>

      <form class="card card-pad fields" @submit.prevent="save">
        <header class="block-head">
          <span class="block-ico"><v-icon icon="mdi-card-account-phone-outline" size="18" /></span>
          <div>
            <h2>{{ $t('t-contacts') }}</h2>
            <p>{{ $t('t-contacts-lead') }}</p>
          </div>
        </header>
        <label class="field required" :class="{ 'has-error': errors.email }">
          <span>{{ $t('t-email') }}</span>
          <UiInput v-model="form.email" type="email" :invalid="!!errors.email" :aria-label="$t('t-email')" @input="markDirty" />
          <small v-if="errors.email" class="error">{{ $t(errors.email) }}</small>
        </label>
        <label class="field required" :class="{ 'has-error': errors.phone }">
          <span>{{ $t('t-phone') }}</span>
          <UiInput v-model="form.phone" type="tel" :invalid="!!errors.phone" :aria-label="$t('t-phone')" @input="markDirty" />
          <small v-if="errors.phone" class="error">{{ $t(errors.phone) }}</small>
        </label>
        <label class="field">
          <span>{{ $t('t-preferred-notice') }}</span>
          <UiSelect v-model="form.channel" :options="channelItems" :aria-label="$t('t-preferred-notice')" @change="markDirty" />
        </label>
        <div v-if="saved" class="callout" data-tone="ok"><strong>{{ $t('t-contacts-saved') }}</strong><p>{{ $t('t-integration-later') }}</p></div>
        <button class="btn btn-primary" type="submit"><v-icon icon="mdi-content-save-outline" size="18" />{{ $t('t-save-contacts') }}</button>
      </form>
    </div>
  </section>
</template>

<style scoped>
.profile-page { display: grid; gap: 12px; }
.identity { display: flex; gap: 14px; align-items: center; }
.identity-avatar {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  background: var(--accent-soft);
  color: var(--accent-dark);
  font-size: 1.05rem;
  font-weight: 600;
  flex: none;
}
.identity h2 { margin: 0; font-size: 1.05rem; font-weight: 600; }
.identity p { margin: 2px 0 0; }
.profile-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(280px, 0.85fr);
  gap: 12px;
  align-items: start;
}
.block-head { display: flex; gap: 10px; align-items: flex-start; margin-bottom: 14px; }
.block-head h2 { margin: 0; font-size: 0.95rem; font-weight: 600; }
.block-head p { margin: 2px 0 0; color: var(--muted); font-size: 0.8125rem; }
.block-ico {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: var(--accent-soft);
  color: var(--accent);
  flex: none;
}
.facts { margin: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 16px; }
.facts dt { color: var(--muted); font-size: 12px; }
.facts dd { margin: 2px 0 0; font-weight: 600; overflow-wrap: anywhere; }
.profile-page .callout { margin: 0; }
.profile-page .btn-primary { justify-self: start; }
@media (max-width: 800px) {
  .profile-layout,
  .facts { grid-template-columns: 1fr; }
}
</style>
