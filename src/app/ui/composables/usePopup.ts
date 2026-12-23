import { computed, ref } from 'vue'

const openId = ref('')

/** Um único popup aberto de cada vez entre selects e calendários. */
export function usePopup(uid: string) {
  const open = computed(() => openId.value === uid)
  const show = () => {
    openId.value = uid
  }
  const hide = () => {
    if (openId.value === uid) openId.value = ''
  }
  return { open, show, hide }
}
