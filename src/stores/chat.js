import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getItem, setItem, removeItem } from '@/utils/storage'
import { sendChatRequest, sendDemoRequest, abortCurrentRequest } from '@/api/chat'
import { useSettingsStore } from './settings'

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

export const useChatStore = defineStore('chat', () => {
  const conversations = ref(getItem('conversations', []))
  const activeConversationId = ref(getItem('activeConvId', null))
  const isGenerating = ref(false)

  const activeConversation = computed(() =>
    conversations.value.find((c) => c.id === activeConversationId.value),
  )

  const activeMessages = computed(() => {
    if (!activeConversationId.value) return []
    return getItem(`conv_${activeConversationId.value}`, [])
  })

  function persistConversations() {
    setItem('conversations', conversations.value)
  }

  function persistMessages(convId, messages) {
    setItem(`conv_${convId}`, messages)
  }

  function createConversation() {
    const conv = {
      id: generateId(),
      title: '新对话',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    conversations.value.unshift(conv)
    activeConversationId.value = conv.id
    persistConversations()
    setItem('activeConvId', conv.id)
    persistMessages(conv.id, [])
    return conv
  }

  function switchConversation(id) {
    if (isGenerating.value) {
      abortCurrentRequest()
      isGenerating.value = false
    }
    activeConversationId.value = id
    setItem('activeConvId', id)
  }

  function deleteConversation(id) {
    conversations.value = conversations.value.filter((c) => c.id !== id)
    removeItem(`conv_${id}`)
    persistConversations()
    if (activeConversationId.value === id) {
      const next = conversations.value[0]
      activeConversationId.value = next?.id || null
      setItem('activeConvId', activeConversationId.value)
    }
  }

  function renameConversation(id, title) {
    const conv = conversations.value.find((c) => c.id === id)
    if (conv) {
      conv.title = title
      persistConversations()
    }
  }

  function updateConversationTitle(convId, firstMessage) {
    const conv = conversations.value.find((c) => c.id === convId)
    if (conv && conv.title === '新对话') {
      conv.title = firstMessage.slice(0, 20) + (firstMessage.length > 20 ? '...' : '')
      persistConversations()
    }
  }

  async function sendMessage(content) {
    if (!content.trim() || isGenerating.value) return

    let convId = activeConversationId.value
    if (!convId) {
      const conv = createConversation()
      convId = conv.id
    }

    const messages = getItem(`conv_${convId}`, [])

    const userMsg = {
      id: generateId(),
      role: 'user',
      content: content.trim(),
      timestamp: Date.now(),
    }
    messages.push(userMsg)
    persistMessages(convId, messages)

    updateConversationTitle(convId, content.trim())

    const aiMsg = {
      id: generateId(),
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    }
    messages.push(aiMsg)
    persistMessages(convId, messages)

    isGenerating.value = true

    try {
      const settings = useSettingsStore()
      const contextMessages = messages
        .filter((m) => m.role === 'user' || (m.role === 'assistant' && m.content))
        .slice(-10)

      let reader
      if (settings.apiKey) {
        reader = await sendChatRequest(contextMessages, settings.apiKey, settings.model, settings.apiBase)
      } else {
        reader = await sendDemoRequest()
      }

      for await (const chunk of reader) {
        aiMsg.content += chunk
        const currentMessages = getItem(`conv_${convId}`, [])
        const idx = currentMessages.findIndex((m) => m.id === aiMsg.id)
        if (idx !== -1) {
          currentMessages[idx].content = aiMsg.content
          persistMessages(convId, currentMessages)
        }
      }

      const conv = conversations.value.find((c) => c.id === convId)
      if (conv) {
        conv.updatedAt = Date.now()
        persistConversations()
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        return
      }
      aiMsg.content = `抱歉，请求出错了：${err.message}`
      const currentMessages = getItem(`conv_${convId}`, [])
      const idx = currentMessages.findIndex((m) => m.id === aiMsg.id)
      if (idx !== -1) {
        currentMessages[idx].content = aiMsg.content
        persistMessages(convId, currentMessages)
      }
    } finally {
      isGenerating.value = false
    }
  }

  function stopGenerating() {
    abortCurrentRequest()
    isGenerating.value = false
  }

  function clearMessages() {
    if (!activeConversationId.value) return
    persistMessages(activeConversationId.value, [])
  }

  return {
    conversations,
    activeConversationId,
    activeConversation,
    activeMessages,
    isGenerating,
    createConversation,
    switchConversation,
    deleteConversation,
    renameConversation,
    sendMessage,
    stopGenerating,
    clearMessages,
  }
})
