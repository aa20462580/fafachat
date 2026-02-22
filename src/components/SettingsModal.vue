<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="settings.showSettings" class="modal-overlay" @click.self="close">
        <div class="modal" @click.stop>
          <div class="modal-header">
            <h3>设置</h3>
            <button class="btn-close" @click="close">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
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
              <div class="trial-box">
                <div class="trial-row">
                  <span class="trial-label">试用 Key</span>
                  <button class="btn-use-trial" @click="useTrial">一键填入</button>
                </div>
                <p class="trial-note">Key 安全存储在本地浏览器中，不会上传到任何服务器</p>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">API 地址</label>
              <input
                type="text"
                :value="settings.apiBase"
                @input="settings.setApiBase($event.target.value)"
                class="form-input"
                placeholder="https://api.chatanywhere.tech"
              />
              <p class="form-hint">代理服务地址，无需填写 /v1 后缀</p>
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
                  浅色
                </button>
                <button
                  class="theme-btn"
                  :class="{ active: settings.theme === 'dark' }"
                  @click="settings.theme !== 'dark' && settings.toggleTheme()"
                >
                  深色
                </button>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <span class="version">Fafachat v1.0.0</span>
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
const TRIAL_KEY = 'sk-U5Bk5yyhxvODPPuxaRzq11sWNvK0avjcTufhkSMr8gDxMAYC'

function useTrial() {
  settings.setApiKey(TRIAL_KEY)
}

function close() {
  settings.showSettings = false
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(26, 26, 46, 0.3);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: var(--color-bg-card);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-lg);
  width: 90%;
  max-width: 440px;
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 24px;
  border-bottom: 1px solid var(--color-border-light);
}

.modal-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text);
}

.btn-close {
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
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
  margin-bottom: 18px;
}

.form-group:last-child {
  margin-bottom: 0;
}

.form-label {
  display: block;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: 7px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.form-input,
.form-select {
  width: 100%;
  padding: 10px 14px;
  background: var(--color-bg);
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text);
  font-size: 13px;
  transition: all var(--transition-fast);
}

.form-input:focus,
.form-select:focus {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px var(--color-accent-light);
  outline: none;
}

.input-with-toggle {
  display: flex;
  gap: 6px;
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
  font-size: 11.5px;
  color: var(--color-text-secondary);
  margin-top: 5px;
}

.trial-box {
  margin-top: 10px;
  padding: 10px 14px;
  background: var(--color-accent-light);
  border-radius: var(--radius-sm);
}

.trial-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.trial-label {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--color-text);
}

.btn-use-trial {
  padding: 5px 14px;
  font-size: 12px;
  font-weight: 500;
  background: var(--color-accent);
  color: white;
  border-radius: var(--radius-full);
  transition: all var(--transition-fast);
}

.btn-use-trial:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(232, 168, 56, 0.3);
}

.trial-note {
  font-size: 11px;
  color: var(--color-text-secondary);
  margin-top: 6px;
}

.form-select {
  appearance: none;
  cursor: pointer;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='%238a8680' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  padding-right: 34px;
}

.theme-switch {
  display: flex;
  gap: 6px;
}

.theme-btn {
  flex: 1;
  padding: 10px;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-sm);
  font-size: 13px;
  color: var(--color-text-secondary);
  transition: all var(--transition-fast);
}

.theme-btn.active {
  border-color: var(--color-accent);
  background: var(--color-accent-light);
  color: var(--color-text);
  font-weight: 500;
}

.modal-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 24px;
  border-top: 1px solid var(--color-border-light);
}

.version {
  font-size: 11.5px;
  color: var(--color-text-secondary);
  opacity: 0.5;
}

.btn-primary {
  padding: 8px 22px;
  background: var(--color-primary);
  color: var(--color-text-inverse);
  border-radius: var(--radius-full);
  font-size: 13px;
  font-weight: 500;
  transition: all var(--transition-fast);
}

.btn-primary:hover {
  background: var(--color-primary-hover);
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}
</style>
