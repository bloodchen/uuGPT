import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useGlobalParamentStore } from '@/stores/globalParamentStores'

/**
 * 移动端视口高度管理
 * 解决虚拟键盘弹出时的布局问题
 * 使用触屏检测而非视口宽度
 */
export function useViewportHeight() {
  const globalParamentStore = useGlobalParamentStore()
  const viewportHeight = ref(window.innerHeight)
  const isKeyboardVisible = ref(false)
  
  // 只在触屏设备上启用
  if (!globalParamentStore.isTouchDevice) {
    return {
      viewportHeight: ref(window.innerHeight),
      isKeyboardVisible: ref(false)
    }
  }
  
  // 更新视口高度
  const updateViewportHeight = () => {
    // 优先使用 visualViewport.height（安卓浏览器输入法弹出时更准确）
    // 如果不可用，则回退到 window.innerHeight
    let currentHeight
    if (window.visualViewport) {
      currentHeight = window.visualViewport.height
    } else {
      currentHeight = window.innerHeight
    }
    
    const previousHeight = viewportHeight.value
    
    // 如果高度减少超过 150px，认为虚拟键盘弹出
    if (currentHeight < previousHeight - 150) {
      isKeyboardVisible.value = true
    } else if (currentHeight >= previousHeight) {
      isKeyboardVisible.value = false
    }
    
    viewportHeight.value = currentHeight
    
    // 设置 CSS 变量
    // iOS 修复：当键盘未弹出时，使用 100dvh 以完美适配地址栏变化
    // 当键盘弹出时，使用精确计算的 visualViewport 高度
    if (isKeyboardVisible.value) {
      document.documentElement.style.setProperty(
        '--viewport-height',
        `${currentHeight}px`
      )
    } else {
      document.documentElement.style.setProperty(
        '--viewport-height',
        '100dvh'
      )
    }
    
    // 设置 --app-height 变量（如果代码中使用了）
    const vh = currentHeight * 0.01
    document.documentElement.style.setProperty('--app-height', `${vh}`)
  }
  
  // 使用 ResizeObserver 监听视口变化（更准确）
  let resizeObserver = null
  const setupResizeObserver = () => {
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        updateViewportHeight()
      })
      
      // 观察 body 元素
      resizeObserver.observe(document.body)
    }
  }
  
  onMounted(() => {
    // 初始化高度
    updateViewportHeight()
    
    // 监听窗口大小变化
    window.addEventListener('resize', updateViewportHeight)
    window.addEventListener('orientationchange', () => {
      // 延迟更新，等待方向改变完成
      setTimeout(updateViewportHeight, 100)
    })
    
    // 监听视觉视口变化（移动端更准确）
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', updateViewportHeight)
      window.visualViewport.addEventListener('scroll', updateViewportHeight)
    }
    
    // 设置 ResizeObserver
    setupResizeObserver()
  })
  
  onBeforeUnmount(() => {
    window.removeEventListener('resize', updateViewportHeight)
    window.removeEventListener('orientationchange', updateViewportHeight)
    
    if (window.visualViewport) {
      window.visualViewport.removeEventListener('resize', updateViewportHeight)
      window.visualViewport.removeEventListener('scroll', updateViewportHeight)
    }
    
    if (resizeObserver) {
      resizeObserver.disconnect()
    }
  })
  
  return {
    viewportHeight,
    isKeyboardVisible
  }
}

