<template>
  <aside class="sidebar" :class="{ collapsed: settings.sidebarCollapsed }">
    <div class="sidebar-header">
      <div class="logo" v-show="!settings.sidebarCollapsed">
        <span class="logo-star">✦</span>
        <span class="logo-text">Fafachat</span>
      </div>
      <button class="btn-icon" @click="settings.toggleSidebar" title="收起侧边栏">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <path d="M3 12h18M3 6h18M3 18h18" />
        </svg>
      </button>
    </div>

    <button class="btn-new" @click="handleNewChat" v-show="!settings.sidebarCollapsed">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
        <path d="M12 5v14M5 12h14" />
      </svg>
      <span>新建对话</span>
    </button>

    <div class="search-box" v-show="!settings.sidebarCollapsed">
      <svg class="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
      <input
        v-model="searchQuery"
        class="search-input"
        type="text"
        placeholder="搜索对话..."
      />
      <button v-if="searchQuery" class="search-clear" @click="searchQuery = ''">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </div>

    <div class="conversation-list" v-show="!settings.sidebarCollapsed">
      <div
        v-for="conv in filteredConversations"
        :key="conv.id"
        class="conversation-item"
        :class="{ active: conv.id === chatStore.activeConversationId }"
        @click="handleSelectConversation(conv.id)"
      >
        <div class="conv-dot" :class="{ 'dot-active': conv.id === chatStore.activeConversationId }"></div>
        <div class="conv-info">
          <span class="conv-title" v-if="editingId !== conv.id">{{ conv.title }}</span>
          <input
            v-else
            v-model="editTitle"
            class="conv-edit-input"
            @keyup.enter="confirmRename(conv.id)"
            @blur="confirmRename(conv.id)"
            @click.stop
            ref="editInput"
          />
        </div>
        <div class="conv-actions" @click.stop>
          <button class="btn-tiny" @click="startRename(conv)" title="重命名">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
          </button>
          <button class="btn-tiny btn-danger" @click="handleDelete(conv.id)" title="删除">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
            </svg>
          </button>
        </div>
      </div>

      <div v-if="filteredConversations.length === 0 && searchQuery" class="empty-hint">
        未找到匹配的对话
      </div>
      <div v-else-if="chatStore.conversations.length === 0" class="empty-hint">
        暂无对话，点击上方创建
      </div>
    </div>

    <div class="sidebar-footer" v-show="!settings.sidebarCollapsed">
      <button class="btn-footer" @click="settings.toggleTheme">
        <svg v-if="settings.theme === 'light'" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
        </svg>
        <svg v-else width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <circle cx="12" cy="12" r="5" /><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
        </svg>
        <span>{{ settings.theme === 'light' ? '深色' : '浅色' }}</span>
      </button>
      <button class="btn-footer" @click="settings.showSettings = true">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
        </svg>
        <span>设置</span>
      </button>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'
import { useChatStore } from '@/stores/chat'
import { useSettingsStore } from '@/stores/settings'
import { getItem } from '@/utils/storage'

const chatStore = useChatStore()
const settings = useSettingsStore()

const editingId = ref(null)
const editTitle = ref('')
const editInput = ref(null)
const searchQuery = ref('')

const filteredConversations = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return chatStore.conversations

  return chatStore.conversations.filter((conv) => {
    if (conv.title.toLowerCase().includes(q)) return true
    const msgs = getItem(`conv_${conv.id}`, [])
    return msgs.some((m) => m.content?.toLowerCase().includes(q))
  })
})

function handleSelectConversation(id) {
  chatStore.switchConversation(id)
  searchQuery.value = ''
}

function handleNewChat() {
  chatStore.createConversation()
  searchQuery.value = ''
}

function startRename(conv) {
  editingId.value = conv.id
  editTitle.value = conv.title
  nextTick(() => {
    editInput.value?.[0]?.focus()
  })
}

function confirmRename(id) {
  if (editTitle.value.trim()) {
    chatStore.renameConversation(id, editTitle.value.trim())
  }
  editingId.value = null
}

function handleDelete(id) {
  chatStore.deleteConversation(id)
}
</script>

<style scoped>
.sidebar {
  width: var(--sidebar-width);
  min-width: var(--sidebar-width);
  background: var(--color-bg-sidebar);
  display: flex;
  flex-direction: column;
  transition: width var(--transition-normal), min-width var(--transition-normal);
  contain: layout style;
  overflow: hidden;
}

.sidebar.collapsed {
  width: 54px;
  min-width: 54px;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 12px;
  height: var(--header-height);
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo-star {
  font-size: 20px;
  color: var(--color-accent);
  animation: spin 6s linear infinite;
  display: inline-block;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.logo-text {
  font-size: 17px;
  font-weight: 700;
  color: var(--color-text);
  letter-spacing: -0.5px;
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

.btn-new {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin: 0 14px 10px;
  padding: 10px 14px;
  background: var(--color-primary);
  color: var(--color-text-inverse);
  border-radius: var(--radius-md);
  font-size: 13px;
  font-weight: 500;
  transition: all var(--transition-fast);
  box-shadow: var(--shadow-sm);
}

.btn-new:hover {
  background: var(--color-primary-hover);
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.search-box {
  display: flex;
  align-items: center;
  gap: 7px;
  margin: 0 14px 10px;
  padding: 8px 10px;
  background: var(--color-bg-hover);
  border-radius: var(--radius-sm);
  border: 1.5px solid transparent;
  transition: all var(--transition-fast);
}

.search-box:focus-within {
  border-color: var(--color-accent);
  background: var(--color-bg-card);
  box-shadow: 0 0 0 3px var(--color-accent-light);
}

.search-icon {
  color: var(--color-text-secondary);
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  background: transparent;
  color: var(--color-text);
  font-size: 12.5px;
  min-width: 0;
}

.search-input::placeholder {
  color: var(--color-text-secondary);
}

.search-clear {
  padding: 2px;
  color: var(--color-text-secondary);
  border-radius: 4px;
  transition: all var(--transition-fast);
}

.search-clear:hover {
  color: var(--color-text);
}

.conversation-list {
  flex: 1;
  overflow-y: auto;
  padding: 0 10px;
}

.conversation-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 10px;
  margin-bottom: 2px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all var(--transition-fast);
  contain: content;
}

.conversation-item:hover {
  background: var(--color-bg-hover);
}

.conversation-item.active {
  background: var(--color-bg-active);
}

.conv-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-border);
  flex-shrink: 0;
  transition: all var(--transition-fast);
}

.conv-dot.dot-active {
  background: var(--color-accent);
  box-shadow: 0 0 6px var(--color-accent);
}

.conv-info {
  flex: 1;
  min-width: 0;
}

.conv-title {
  display: block;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--color-text);
}

.conv-edit-input {
  width: 100%;
  padding: 3px 8px;
  font-size: 13px;
  background: var(--color-bg-card);
  border: 1.5px solid var(--color-accent);
  border-radius: 6px;
  color: var(--color-text);
}

.conv-actions {
  display: none;
  gap: 2px;
  margin-left: 2px;
}

.conversation-item:hover .conv-actions {
  display: flex;
}

.btn-tiny {
  padding: 4px;
  border-radius: 6px;
  color: var(--color-text-secondary);
  transition: all var(--transition-fast);
}

.btn-tiny:hover {
  background: var(--color-bg-card);
  color: var(--color-text);
}

.btn-tiny.btn-danger:hover {
  color: var(--color-danger);
}

.empty-hint {
  padding: 28px 16px;
  text-align: center;
  color: var(--color-text-secondary);
  font-size: 12.5px;
}

.sidebar-footer {
  border-top: 1px solid var(--color-border-light);
  padding: 8px 10px;
}

.btn-footer {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  color: var(--color-text-secondary);
  font-size: 12.5px;
  transition: all var(--transition-fast);
}

.btn-footer:hover {
  background: var(--color-bg-hover);
  color: var(--color-text);
}

@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    bottom: 0;
    z-index: 100;
    box-shadow: var(--shadow-lg);
  }

  .sidebar.collapsed {
    transform: translateX(-100%);
    width: var(--sidebar-width);
    min-width: var(--sidebar-width);
  }
}
</style>
