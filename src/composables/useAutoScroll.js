import { ref, nextTick, onUnmounted } from 'vue'

export function useAutoScroll() {
  const containerRef = ref(null)
  let rafId = null
  let isUserScrolling = false
  let scrollTimeout = null

  function handleScroll() {
    if (!containerRef.value) return
    const el = containerRef.value
    const threshold = 80
    isUserScrolling = el.scrollHeight - el.scrollTop - el.clientHeight > threshold

    clearTimeout(scrollTimeout)
    scrollTimeout = setTimeout(() => {
      isUserScrolling = false
    }, 1500)
  }

  function scrollToBottom(smooth = true) {
    if (isUserScrolling) return

    if (rafId) cancelAnimationFrame(rafId)

    rafId = requestAnimationFrame(() => {
      nextTick(() => {
        if (!containerRef.value) return
        containerRef.value.scrollTo({
          top: containerRef.value.scrollHeight,
          behavior: smooth ? 'smooth' : 'instant',
        })
      })
    })
  }

  onUnmounted(() => {
    if (rafId) cancelAnimationFrame(rafId)
    clearTimeout(scrollTimeout)
  })

  return { containerRef, scrollToBottom, handleScroll }
}
