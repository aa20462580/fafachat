<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="settings.showSettings" class="modal-overlay" @click.self="close">
        <div class="modal" @click.stop>
          <div class="modal-header">
            <h3>设置</h3>
            <button class="btn-close" @click="close">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">API Key</label>
              <div class="input-with-toggle">
                <input
                  :type="showKey ? 'text' : 'password'"
                  :value="settings.apiKey"
                  @input="settings.setApiKey($event.target.value)"
                  class="form-input"
                  placeholder="sk-..."
                />
                <button class="btn-toggle" @click="showKey = !showKey">
                  {{ showKey ? '隐藏' : '显示' }}
                </button>
              </div>
              <p class="form-hint">留空则使用演示模式（模拟回复）</p>
            </div>

            <div class="form-group">
              <label class="form-label">模型</label>
              <select
                :value="settings.model"
                @change="settings.setModel($event.target.value)"
                class="form-select"
              >
                <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                <option value="gpt-4">GPT-4</option>
                <option value="gpt-4-turbo">GPT-4 Turbo</option>
                <option value="gpt-4o">GPT-4o</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">外观</label>
              <div class="theme-switch">
                <button
                  class="theme-btn"
                  :class="{ active: settings.theme === 'light' }"
                  @click="settings.theme !== 'light' && settings.toggleTheme()"
                >
                  ☀️ 浅色
                </button>
                <button
                  class="theme-btn"
                  :class="{ active: settings.theme === 'dark' }"
                  @click="settings.theme !== 'dark' && settings.toggleTheme()"
                >
                  🌙 深色
                </button>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <span class="version">FlowMind AI v1.0.0</span>
            <button class="btn-primary" @click="close">完成</button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref } from 'vue'
import { useSettingsStore } from '@/stores/settings'

const settings = useSettingsStore()
const showKey = ref(false)

function close() {
  settings.showSettings = false
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: var(--color-bg-sidebar);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  width: 90%;
  max-width: 460px;
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 24px;
  border-bottom: 1px solid var(--color-border);
}

.modal-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text);
}

.btn-close {
  padding: 4px;
  border-radius: var(--radius-sm);
  color: var(--color-text-secondary);
  transition: all var(--transition-fast);
}

.btn-close:hover {
  background: var(--color-bg-hover);
  color: var(--color-text);
}

.modal-body {
  padding: 20px 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group:last-child {
  margin-bottom: 0;
}

.form-label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: 6px;
}

.form-input,
.form-select {
  width: 100%;
  padding: 10px 12px;
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text);
  font-size: 14px;
  transition: border-color var(--transition-fast);
}

.form-input:focus,
.form-select:focus {
  border-color: var(--color-primary);
  outline: none;
}

.input-with-toggle {
  position: relative;
  display: flex;
  gap: 8px;
}

.input-with-toggle .form-input {
  flex: 1;
}

.btn-toggle {
  padding: 8px 14px;
  background: var(--color-bg-hover);
  border-radius: var(--radius-sm);
  font-size: 12px;
  color: var(--color-text-secondary);
  white-space: nowrap;
  transition: all var(--transition-fast);
}

.btn-toggle:hover {
  background: var(--color-border);
  color: var(--color-text);
}

.form-hint {
  font-size: 12px;
  color: var(--color-text-secondary);
  margin-top: 4px;
}

.form-select {
  appearance: none;
  cursor: pointer;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  padding-right: 36px;
}

.theme-switch {
  display: flex;
  gap: 8px;
}

.theme-btn {
  flex: 1;
  padding: 10px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  font-size: 13px;
  color: var(--color-text-secondary);
  transition: all var(--transition-fast);
}

.theme-btn.active {
  border-color: var(--color-primary);
  background: var(--color-primary-light);
  color: var(--color-primary);
  font-weight: 500;
}

.modal-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 24px;
  border-top: 1px solid var(--color-border);
}

.version {
  font-size: 12px;
  color: var(--color-text-secondary);
}

.btn-primary {
  padding: 8px 20px;
  background: var(--color-primary);
  color: var(--color-text-inverse);
  border-radius: var(--radius-sm);
  font-size: 14px;
  font-weight: 500;
  transition: background var(--transition-fast);
}

.btn-primary:hover {
  background: var(--color-primary-hover);
}
</style>
