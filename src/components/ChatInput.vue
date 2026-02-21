<template>
  <div class="input-area">
    <div class="input-wrapper">
      <textarea
        ref="textareaRef"
        v-model="inputText"
        class="input-box"
        :placeholder="isGenerating ? '正在生成中...' : '输入消息，Enter 发送，Shift+Enter 换行'"
        :disabled="isGenerating"
        rows="1"
        @keydown="handleKeydown"
        @input="adjustHeight"
      ></textarea>
      <div class="input-actions">
        <button
          v-if="isGenerating"
          class="btn-send btn-stop"
          @click="$emit('stop')"
          title="停止生成"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="6" width="12" height="12" rx="2" />
          </svg>
        </button>
        <button
          v-else
          class="btn-send"
          :disabled="!inputText.trim()"
          @click="handleSend"
          title="发送"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>
    </div>
    <p class="input-hint">FlowMind AI 可能会产生不准确的信息，请注意甄别</p>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'

defineProps({
  isGenerating: Boolean,
})

const emit = defineEmits(['send', 'stop'])

const inputText = ref('')
const textareaRef = ref(null)

function adjustHeight() {
  nextTick(() => {
    const el = textareaRef.value
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 160) + 'px'
  })
}

function handleKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    handleSend()
  }
}

function handleSend() {
  const text = inputText.value.trim()
  if (!text) return
  emit('send', text)
  inputText.value = ''
  nextTick(adjustHeight)
}
</script>

<style scoped>
.input-area {
  padding: 12px 24px 16px;
  background: var(--color-bg-chat);
  border-top: 1px solid var(--color-border-light);
}

.input-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  max-width: 780px;
  margin: 0 auto;
  background: var(--color-bg-input);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 8px 12px;
  box-shadow: var(--shadow-sm);
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
}

.input-wrapper:focus-within {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-light);
}

.input-box {
  flex: 1;
  resize: none;
  background: transparent;
  color: var(--color-text);
  font-size: 14px;
  line-height: 1.6;
  padding: 4px 0;
  max-height: 160px;
  overflow-y: auto;
}

.input-box::placeholder {
  color: var(--color-text-secondary);
}

.input-box:disabled {
  opacity: 0.6;
}

.input-actions {
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

.btn-send {
  padding: 8px;
  border-radius: var(--radius-sm);
  color: var(--color-text-inverse);
  background: var(--color-primary);
  transition: all var(--transition-fast);
}

.btn-send:hover:not(:disabled) {
  background: var(--color-primary-hover);
}

.btn-send:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.btn-stop {
  background: var(--color-danger);
}

.btn-stop:hover {
  background: #dc2626;
}

.input-hint {
  text-align: center;
  font-size: 11px;
  color: var(--color-text-secondary);
  margin-top: 8px;
  opacity: 0.7;
}
</style>
