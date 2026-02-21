<template>
  <main class="chat-main">
    <header class="chat-header">
      <button class="btn-icon mobile-menu" @click="settings.toggleSidebar">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 12h18M3 6h18M3 18h18" />
        </svg>
      </button>
      <h2 class="chat-title">{{ currentTitle }}</h2>
      <button v-if="chatStore.activeConversationId" class="btn-icon" @click="chatStore.clearMessages" title="清空消息">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
        </svg>
      </button>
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
        <div class="welcome-icon">✦</div>
        <h1 class="welcome-title">FlowMind AI</h1>
        <p class="welcome-desc">智能对话助手，开始你的第一次对话吧</p>
        <div class="welcome-cards">
          <button class="welcome-card" @click="quickSend('介绍一下你自己')">
            <span class="card-icon">💬</span>
            <span class="card-text">介绍一下你自己</span>
          </button>
          <button class="welcome-card" @click="quickSend('帮我写一段JavaScript代码')">
            <span class="card-icon">💻</span>
            <span class="card-text">帮我写一段代码</span>
          </button>
          <button class="welcome-card" @click="quickSend('给我讲解一下Vue3的Composition API')">
            <span class="card-icon">📚</span>
            <span class="card-text">讲解Vue3 API</span>
          </button>
        </div>
        <p class="welcome-tip" v-if="!settings.apiKey">
          提示：未配置 API Key，当前为演示模式。点击左下角「设置」配置 Key 以使用完整功能。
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
  return chatStore.activeConversation?.title || 'FlowMind AI'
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
  background: var(--color-bg-sidebar);
  border-bottom: 1px solid var(--color-border);
  flex-shrink: 0;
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

.btn-icon {
  padding: 6px;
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

.welcome-icon {
  font-size: 48px;
  margin-bottom: 16px;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

.welcome-title {
  font-size: 28px;
  font-weight: 700;
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 8px;
}

.welcome-desc {
  font-size: 14px;
  color: var(--color-text-secondary);
  margin-bottom: 32px;
}

.welcome-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  max-width: 540px;
  width: 100%;
}

.welcome-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 18px 14px;
  background: var(--color-bg-sidebar);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
  cursor: pointer;
}

.welcome-card:hover {
  border-color: var(--color-primary);
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.card-icon {
  font-size: 24px;
}

.card-text {
  font-size: 13px;
  color: var(--color-text);
  font-weight: 500;
}

.welcome-tip {
  margin-top: 24px;
  font-size: 12px;
  color: var(--color-warning);
  padding: 8px 16px;
  background: rgba(245, 158, 11, 0.1);
  border-radius: var(--radius-sm);
}

@media (max-width: 768px) {
  .mobile-menu {
    display: flex;
  }

  .welcome-cards {
    grid-template-columns: 1fr;
  }
}
</style>
