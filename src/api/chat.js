import { createStreamReader, createAbortController } from '@/utils/stream'

let currentRequest = null

export function abortCurrentRequest() {
  if (currentRequest) {
    currentRequest.abort()
    currentRequest = null
  }
}

/**
 * 发送聊天请求，返回异步迭代器实现逐字输出
 * 支持通过 AbortController 实时中断生成
 */
export async function sendChatRequest(messages, apiKey, model = 'gpt-3.5-turbo') {
  abortCurrentRequest()
  const { signal, abort } = createAbortController()
  currentRequest = { abort }

  const useServerProxy = !apiKey
  const url = useServerProxy ? '/api/chat' : 'https://api.openai.com/v1/chat/completions'

  const headers = {
    'Content-Type': 'application/json',
  }
  if (!useServerProxy && apiKey) {
    headers['Authorization'] = `Bearer ${apiKey}`
  }

  const body = JSON.stringify({
    model,
    messages: messages.map(({ role, content }) => ({ role, content })),
    stream: true,
    temperature: 0.7,
    max_tokens: 2048,
  })

  const response = await fetch(url, { method: 'POST', headers, body, signal })

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error')
    throw new Error(`请求失败 (${response.status}): ${errorText}`)
  }

  return createStreamReader(response)
}

const DEMO_RESPONSES = [
  '你好！我是 FlowMind AI 助手，有什么可以帮你的吗？',
  '这是一个很好的问题！让我来详细解答一下...\n\n首先，我们需要了解几个关键概念：\n\n1. **前端性能优化**：包括首屏加载优化、运行时性能优化等\n2. **组件设计模式**：合理的组件拆分可以提升可维护性\n3. **状态管理**：选择合适的状态管理方案至关重要\n\n```javascript\n// 示例代码\nconst optimizePerformance = () => {\n  // 使用 requestAnimationFrame 优化渲染\n  requestAnimationFrame(() => {\n    updateDOM()\n  })\n}\n```\n\n希望这个回答对你有帮助！',
  '让我为你分析一下这个问题：\n\n## 方案对比\n\n| 方案 | 优点 | 缺点 |\n|------|------|------|\n| 方案A | 简单易用 | 扩展性差 |\n| 方案B | 灵活可配置 | 学习成本高 |\n| 方案C | 高性能 | 实现复杂 |\n\n综合来看，我推荐使用 **方案B**，它在灵活性和性能之间取得了很好的平衡。',
]

let demoIndex = 0

export async function sendDemoRequest() {
  const text = DEMO_RESPONSES[demoIndex % DEMO_RESPONSES.length]
  demoIndex++

  return {
    async *[Symbol.asyncIterator]() {
      for (const char of text) {
        await new Promise((r) => setTimeout(r, 20 + Math.random() * 30))
        yield char
      }
    },
  }
}
