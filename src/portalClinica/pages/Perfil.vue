<script lang="ts" setup>
import { reactive, ref } from 'vue'
import { UiInput, UiTextarea } from '@/app/ui'
import { portal, updateProfile } from '@/portalClinica/data/store'

const saved = ref(false)
const form = reactive({ email: portal.profile.email, phone: portal.profile.phone, hours: portal.profile.hours })
const save = () => { updateProfile(form); saved.value = true }
</script>

<template>
  <section>
    <header class="page-head"><div><p class="kicker">{{ $t('t-registry') }}</p><h1 class="page-title">{{ $t('t-the-clinic') }}</h1><p class="lede">{{ $t('t-clinic-profile-lead') }}</p></div></header>
    <div class="grid-2">
      <article class="card card-pad">
        <div class="meta">
          <div><span>{{ $t('t-name') }}</span><strong>{{ portal.profile.name }}</strong></div>
          <div><span>NUIT</span><strong>{{ portal.profile.nuit }}</strong></div>
          <div><span>{{ $t('t-licence') }}</span><strong>{{ portal.profile.licence }}</strong></div>
          <div><span>{{ $t('t-address') }}</span><strong>{{ portal.profile.address }}</strong></div>
          <div><span>{{ $t('t-account-number') }}</span><strong>{{ portal.profile.iban }}</strong></div>
        </div>
      </article>
      <form class="card card-pad fields" @submit.prevent="save">
        <label class="field"><span>{{ $t('t-email') }}</span><UiInput v-model="form.email" type="email" :aria-label="$t('t-email')" /></label>
        <label class="field"><span>{{ $t('t-phone') }}</span><UiInput v-model="form.phone" type="tel" :aria-label="$t('t-phone')" /></label>
        <label class="field"><span>{{ $t('t-hours') }}</span><UiTextarea v-model="form.hours" :aria-label="$t('t-hours')" /></label>
        <div v-if="saved" class="callout" data-tone="ok"><strong>{{ $t('t-contact-saved') }}</strong></div>
        <button class="btn btn-primary" type="submit"><v-icon icon="mdi-content-save-outline" size="18" />{{ $t('t-save-contact') }}</button>
      </form>
    </div>
  </section>
</template>
