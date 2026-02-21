const PREFIX = 'flowmind_'

function buildKey(key) {
  return `${PREFIX}${key}`
}

export function getItem(key, fallback = null) {
  try {
    const raw = localStorage.getItem(buildKey(key))
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function setItem(key, value) {
  try {
    localStorage.setItem(buildKey(key), JSON.stringify(value))
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      pruneOldConversations()
      localStorage.setItem(buildKey(key), JSON.stringify(value))
    }
  }
}

export function removeItem(key) {
  localStorage.removeItem(buildKey(key))
}

function pruneOldConversations() {
  const keys = []
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k?.startsWith(`${PREFIX}conv_`)) {
      keys.push(k)
    }
  }
  keys.sort()
  const toRemove = keys.slice(0, Math.ceil(keys.length / 3))
  toRemove.forEach((k) => localStorage.removeItem(k))
}
