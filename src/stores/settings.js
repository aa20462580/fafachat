import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { getItem, setItem } from '@/utils/storage'

export const useSettingsStore = defineStore('settings', () => {
  const apiKey = ref(getItem('apiKey', ''))
  const apiBase = ref(getItem('apiBase', 'https://api.chatanywhere.tech'))
  const model = ref(getItem('model', 'gpt-3.5-turbo'))
  const theme = ref(getItem('theme', 'light'))
  const showSettings = ref(false)
  const sidebarCollapsed = ref(false)

  function setApiKey(key) {
    apiKey.value = key
  }

  function setApiBase(url) {
    apiBase.value = url.replace(/\/+$/, '')
  }

  function setModel(m) {
    model.value = m
  }

  function toggleTheme() {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
  }

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', theme.value)
  }

  watch(apiKey, (val) => setItem('apiKey', val))
  watch(apiBase, (val) => setItem('apiBase', val))
  watch(model, (val) => setItem('model', val))
  watch(theme, (val) => {
    setItem('theme', val)
    applyTheme()
  })

  applyTheme()

  return {
    apiKey,
    apiBase,
    model,
    theme,
    showSettings,
    sidebarCollapsed,
    setApiKey,
    setApiBase,
    setModel,
    toggleTheme,
    toggleSidebar,
  }
})
