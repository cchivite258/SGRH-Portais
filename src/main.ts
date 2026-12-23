import { createApp, watch } from 'vue'
import { createVuetify } from 'vuetify'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import App from './App.vue'
import router from './router'
import i18n from './plugins/i18n'
import { preferences } from './app/preferences'
import './style.css'
import './app/portal-mode.css'

const vuetify = createVuetify({
  theme: {
    defaultTheme: 'sgrh',
    themes: {
      sgrh: {
        dark: false,
        colors: {
          background: '#f7f7f7',
          primary: '#3762ea',
          secondary: '#1e1a22',
          info: '#4ab0c1',
          success: '#2dcb73',
          warning: '#f6b749',
          error: '#ff6c6c',
        },
      },
      sgrhDark: {
        dark: true,
        colors: {
          background: '#0f1114',
          primary: '#3762ea',
          secondary: '#697178',
          info: '#4ab0c1',
          success: '#2dcb73',
          warning: '#f6b749',
          error: '#ff6c6c',
        },
      },
    },
  },
})

watch(() => preferences.theme, (theme) => {
  vuetify.theme.global.name.value = theme === 'dark' ? 'sgrhDark' : 'sgrh'
}, { immediate: true })

watch(() => preferences.locale, (locale) => {
  i18n.global.locale.value = locale
}, { immediate: true })

createApp(App).use(router).use(i18n).use(vuetify).mount('#app')
