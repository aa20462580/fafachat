<template>
  <main class="chat-main">
    <header class="chat-header">
      <button class="btn-icon mobile-menu" @click="settings.toggleSidebar">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <path d="M3 12h18M3 6h18M3 18h18" />
        </svg>
      </button>
      <h2 class="chat-title">{{ currentTitle }}</h2>
      <div class="header-right">
        <select
          class="model-select"
          :value="settings.model"
          @change="settings.setModel($event.target.value)"
        >
          <option value="gpt-3.5-turbo">GPT-3.5</option>
          <option value="gpt-4">GPT-4</option>
          <option value="gpt-4-turbo">GPT-4 Turbo</option>
          <option value="gpt-4o">GPT-4o</option>
        </select>
        <button v-if="chatStore.activeConversationId" class="btn-icon" @click="chatStore.clearMessages" title="清空消息">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
          </svg>
        </button>
      </div>
    </header>

    <div class="chat-messages" ref="containerRef" @scroll="handleScroll">
      <template v-if="messages.length > 0">
        <ChatMessage
          v-for="msg in messages"
          :key="msg.id"
          :message="msg"
        />
      </template>
      <div v-else class="welcome-screen">
        <div class="welcome-star">✦</div>
        <h1 class="welcome-title">Fafachat</h1>
        <p class="welcome-desc">有什么可以帮你的？</p>
        <div class="welcome-cards">
          <button class="welcome-card" @click="quickSend('介绍一下你自己')">
            <div class="card-icon-wrap">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <span class="card-text">介绍一下你自己</span>
          </button>
          <button class="welcome-card" @click="quickSend('帮我写一段JavaScript代码')">
            <div class="card-icon-wrap">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
              </svg>
            </div>
            <span class="card-text">帮我写一段代码</span>
          </button>
          <button class="welcome-card" @click="quickSend('给我讲解一下Vue3的Composition API')">
            <div class="card-icon-wrap">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z" /><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z" />
              </svg>
            </div>
            <span class="card-text">讲解 Vue3 API</span>
          </button>
        </div>
        <p class="welcome-tip" v-if="!settings.apiKey">
          未配置 API Key，当前为演示模式。前往「设置」配置。
        </p>
      </div>
    </div>

    <ChatInput
      :isGenerating="chatStore.isGenerating"
      @send="handleSend"
      @stop="chatStore.stopGenerating"
    />
  </main>
</template>

<script setup>
import { computed, watch, ref } from 'vue'
import { useChatStore } from '@/stores/chat'
import { useSettingsStore } from '@/stores/settings'
import { useAutoScroll } from '@/composables/useAutoScroll'
import { getItem } from '@/utils/storage'
import ChatMessage from './ChatMessage.vue'
import ChatInput from './ChatInput.vue'

const chatStore = useChatStore()
const settings = useSettingsStore()
const { containerRef, scrollToBottom, handleScroll } = useAutoScroll()

const messages = ref([])

const currentTitle = computed(() => {
  return chatStore.activeConversation?.title || 'Fafachat'
})

function loadMessages() {
  if (!chatStore.activeConversationId) {
    messages.value = []
    return
  }
  messages.value = getItem(`conv_${chatStore.activeConversationId}`, [])
}

watch(
  () => chatStore.activeConversationId,
  () => {
    loadMessages()
    scrollToBottom(false)
  },
  { immediate: true },
)

let pollTimer = null

watch(
  () => chatStore.isGenerating,
  (generating) => {
    if (generating) {
      pollTimer = setInterval(() => {
        loadMessages()
        scrollToBottom()
      }, 100)
    } else {
      clearInterval(pollTimer)
      loadMessages()
      scrollToBottom()
    }
  },
)

watch(
  () => chatStore.activeMessages,
  () => {
    loadMessages()
  },
)

function handleSend(text) {
  chatStore.sendMessage(text)
  setTimeout(() => {
    loadMessages()
    scrollToBottom(false)
  }, 50)
}

function quickSend(text) {
  handleSend(text)
}
</script>

<style scoped>
.chat-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: var(--color-bg-chat);
  contain: layout style;
}

.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--header-height);
  padding: 0 20px;
  background: transparent;
  flex-shrink: 0;
  gap: 12px;
}

.chat-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text);
  flex: 1;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 6px;
}

.model-select {
  padding: 6px 28px 6px 12px;
  font-size: 12px;
  font-weight: 500;
  color: var(--color-text);
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='%238a8680' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 9px center;
  outline: none;
  transition: all var(--transition-fast);
  box-shadow: var(--shadow-sm);
}

.model-select:hover {
  border-color: var(--color-accent);
}

.btn-icon {
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  color: var(--color-text-secondary);
  transition: all var(--transition-fast);
}

.btn-icon:hover {
  background: var(--color-bg-hover);
  color: var(--color-text);
}

.mobile-menu {
  display: none;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  scroll-behavior: smooth;
  will-change: scroll-position;
  padding: 12px 0;
}

.welcome-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 40px 20px;
  text-align: center;
}

.welcome-star {
  font-size: 40px;
  color: var(--color-accent);
  margin-bottom: 16px;
  animation: spin 6s linear infinite;
  display: inline-block;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.welcome-title {
  font-size: 28px;
  font-weight: 700;
  color: var(--color-text);
  margin-bottom: 6px;
  letter-spacing: -0.5px;
}

.welcome-desc {
  font-size: 15px;
  color: var(--color-text-secondary);
  margin-bottom: 36px;
}

.welcome-cards {
  display: flex;
  gap: 12px;
  max-width: 520px;
  width: 100%;
}

.welcome-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 20px 14px;
  background: var(--color-bg-card);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-lg);
  transition: all var(--transition-fast);
  cursor: pointer;
  box-shadow: var(--shadow-card);
}

.welcome-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-lg);
  border-color: var(--color-accent);
}

.card-icon-wrap {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--color-bg-hover);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text);
  transition: all var(--transition-fast);
}

.welcome-card:hover .card-icon-wrap {
  background: var(--color-accent);
  color: white;
}

.card-text {
  font-size: 13px;
  color: var(--color-text);
  font-weight: 500;
}

.welcome-tip {
  margin-top: 32px;
  font-size: 12px;
  color: var(--color-text-secondary);
  padding: 10px 16px;
  background: var(--color-accent-light);
  border-radius: var(--radius-sm);
}

@media (max-width: 768px) {
  .mobile-menu {
    display: flex;
  }

  .welcome-cards {
    flex-direction: column;
    max-width: 300px;
  }
}
</style>
