<template>
  <div class="message-row" :class="[message.role]">
    <div v-if="message.role === 'assistant'" class="avatar ai-avatar">
      <span class="avatar-star">✦</span>
    </div>
    <div class="bubble" :class="[message.role]">
      <div
        v-if="message.role === 'assistant'"
        class="bubble-content markdown-body"
        v-html="renderedContent"
      ></div>
      <div v-else class="bubble-content user-text">{{ message.content }}</div>
      <div class="bubble-meta">
        <span class="msg-time">{{ formatTime(message.timestamp) }}</span>
        <button
          v-if="message.role === 'assistant' && message.content"
          class="copy-action"
          @click="copyContent"
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
          </svg>
          {{ copied ? '已复制' : '复制' }}
        </button>
      </div>
    </div>
    <div v-if="message.role === 'user'" class="avatar user-avatar">U</div>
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
.message-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 8px 28px;
  max-width: 100%;
  animation: msgIn 0.35s ease;
}

@keyframes msgIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.message-row.user {
  justify-content: flex-end;
}

.message-row.assistant {
  justify-content: flex-start;
}

.avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 2px;
  font-weight: 600;
  font-size: 13px;
}

.user-avatar {
  background: var(--color-primary);
  color: var(--color-text-inverse);
}

.ai-avatar {
  background: var(--color-accent);
  color: white;
}

.avatar-star {
  font-size: 15px;
  animation: spin 6s linear infinite;
  display: inline-block;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.bubble {
  max-width: 70%;
  min-width: 48px;
  position: relative;
  line-height: 1.65;
}

.bubble.user {
  background: var(--color-bg-message-user);
  color: var(--color-text-inverse);
  padding: 12px 18px;
  border-radius: var(--radius-lg) var(--radius-lg) 6px var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

.bubble.assistant {
  background: var(--color-bg-card);
  color: var(--color-text);
  padding: 12px 18px;
  border-radius: var(--radius-lg) var(--radius-lg) var(--radius-lg) 6px;
  box-shadow: var(--shadow-card);
}

.bubble-content {
  font-size: 14px;
  word-break: break-word;
}

.user-text {
  white-space: pre-wrap;
}

.bubble-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 6px;
}

.msg-time {
  font-size: 11px;
  opacity: 0.4;
}

.bubble.user .msg-time {
  color: rgba(255, 255, 255, 0.55);
}

.copy-action {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 11px;
  color: var(--color-text-secondary);
  padding: 2px 6px;
  border-radius: 6px;
  opacity: 0;
  transition: all var(--transition-fast);
}

.message-row:hover .copy-action {
  opacity: 1;
}

.copy-action:hover {
  background: var(--color-bg-hover);
  color: var(--color-text);
}

@media (max-width: 768px) {
  .bubble {
    max-width: 85%;
  }

  .message-row {
    padding: 6px 16px;
  }
}
</style>

<style>
.markdown-body h1, .markdown-body h2, .markdown-body h3 {
  margin: 12px 0 6px;
  font-weight: 600;
}
.markdown-body h1 { font-size: 1.3em; }
.markdown-body h2 { font-size: 1.15em; }
.markdown-body h3 { font-size: 1.05em; }

.markdown-body p { margin: 6px 0; }

.markdown-body ul, .markdown-body ol {
  margin: 6px 0;
  padding-left: 22px;
}

.markdown-body li { margin: 3px 0; }

.markdown-body blockquote {
  border-left: 3px solid var(--color-accent);
  padding-left: 12px;
  margin: 8px 0;
  color: var(--color-text-secondary);
}

.markdown-body table {
  border-collapse: collapse;
  margin: 10px 0;
  width: 100%;
  font-size: 13px;
}

.markdown-body th, .markdown-body td {
  border: 1px solid var(--color-border);
  padding: 6px 10px;
  text-align: left;
}

.markdown-body th {
  background: var(--color-bg-hover);
  font-weight: 600;
}

.markdown-body code:not(.hljs) {
  background: var(--color-bg-hover);
  padding: 2px 6px;
  border-radius: 5px;
  font-size: 0.88em;
  font-family: var(--font-mono);
  color: var(--color-accent);
}

.markdown-body strong { font-weight: 600; }

.code-block {
  margin: 10px 0;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--color-bg-code);
}

.code-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 14px;
  background: rgba(255, 255, 255, 0.04);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.code-lang {
  font-size: 11px;
  color: #8b949e;
  font-family: var(--font-mono);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.copy-btn {
  font-size: 11px;
  color: #8b949e;
  cursor: pointer;
  padding: 2px 8px;
  border: none;
  background: none;
  border-radius: 4px;
  transition: all 0.15s;
}

.copy-btn:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #c9d1d9;
}

.code-block pre {
  padding: 14px;
  overflow-x: auto;
  margin: 0;
}

.code-block code {
  font-family: var(--font-mono);
  font-size: 13px;
  line-height: 1.55;
  color: var(--color-text-code);
}
</style>
