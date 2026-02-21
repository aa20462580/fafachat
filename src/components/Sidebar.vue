<template>
  <aside class="sidebar" :class="{ collapsed: settings.sidebarCollapsed }">
    <div class="sidebar-header">
      <div class="logo" v-show="!settings.sidebarCollapsed">
        <span class="logo-icon">✦</span>
        <span class="logo-text">FlowMind</span>
      </div>
      <button class="btn-icon" @click="settings.toggleSidebar" title="收起侧边栏">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 12h18M3 6h18M3 18h18" />
        </svg>
      </button>
    </div>

    <button class="btn-new" @click="handleNewChat" v-show="!settings.sidebarCollapsed">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 5v14M5 12h14" />
      </svg>
      <span>新建对话</span>
    </button>

    <div class="conversation-list" v-show="!settings.sidebarCollapsed">
      <div
        v-for="conv in chatStore.conversations"
        :key="conv.id"
        class="conversation-item"
        :class="{ active: conv.id === chatStore.activeConversationId }"
        @click="chatStore.switchConversation(conv.id)"
      >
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
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
          </button>
          <button class="btn-tiny btn-danger" @click="handleDelete(conv.id)" title="删除">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
            </svg>
          </button>
        </div>
      </div>

      <div v-if="chatStore.conversations.length === 0" class="empty-hint">
        暂无对话，点击上方创建
      </div>
    </div>

    <div class="sidebar-footer" v-show="!settings.sidebarCollapsed">
      <button class="btn-footer" @click="settings.toggleTheme">
        <svg v-if="settings.theme === 'light'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
        </svg>
        <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="5" /><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
        </svg>
        <span>{{ settings.theme === 'light' ? '深色模式' : '浅色模式' }}</span>
      </button>
      <button class="btn-footer" @click="settings.showSettings = true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
        </svg>
        <span>设置</span>
      </button>
    </div>
  </aside>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import { useChatStore } from '@/stores/chat'
import { useSettingsStore } from '@/stores/settings'

const chatStore = useChatStore()
const settings = useSettingsStore()

const editingId = ref(null)
const editTitle = ref('')
const editInput = ref(null)

function handleNewChat() {
  chatStore.createConversation()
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
  border-right: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  transition: width var(--transition-normal), min-width var(--transition-normal);
  contain: layout style;
  overflow: hidden;
}

.sidebar.collapsed {
  width: 56px;
  min-width: 56px;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  height: var(--header-height);
  border-bottom: 1px solid var(--color-border-light);
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo-icon {
  font-size: 20px;
  color: var(--color-primary);
}

.logo-text {
  font-size: 17px;
  font-weight: 700;
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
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

.btn-new {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin: 12px 14px;
  padding: 10px 16px;
  background: var(--color-primary);
  color: var(--color-text-inverse);
  border-radius: var(--radius-md);
  font-weight: 500;
  transition: background var(--transition-fast);
}

.btn-new:hover {
  background: var(--color-primary-hover);
}

.conversation-list {
  flex: 1;
  overflow-y: auto;
  padding: 4px 8px;
}

.conversation-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  margin-bottom: 2px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background var(--transition-fast);
  contain: content;
}

.conversation-item:hover {
  background: var(--color-bg-hover);
}

.conversation-item.active {
  background: var(--color-bg-active);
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
  padding: 2px 6px;
  font-size: 13px;
  background: var(--color-bg);
  border: 1px solid var(--color-primary);
  border-radius: 4px;
  color: var(--color-text);
}

.conv-actions {
  display: none;
  gap: 2px;
  margin-left: 4px;
}

.conversation-item:hover .conv-actions {
  display: flex;
}

.btn-tiny {
  padding: 4px;
  border-radius: 4px;
  color: var(--color-text-secondary);
  transition: all var(--transition-fast);
}

.btn-tiny:hover {
  background: var(--color-bg);
  color: var(--color-text);
}

.btn-tiny.btn-danger:hover {
  color: var(--color-danger);
}

.empty-hint {
  padding: 20px;
  text-align: center;
  color: var(--color-text-secondary);
  font-size: 13px;
}

.sidebar-footer {
  border-top: 1px solid var(--color-border-light);
  padding: 8px;
}

.btn-footer {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 9px 12px;
  border-radius: var(--radius-sm);
  color: var(--color-text-secondary);
  font-size: 13px;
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
