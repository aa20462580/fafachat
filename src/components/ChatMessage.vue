<template>
  <div class="message" :class="[message.role]">
    <div class="message-avatar">
      <div v-if="message.role === 'user'" class="avatar user-avatar">U</div>
      <div v-else class="avatar ai-avatar">✦</div>
    </div>
    <div class="message-body">
      <div class="message-meta">
        <span class="message-role">{{ message.role === 'user' ? '你' : 'FlowMind' }}</span>
        <span class="message-time">{{ formatTime(message.timestamp) }}</span>
      </div>
      <div
        v-if="message.role === 'assistant'"
        class="message-content markdown-body"
        v-html="renderedContent"
      ></div>
      <div v-else class="message-content user-content">
        {{ message.content }}
      </div>
      <div class="message-actions" v-if="message.role === 'assistant' && message.content">
        <button class="action-btn" @click="copyContent" :title="copied ? '已复制' : '复制'">
          <svg v-if="!copied" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
          </svg>
          <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { renderMarkdown } from '@/utils/markdown'

const props = defineProps({
  message: { type: Object, required: true },
})

const copied = ref(false)

const renderedContent = computed(() => renderMarkdown(props.message.content))

function formatTime(ts) {
  if (!ts) return ''
  const d = new Date(ts)
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
}

async function copyContent() {
  try {
    await navigator.clipboard.writeText(props.message.content)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  } catch {
    // fallback
  }
}
</script>

<style scoped>
.message {
  display: flex;
  gap: 12px;
  padding: 20px 24px;
  contain: content;
  animation: msgIn 0.3s ease;
}

@keyframes msgIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.message.user {
  background: var(--color-bg-chat);
}

.message.assistant {
  background: var(--color-bg-message-ai);
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
}

.user-avatar {
  background: var(--color-primary);
  color: white;
}

.ai-avatar {
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  color: white;
}

.message-body {
  flex: 1;
  min-width: 0;
}

.message-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.message-role {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text);
}

.message-time {
  font-size: 11px;
  color: var(--color-text-secondary);
}

.message-content {
  font-size: 14px;
  line-height: 1.7;
  color: var(--color-text);
  word-break: break-word;
}

.user-content {
  white-space: pre-wrap;
}

.message-actions {
  display: flex;
  gap: 4px;
  margin-top: 8px;
  opacity: 0;
  transition: opacity var(--transition-fast);
}

.message:hover .message-actions {
  opacity: 1;
}

.action-btn {
  padding: 4px 8px;
  border-radius: 4px;
  color: var(--color-text-secondary);
  transition: all var(--transition-fast);
}

.action-btn:hover {
  background: var(--color-bg-hover);
  color: var(--color-text);
}
</style>

<style>
.markdown-body h1, .markdown-body h2, .markdown-body h3 {
  margin: 16px 0 8px;
  font-weight: 600;
}

.markdown-body h1 { font-size: 1.4em; }
.markdown-body h2 { font-size: 1.2em; }
.markdown-body h3 { font-size: 1.05em; }

.markdown-body p {
  margin: 8px 0;
}

.markdown-body ul, .markdown-body ol {
  margin: 8px 0;
  padding-left: 24px;
}

.markdown-body li {
  margin: 4px 0;
}

.markdown-body blockquote {
  border-left: 3px solid var(--color-primary);
  padding-left: 12px;
  margin: 8px 0;
  color: var(--color-text-secondary);
}

.markdown-body table {
  border-collapse: collapse;
  margin: 12px 0;
  width: 100%;
  font-size: 13px;
}

.markdown-body th, .markdown-body td {
  border: 1px solid var(--color-border);
  padding: 8px 12px;
  text-align: left;
}

.markdown-body th {
  background: var(--color-bg-hover);
  font-weight: 600;
}

.markdown-body code:not(.hljs) {
  background: var(--color-bg-hover);
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 0.9em;
  font-family: var(--font-mono);
  color: var(--color-primary);
}

.markdown-body strong {
  font-weight: 600;
}

.code-block {
  margin: 12px 0;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--color-bg-code);
}

.code-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 14px;
  background: rgba(255, 255, 255, 0.06);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.code-lang {
  font-size: 12px;
  color: #94a3b8;
  font-family: var(--font-mono);
  text-transform: uppercase;
}

.copy-btn {
  font-size: 12px;
  color: #94a3b8;
  cursor: pointer;
  padding: 2px 8px;
  border: none;
  background: none;
  border-radius: 4px;
  transition: all 0.15s;
}

.copy-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #e2e8f0;
}

.code-block pre {
  padding: 14px;
  overflow-x: auto;
  margin: 0;
}

.code-block code {
  font-family: var(--font-mono);
  font-size: 13px;
  line-height: 1.6;
  color: var(--color-text-code);
}
</style>
