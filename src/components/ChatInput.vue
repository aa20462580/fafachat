<template>
  <div class="input-area">
    <div class="input-wrapper">
      <div class="input-tools">
        <button class="tool-btn" @click="triggerImageUpload" title="上传图片">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
          </svg>
        </button>
        <button class="tool-btn" @click="triggerFileUpload" title="上传文件">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="12" y1="18" x2="12" y2="12" /><line x1="9" y1="15" x2="15" y2="15" />
          </svg>
        </button>
      </div>

      <div class="input-main">
        <div v-if="attachments.length" class="attachment-bar">
          <div v-for="(file, i) in attachments" :key="i" class="attachment-tag">
            <span class="att-name">{{ file.name }}</span>
            <button class="att-remove" @click="removeAttachment(i)">&times;</button>
          </div>
        </div>
        <textarea
          ref="textareaRef"
          v-model="inputText"
          class="input-box"
          :placeholder="isGenerating ? '正在生成中...' : '输入消息，Enter 发送'"
          :disabled="isGenerating"
          rows="1"
          @keydown="handleKeydown"
          @input="adjustHeight"
        ></textarea>
      </div>

      <div class="input-actions">
        <button
          class="tool-btn mic-btn"
          :class="{ recording: isRecording }"
          @click="toggleVoice"
          :title="isRecording ? '停止录音' : '语音输入'"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
            <path d="M19 10v2a7 7 0 01-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="23" /><line x1="8" y1="23" x2="16" y2="23" />
          </svg>
        </button>
        <button
          v-if="isGenerating"
          class="btn-send btn-stop"
          @click="$emit('stop')"
          title="停止生成"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="6" width="12" height="12" rx="2" />
          </svg>
        </button>
        <button
          v-else
          class="btn-send"
          :disabled="!canSend"
          @click="handleSend"
          title="发送"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 2L11 13" /><path d="M22 2L15 22L11 13L2 9L22 2Z" />
          </svg>
        </button>
      </div>
    </div>

    <input ref="imageInputRef" type="file" accept="image/*" hidden @change="onImageSelected" />
    <input ref="fileInputRef" type="file" accept=".txt,.pdf,.doc,.docx,.csv,.json,.md" hidden @change="onFileSelected" />

    <p class="input-hint">Fafachat 可能会产生不准确的信息，请注意甄别</p>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onUnmounted } from 'vue'

defineProps({
  isGenerating: Boolean,
})

const emit = defineEmits(['send', 'stop'])

const inputText = ref('')
const textareaRef = ref(null)
const imageInputRef = ref(null)
const fileInputRef = ref(null)
const attachments = ref([])
const isRecording = ref(false)

let recognition = null

const canSend = computed(() => inputText.value.trim() || attachments.value.length)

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
  if (!text && !attachments.value.length) return

  let content = text
  if (attachments.value.length) {
    const fileNames = attachments.value.map((f) => `[附件: ${f.name}]`).join(' ')
    content = content ? `${content}\n${fileNames}` : fileNames
  }

  emit('send', content)
  inputText.value = ''
  attachments.value = []
  nextTick(adjustHeight)
}

function triggerImageUpload() {
  imageInputRef.value?.click()
}

function triggerFileUpload() {
  fileInputRef.value?.click()
}

function onImageSelected(e) {
  const file = e.target.files?.[0]
  if (file) {
    attachments.value.push({ name: file.name, type: 'image', file })
  }
  e.target.value = ''
}

function onFileSelected(e) {
  const file = e.target.files?.[0]
  if (file) {
    attachments.value.push({ name: file.name, type: 'file', file })
  }
  e.target.value = ''
}

function removeAttachment(index) {
  attachments.value.splice(index, 1)
}

function toggleVoice() {
  if (isRecording.value) {
    stopRecording()
  } else {
    startRecording()
  }
}

function startRecording() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!SpeechRecognition) {
    alert('当前浏览器不支持语音识别，请使用 Chrome 浏览器')
    return
  }

  recognition = new SpeechRecognition()
  recognition.lang = 'zh-CN'
  recognition.continuous = true
  recognition.interimResults = true

  recognition.onresult = (event) => {
    let transcript = ''
    for (let i = 0; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript
    }
    inputText.value = transcript
    adjustHeight()
  }

  recognition.onerror = () => {
    isRecording.value = false
  }

  recognition.onend = () => {
    isRecording.value = false
  }

  recognition.start()
  isRecording.value = true
}

function stopRecording() {
  if (recognition) {
    recognition.stop()
    recognition = null
  }
  isRecording.value = false
}

onUnmounted(() => {
  if (recognition) recognition.stop()
})
</script>

<style scoped>
.input-area {
  padding: 12px 24px 16px;
  background: var(--color-bg-chat);
}

.input-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  max-width: 780px;
  margin: 0 auto;
  background: var(--color-bg-card);
  border: 1.5px solid var(--color-border-light);
  border-radius: var(--radius-lg);
  padding: 8px 10px;
  transition: all var(--transition-fast);
  box-shadow: var(--shadow-card);
}

.input-wrapper:focus-within {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px var(--color-accent-light), var(--shadow-card);
}

.input-tools {
  display: flex;
  gap: 1px;
  flex-shrink: 0;
  padding-bottom: 2px;
}

.tool-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  color: var(--color-text-secondary);
  transition: all var(--transition-fast);
}

.tool-btn:hover {
  background: var(--color-bg-hover);
  color: var(--color-text);
}

.mic-btn.recording {
  color: var(--color-danger);
  animation: pulse 1.2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
}

.input-main {
  flex: 1;
  min-width: 0;
}

.attachment-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 4px 0 6px;
}

.attachment-tag {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 3px 10px;
  background: var(--color-accent-light);
  border-radius: var(--radius-full);
  font-size: 12px;
  color: var(--color-accent);
  font-weight: 500;
}

.att-name {
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.att-remove {
  font-size: 14px;
  line-height: 1;
  color: var(--color-accent);
  padding: 0 2px;
}

.att-remove:hover {
  color: var(--color-danger);
}

.input-box {
  width: 100%;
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
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
  padding-bottom: 2px;
}

.btn-send {
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  color: var(--color-text-inverse);
  background: var(--color-primary);
  transition: all var(--transition-fast);
}

.btn-send:hover:not(:disabled) {
  background: var(--color-primary-hover);
  transform: scale(1.05);
}

.btn-send:disabled {
  opacity: 0.25;
  cursor: not-allowed;
}

.btn-stop {
  background: var(--color-danger);
}

.btn-stop:hover {
  background: #c94444;
}

.input-hint {
  text-align: center;
  font-size: 11px;
  color: var(--color-text-secondary);
  margin-top: 8px;
  opacity: 0.5;
}
</style>
