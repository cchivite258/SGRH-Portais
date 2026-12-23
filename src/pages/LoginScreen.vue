<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import PortalBar from '@/app/PortalBar.vue'
import { demoAccounts, matchesDemo, signIn, type PortalId } from '@/app/session'
import { authService } from '@/app/http/httpServiceProvider'
import { getFirstApiErrorMessage } from '@/app/common/apiErrors'
import { loadPortal } from '@/portalColaborador/data/store'

const props = defineProps<{ portal: PortalId }>()

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const email = ref('')
const password = ref('')
const remember = ref(false)
const showPassword = ref(false)
const submitted = ref(false)
const failed = ref(false)
const forgot = ref(false)
const loading = ref(false)
const errorMessage = ref('')

const home = computed(() => (props.portal === 'colaborador' ? '/colaborador' : '/clinica'))
const leadKey = computed(() => (props.portal === 'colaborador' ? 't-login-lead-collaborator' : 't-login-lead-clinic'))
const titleKey = computed(() => (props.portal === 'colaborador' ? 't-collaborator-portal' : 't-clinic-portal'))
const forgotKey = computed(() => (props.portal === 'colaborador' ? 't-forgot-note-collaborator' : 't-forgot-note-clinic'))
const emailError = computed(() => submitted.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()))
const passwordError = computed(() => submitted.value && !password.value)

const submit = async () => {
  submitted.value = true
  failed.value = false
  errorMessage.value = ''
  if (emailError.value || passwordError.value) return

  const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : ''
  const safe = redirect.startsWith(home.value) && !redirect.startsWith(`${home.value}/entrar`)

  if (props.portal === 'clinica') {
    if (!matchesDemo(props.portal, email.value, password.value)) {
      failed.value = true
      return
    }
    signIn(props.portal, remember.value)
    router.push(safe ? redirect : home.value)
    return
  }

  loading.value = true
  try {
    await authService.login(email.value.trim(), password.value, remember.value)
    signIn(props.portal, remember.value)
    await loadPortal()
    router.push(safe ? redirect : home.value)
  } catch (error) {
    failed.value = true
    errorMessage.value = getFirstApiErrorMessage(error, t('t-login-error')) || t('t-login-error')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="auth" :data-portal="portal">
    <div class="tools"><PortalBar /></div>
    <section class="card">
      <aside>
        <span class="mark"><v-icon :icon="portal === 'colaborador' ? 'mdi-heart-pulse' : 'mdi-hospital-building'" size="22" /></span>
        <p class="kicker">SIGRH</p>
        <h1>{{ $t(titleKey) }}</h1>
        <p>{{ $t(leadKey) }}</p>
        <router-link to="/">{{ $t('t-portals') }}</router-link>
      </aside>
      <form @submit.prevent="submit">
        <h2>{{ $t('t-login') }}</h2>
        <p class="muted">{{ $t('t-welcome-back') }}</p>
        <p v-if="failed" class="alert" role="alert">{{ errorMessage || $t('t-login-error') }}</p>
        <label class="field required" :class="{ 'has-error': emailError }">
          <span>{{ $t('t-email') }}</span>
          <input v-model="email" type="email" autocomplete="username" />
          <small v-if="emailError">{{ $t('t-err-email') }}</small>
        </label>
        <div class="pass-head">
          <span class="required-mark">{{ $t('t-password') }}</span>
          <button class="text" type="button" @click="forgot = !forgot">{{ $t('t-forgot-password') }}</button>
        </div>
        <label class="field" :class="{ 'has-error': passwordError }">
          <span class="secret">
            <input v-model="password" :type="showPassword ? 'text' : 'password'" autocomplete="current-password" />
            <button class="eye" type="button" :aria-label="$t('t-password')" @click="showPassword = !showPassword">
              <v-icon :icon="showPassword ? 'mdi-eye-off-outline' : 'mdi-eye-outline'" size="18" />
            </button>
          </span>
          <small v-if="passwordError">{{ $t('t-err-password') }}</small>
        </label>
        <p v-if="forgot" class="note">{{ $t(forgotKey) }}</p>
        <label class="check"><input v-model="remember" type="checkbox" /> {{ $t('t-remember') }}</label>
        <button class="submit" type="submit" :disabled="loading"><v-icon icon="mdi-login" size="18" />{{ $t('t-sign-in') }}</button>
        <p v-if="portal === 'clinica'" class="demo">{{ $t('t-login-demo', demoAccounts[portal]) }}</p>
      </form>
    </section>
    <p class="copy">&copy; {{ new Date().getFullYear() }} SIGRH</p>
  </main>
</template>

<style scoped>
.auth {
  min-height: 100dvh;
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 16px;
  padding: 72px 20px 32px;
  background: var(--page, #e8eef6);
  color: var(--ink);
  font-family: "Poppins", sans-serif;
}
.tools { position: absolute; top: 16px; right: 20px; }
.card {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  width: min(760px, 100%);
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 18px;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.05);
  overflow: hidden;
}
aside {
  display: grid;
  align-content: center;
  gap: 8px;
  padding: 32px 28px;
  background: #eef0f7;
  color: #1e1a22;
}
.mark {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: #fff;
  color: #3762ea;
}
.auth[data-portal="clinica"] .mark { color: #3a96a6; }
.kicker { margin: 8px 0 0; font-size: 12px; font-weight: 600; letter-spacing: 0.08em; color: #3762ea; }
.auth[data-portal="clinica"] .kicker { color: #3a96a6; }
aside h1 { margin: 0; font-size: 1.35rem; font-weight: 600; line-height: 1.3; }
aside p { margin: 0; color: #5c616e; line-height: 1.5; }
aside a { margin-top: 12px; color: #3762ea; font-weight: 500; text-decoration: none; }
.auth[data-portal="clinica"] aside a { color: #3a96a6; }
form {
  display: grid;
  align-content: center;
  justify-self: center;
  width: min(calc(100% - 48px), 380px);
  min-width: 0;
  box-sizing: border-box;
  gap: 12px;
  padding: 36px 0;
}
form h2 { margin: 0; text-align: center; font-size: 1.15rem; font-weight: 600; }
.muted, .demo, .note { margin: 0; color: var(--muted); font-size: 13px; line-height: 1.45; }
.muted { text-align: center; margin-bottom: 8px; }
.alert { margin: 0; padding: 10px 12px; border-radius: 4px; background: rgba(255, 108, 108, 0.14); color: #c64545; }
.field { display: grid; gap: 6px; font-size: 14px; font-weight: 500; }
.field.required > span::after,
.required-mark::after { content: " *"; color: #e25454; font-weight: 600; }
.field input, .secret input {
  width: 100%;
  box-sizing: border-box;
  height: 40px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 4px;
  background: var(--surface);
  color: var(--ink);
  font: inherit;
  font-weight: 400;
}
.field input:focus, .secret input:focus { outline: 2px solid rgba(55, 98, 234, 0.35); border-color: #3762ea; }
.auth[data-portal="clinica"] .field input:focus,
.auth[data-portal="clinica"] .secret input:focus { outline-color: rgba(74, 176, 193, 0.4); border-color: #4ab0c1; }
.field.has-error input, .field.has-error .secret input { border-color: #ff6c6c; }
.field small { color: #c64545; font-weight: 400; }
.pass-head { display: flex; justify-content: space-between; gap: 12px; align-items: baseline; font-size: 14px; font-weight: 500; }
.text, .eye { border: 0; background: transparent; color: #3762ea; cursor: pointer; font: inherit; font-weight: 400; padding: 0; }
.auth[data-portal="clinica"] .text { color: #3a96a6; }
.secret { position: relative; display: block; }
.secret input { padding-right: 40px; }
.eye { position: absolute; top: 8px; right: 8px; color: var(--muted); }
.check { display: flex; align-items: center; gap: 8px; font-size: 14px; }
.submit { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 40px; border: 0; border-radius: 8px; background: #3762ea; color: #fff; font: inherit; font-weight: 500; cursor: pointer; }
.auth[data-portal="clinica"] .submit { background: #4ab0c1; }
.copy { margin: 0; color: var(--muted); font-size: 13px; }
@media (max-width: 760px) {
  .card { grid-template-columns: 1fr; }
  aside { align-content: start; }
}
</style>
