<script lang="ts" setup>
import PortalBar from '@/app/PortalBar.vue'
</script>

<template>
  <main class="gate">
    <header class="gate-bar">
      <div class="brand">
        <span class="mark"><v-icon icon="mdi-heart-pulse" size="18" /></span>
        <strong>SIGRH</strong>
      </div>
      <PortalBar />
    </header>

    <section class="sheet">
      <div class="intro">
        <p class="kicker">{{ $t('t-medical-assistance') }}</p>
        <h1>{{ $t('t-portals') }}</h1>
        <p class="lead">{{ $t('t-choose-lead') }}</p>
      </div>

      <div class="cards">
        <router-link class="card option" to="/colaborador/entrar">
          <span class="icon" aria-hidden="true"><v-icon icon="mdi-account-heart-outline" size="26" /></span>
          <span class="copy">
            <strong>{{ $t('t-collaborator') }}</strong>
            <small>{{ $t('t-collaborator-lead') }}</small>
          </span>
          <span class="cta"><v-icon icon="mdi-login" size="18" />{{ $t('t-enter-portal') }}</span>
        </router-link>

        <router-link class="card option clinic" to="/clinica/entrar">
          <span class="icon" aria-hidden="true"><v-icon icon="mdi-hospital-building" size="26" /></span>
          <span class="copy">
            <strong>{{ $t('t-clinic') }}</strong>
            <small>{{ $t('t-clinic-lead-card') }}</small>
          </span>
          <span class="cta"><v-icon icon="mdi-login" size="18" />{{ $t('t-enter-portal') }}</span>
        </router-link>
      </div>

      <p class="foot">&copy; {{ new Date().getFullYear() }} SIGRH</p>
    </section>
  </main>
</template>

<style scoped>
.gate {
  min-height: 100dvh;
  display: grid;
  grid-template-rows: auto 1fr;
  background:
    radial-gradient(circle at top right, rgba(55, 98, 234, 0.1), transparent 42%),
    radial-gradient(circle at bottom left, rgba(74, 176, 193, 0.12), transparent 38%),
    #e8eef6;
  color: var(--ink);
  font-family: "Poppins", sans-serif;
}
.gate-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 70px;
  padding: 0 24px;
  background: rgba(255, 255, 255, 0.72);
  border-bottom: 1px solid var(--line);
  backdrop-filter: blur(10px);
}
.brand { display: flex; align-items: center; gap: 10px; }
.brand strong { color: #3762ea; font-weight: 600; letter-spacing: 0.04em; }
.mark {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: #3762ea;
  color: #fff;
}
.sheet {
  width: min(720px, calc(100% - 40px));
  margin: 0 auto;
  align-self: center;
  display: grid;
  gap: 22px;
  padding: 28px 0 48px;
}
.intro { display: grid; gap: 8px; }
.kicker { margin: 0; color: var(--muted); font-size: 12px; font-weight: 500; }
h1 { margin: 0; font-size: clamp(1.75rem, 3vw, 2.15rem); font-weight: 600; letter-spacing: -0.03em; }
.lead { margin: 0; color: var(--muted); max-width: 42ch; line-height: 1.55; }
.cards { display: grid; gap: 14px; }
.card {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 16px;
  align-items: center;
  padding: 20px 22px;
  text-decoration: none;
  color: inherit;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 18px;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.05);
  transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
}
.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 16px 36px rgba(15, 23, 42, 0.08);
  border-color: color-mix(in srgb, #3762ea 28%, var(--line));
}
.card.clinic:hover { border-color: color-mix(in srgb, #4ab0c1 34%, var(--line)); }
.icon {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  background: rgba(55, 98, 234, 0.12);
  color: #2a4ec4;
}
.clinic .icon {
  background: rgba(74, 176, 193, 0.16);
  color: #3a96a6;
}
.copy { min-width: 0; display: grid; gap: 4px; }
.copy strong { font-size: 1.05rem; font-weight: 600; letter-spacing: -0.01em; }
.copy small { color: var(--muted); font-size: 13px; line-height: 1.4; }
.cta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 0 14px;
  border-radius: 10px;
  background: #3762ea;
  color: #fff;
  font-weight: 500;
  font-size: 13px;
  white-space: nowrap;
}
.clinic .cta { background: #4ab0c1; }
.foot { margin: 4px 0 0; color: var(--muted); font-size: 13px; }

@media (max-width: 640px) {
  .card {
    grid-template-columns: auto 1fr;
    grid-template-areas:
      "icon copy"
      "cta cta";
  }
  .icon { grid-area: icon; }
  .copy { grid-area: copy; }
  .cta { grid-area: cta; justify-content: center; }
}
</style>
