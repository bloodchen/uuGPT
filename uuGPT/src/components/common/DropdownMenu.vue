<template>
  <Teleport to="body">
    <Transition name="dropdown-fade">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-[9998]"
        :class="{ 'bg-black/20': placementMode === 'bottom' }"
        @click="handleBackdropClick"
      />
    </Transition>
    <Transition :name="placementMode === 'bottom' ? 'dropdown-slide-up' : 'dropdown-fade'">
      <div
        v-if="isOpen"
        ref="menuRef"
        :class="menuClasses"
        :style="menuStyles"
        @click.stop
      >
        <slot />
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, nextTick, onUnmounted } from 'vue'

const props = defineProps({
  // 是否显示菜单
  isOpen: {
    type: Boolean,
    default: false
  },
  // 触发按钮的引用或元素
  triggerRef: {
    type: [Object, HTMLElement],
    default: null
  },
  // 偏移量 [x, y]
  offset: {
    type: Array,
    default: () => [0, 0]
  },
  // 菜单的最小宽度（用于底部弹出时）
  minWidth: {
    type: [Number, String],
    default: 'auto'
  }
})

const emit = defineEmits(['close', 'update:isOpen'])

const menuRef = ref(null)
let resizeObserver = null
let positionCalculationTimer = null

// 定位状态
const position = ref({
  top: null,
  left: null,
  right: null,
  bottom: null,
  transform: null,
  maxHeight: null // 动态计算的最大高度
})

// 定位模式：'dropdown' | 'adjusted' | 'bottom'
const placementMode = ref('dropdown')
// 垂直方向：'above' | 'below' | null (null表示还未确定)
const verticalDirection = ref(null)

// 菜单样式
const menuStyles = computed(() => {
  const styles = {}
  
  if (placementMode.value === 'bottom') {
    // 底部弹出模式
    styles.bottom = '0'
    styles.left = '0'
    styles.right = '0'
    styles.width = '100%'
    styles.maxWidth = '100%'
    // iOS 安全区：避免工具栏复位时遮挡底部
    styles.paddingBottom = 'env(safe-area-inset-bottom)'
    const bottomMaxHeight = `calc(60vh - env(safe-area-inset-bottom))`
    styles.maxHeight = bottomMaxHeight
    // 通过CSS变量传递给内层容器，减去padding（py-2 = 1rem）
    styles['--menu-content-max-height'] = `calc(${bottomMaxHeight} - 1rem)`
    // 设置height为maxHeight，确保flexbox子元素能够正确填充
    styles.height = 'auto'
    styles.display = 'flex'
    styles.flexDirection = 'column'
    if (props.minWidth !== 'auto') {
      styles.minWidth = typeof props.minWidth === 'number' 
        ? `${props.minWidth}px` 
        : props.minWidth
    }
    styles.borderRadius = '0.75rem 0.75rem 0 0'
  } else {
    // 普通下拉或调整模式
    // 设置为flex布局，确保子元素能够正确填充
    styles.display = 'flex'
    styles.flexDirection = 'column'
    if (position.value.top !== null) {
      styles.top = `${position.value.top}px`
    }
    if (position.value.left !== null) {
      styles.left = `${position.value.left}px`
    }
    if (position.value.right !== null) {
      styles.right = `${position.value.right}px`
    }
    if (position.value.bottom !== null) {
      styles.bottom = `${position.value.bottom}px`
    }
    if (position.value.transform) {
      styles.transform = position.value.transform
    }
    // 如果设置了动态maxHeight，使用它来限制菜单高度
    if (position.value.maxHeight !== null) {
      styles.maxHeight = `${position.value.maxHeight}px`
      // 通过CSS变量传递给内层容器，减去padding（py-2 = 1rem）
      styles['--menu-content-max-height'] = `calc(${position.value.maxHeight}px - 1rem)`
    } else {
      // 默认情况下也设置一个CSS变量
      styles['--menu-content-max-height'] = 'calc(100vh - 5rem)'
    }
  }
  
  return styles
})

// 菜单类名
const menuClasses = computed(() => {
  const baseClasses = 'fixed z-[9999] bg-white border border-gray-200 rounded-lg shadow-lg'
  
  if (placementMode.value === 'bottom') {
    // 底部弹出模式：移除overflow-y-auto，让内部组件控制滚动（支持sticky头部）
    return `${baseClasses} overflow-hidden`
  }
  
  // 普通下拉模式：移除overflow-y-auto，让内部组件控制滚动（支持sticky头部）
  // max-h仅作为备用限制，实际高度由position.value.maxHeight控制
  return `${baseClasses} overflow-hidden`
})

// 等待菜单高度稳定（用于处理二级菜单展开的情况）
const waitForStableHeight = async (menuElement, maxRetries = 5, delay = 50) => {
  let lastHeight = 0
  let stableCount = 0
  
  for (let i = 0; i < maxRetries; i++) {
    await nextTick()
    await new Promise(resolve => requestAnimationFrame(resolve))
    await new Promise(resolve => setTimeout(resolve, delay))
    
    const currentHeight = menuElement.getBoundingClientRect().height
    if (currentHeight === lastHeight && currentHeight > 0) {
      stableCount++
      // 连续两次高度相同，认为已经稳定
      if (stableCount >= 2) {
        return currentHeight
      }
    } else {
      stableCount = 0
    }
    lastHeight = currentHeight
  }
  
  return lastHeight
}

// 计算菜单位置
const calculatePosition = async (isRetry = false) => {
  if (!props.isOpen || !props.triggerRef || !menuRef.value) return

  // 等待DOM更新
  await nextTick()
  // 再等待一帧，确保菜单内容已渲染
  await new Promise(resolve => requestAnimationFrame(resolve))

  const trigger = props.triggerRef instanceof HTMLElement 
    ? props.triggerRef 
    : props.triggerRef?.$el || props.triggerRef
  
  if (!trigger) return

  const triggerRect = trigger.getBoundingClientRect()
  const menuElement = menuRef.value
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight
  const scrollX = window.scrollX
  const scrollY = window.scrollY

  // 获取菜单的实际尺寸
  let menuRect = menuElement.getBoundingClientRect()
  let menuWidth = menuRect.width
  let menuHeight = menuRect.height
  
  // 如果菜单还没有渲染出尺寸，先设置一个临时位置让它渲染
  if (menuWidth === 0 || menuHeight === 0) {
    // 先设置为下拉模式，让菜单渲染出来
    placementMode.value = 'dropdown'
    position.value = {
      top: triggerRect.bottom + scrollY + props.offset[1],
      left: triggerRect.left + scrollX + props.offset[0],
      right: null,
      bottom: null,
      transform: null,
      maxHeight: null
    }
    // 等待菜单渲染并高度稳定（处理二级菜单展开的情况）
    menuHeight = await waitForStableHeight(menuElement)
    menuRect = menuElement.getBoundingClientRect()
    menuWidth = menuRect.width || 250 // 默认宽度
    menuHeight = menuRect.height || menuHeight || 200 // 使用稳定后的高度
  } else if (!isRetry) {
    // 首次计算时，等待一下确保二级菜单完全展开
    // 先等待高度稳定
    const stableHeight = await waitForStableHeight(menuElement, 4, 40)
    if (Math.abs(stableHeight - menuHeight) > 2) {
      // 高度有变化，使用稳定后的高度
      menuHeight = stableHeight
      menuRect = menuElement.getBoundingClientRect()
      menuWidth = menuRect.width || 250
    }
  }
  
  // 执行核心位置计算逻辑
  await calculatePositionCore(triggerRect, menuWidth, menuHeight, viewportWidth, viewportHeight, scrollX, scrollY)
}

// 核心位置计算逻辑（从原 calculatePosition 中提取）
const calculatePositionCore = async (triggerRect, menuWidth, menuHeight, viewportWidth, viewportHeight, scrollX, scrollY) => {
  if (!menuRef.value) return

  // 检查空间是否足够
  const spaceBelow = viewportHeight - triggerRect.bottom
  const spaceAbove = triggerRect.top
  const spaceRight = viewportWidth - triggerRect.left
  const spaceLeft = triggerRect.left

  // 判断是否需要底部弹出
  // sm 断点在 Tailwind 中是 640px，sm 及以下（< 640px）强制使用底部弹出
  const isSmallScreen = viewportWidth < 640 // Tailwind sm 断点
  const horizontalSpaceInsufficient = (menuWidth > spaceRight && menuWidth > spaceLeft) || viewportWidth < 400
  
  // sm 及以下屏幕强制使用底部弹出，或者水平空间完全不够时也使用底部弹出
  if (isSmallScreen || (viewportWidth < 400 && horizontalSpaceInsufficient)) {
    // 底部弹出模式
    placementMode.value = 'bottom'
    position.value = {}
    return
  }

  // 正常下拉模式：左上角对齐按钮左下角
  let top = triggerRect.bottom + scrollY + props.offset[1]
  let left = triggerRect.left + scrollX + props.offset[0]

  // 检查水平方向是否超出
  if (left + menuWidth > viewportWidth + scrollX) {
    // 右边超出，尝试靠右对齐
    if (triggerRect.right - menuWidth >= 0) {
      left = triggerRect.right + scrollX - menuWidth
      placementMode.value = 'adjusted'
    } else {
      // 左右都不够，使用底部弹出

      if (viewportWidth < 400) {
        placementMode.value = 'bottom'
        position.value = {}
        return
      } else {
        // 在屏幕中央位置显示（极端情况）
        left = scrollX + (viewportWidth - menuWidth) / 2
        placementMode.value = 'adjusted'
      }
    }
  } else if (left < scrollX) {
    // 左边超出，对齐到左边界
    left = scrollX + 8 // 留一点边距
    placementMode.value = 'adjusted'
  } else {
    // 水平方向足够
    if (placementMode.value !== 'bottom') {
      placementMode.value = 'dropdown'
    }
  }

  // 垂直方向：优先显示在下方，如果不够就显示在上方
  const minTop = scrollY + 8 // 顶部至少留8px边距
  const maxBottom = viewportHeight - 8 // 底部至少留8px边距
  const bottomEdge = top - scrollY + menuHeight // 菜单底部位置（相对于视口）
  let dynamicMaxHeight = null // 动态计算的最大高度
  
  // 如果垂直方向还未确定，根据空间判断；如果已确定，保持原有方向（不再改变）
  let shouldShowAbove = false
  if (verticalDirection.value === null) {
    // 首次计算：根据空间判断方向
    if (bottomEdge > maxBottom || spaceBelow < menuHeight) {
      // 向下展开会超出底部或空间不足，检查是否应该向上展开
      if (spaceAbove > spaceBelow) {
        shouldShowAbove = true
        verticalDirection.value = 'above'
      } else {
        verticalDirection.value = 'below'
      }
    } else {
      verticalDirection.value = 'below'
    }
  } else {
    // 已确定方向，保持原有方向不变（即使高度变化也不切换方向）
    shouldShowAbove = verticalDirection.value === 'above'
  }
  
  // 根据方向计算位置
  if (shouldShowAbove) {
    // 显示在上方
    const calculatedTop = triggerRect.top + scrollY - menuHeight - props.offset[1]
    if (calculatedTop < minTop) {
      // 如果计算出的位置超出顶部，调整位置到顶部，菜单会通过overflow-y-auto自动滚动
      top = minTop
      // 计算上方可用高度：从顶部到触发器顶部的距离，减去偏移量
      // 确保菜单不会覆盖按钮，所以可用高度是 minTop 到触发器顶部的距离
      const availableHeight = triggerRect.top - (minTop - scrollY) - props.offset[1]
      // 限制菜单高度，避免覆盖按钮（允许滚动）
      dynamicMaxHeight = Math.max(availableHeight, 0)
      placementMode.value = 'adjusted'
    } else {
      // 位置正常，但也要确保菜单不会覆盖按钮
      // 计算菜单底部位置
      const menuBottom = calculatedTop + menuHeight
      const triggerTop = triggerRect.top + scrollY
      // 计算可用高度：从计算出的顶部到触发器顶部的距离
      const availableHeight = triggerRect.top - calculatedTop - props.offset[1]
      
      if (menuBottom > triggerTop) {
        // 菜单底部会覆盖按钮，需要限制高度（允许滚动）
        dynamicMaxHeight = Math.max(availableHeight, 0)
      } else {
        // 菜单不会覆盖按钮，但也要设置 maxHeight 防止后续高度变化时覆盖
        // 使用可用高度作为限制
        dynamicMaxHeight = Math.max(availableHeight, 0)
      }
      top = calculatedTop
      placementMode.value = 'adjusted'
    }
  } else {
    // 显示在下方，确保不超出底部
    // top已经设置为向下展开的位置
    // 计算可用高度：从菜单顶部到屏幕底部的距离，减去边距
    const menuTopInViewport = top - scrollY
    dynamicMaxHeight = maxBottom - menuTopInViewport
    placementMode.value = 'adjusted'
  }

  position.value = {
    top,
    left,
    right: null,
    bottom: null,
    transform: null,
    maxHeight: dynamicMaxHeight
  }
}

// 处理背景点击
const handleBackdropClick = () => {
  closeMenu()
}

// 关闭菜单
const closeMenu = () => {
  emit('update:isOpen', false)
  emit('close')
}

// 监听 ESC 键
const handleKeyDown = (e) => {
  if (e.key === 'Escape' && props.isOpen) {
    closeMenu()
  }
}

// 处理窗口大小改变
const handleResize = () => {
  if (props.isOpen) {
    // 窗口大小改变时直接关闭菜单
    closeMenu()
  }
}

// 处理文档点击（用于检测点击外部）
const handleDocumentClick = (e) => {
  if (!props.isOpen || !menuRef.value) return
  
  // 检查点击是否在菜单内
  if (menuRef.value.contains(e.target)) {
    return
  }
  
  // 检查点击是否在触发按钮上
  const trigger = props.triggerRef instanceof HTMLElement 
    ? props.triggerRef 
    : props.triggerRef?.$el || props.triggerRef
  
  if (trigger && trigger.contains(e.target)) {
    return
  }
  
  // 点击外部，关闭菜单
  closeMenu()
}

// 设置 ResizeObserver 监听菜单内容高度变化
let lastObservedHeight = 0
let isRecalculating = false

const setupResizeObserver = () => {
  if (!menuRef.value || resizeObserver) return
  
  resizeObserver = new ResizeObserver((entries) => {
    // 避免在重新计算过程中触发，防止循环
    if (isRecalculating) return
    
    const currentHeight = entries[0]?.contentRect.height || 0
    // 只有当高度变化超过阈值时才重新计算，避免微小变化导致频繁计算
    if (Math.abs(currentHeight - lastObservedHeight) > 5) {
      lastObservedHeight = currentHeight
      // 防抖处理，避免频繁触发
      if (positionCalculationTimer) {
        clearTimeout(positionCalculationTimer)
      }
      positionCalculationTimer = setTimeout(async () => {
        if (props.isOpen && menuRef.value && !isRecalculating) {
          isRecalculating = true
          try {
            await calculatePosition(true)
          } finally {
            // 延迟重置标志，避免快速连续触发
            setTimeout(() => {
              isRecalculating = false
            }, 100)
          }
        }
      }, 150)
    }
  })
  
  // 初始化高度
  if (menuRef.value) {
    lastObservedHeight = menuRef.value.getBoundingClientRect().height
  }
  
  resizeObserver.observe(menuRef.value)
}

// 清理 ResizeObserver
const cleanupResizeObserver = () => {
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
  if (positionCalculationTimer) {
    clearTimeout(positionCalculationTimer)
    positionCalculationTimer = null
  }
  lastObservedHeight = 0
  isRecalculating = false
}

// 监听打开状态变化
watch(() => props.isOpen, async (newVal) => {
  if (newVal) {
    await nextTick()
    await calculatePosition()
    // 设置 ResizeObserver 监听菜单高度变化
    await nextTick()
    setupResizeObserver()
    // 监听窗口大小变化（关闭菜单）和滚动（重新计算位置）
    window.addEventListener('resize', handleResize)
    window.addEventListener('scroll', calculatePosition, true)
    document.addEventListener('keydown', handleKeyDown)
    // 监听外部点击（延迟添加，避免立即触发）
    nextTick(() => {
      document.addEventListener('click', handleDocumentClick, true)
    })
  } else {
    cleanupResizeObserver()
    window.removeEventListener('resize', handleResize)
    window.removeEventListener('scroll', calculatePosition, true)
    document.removeEventListener('keydown', handleKeyDown)
    document.removeEventListener('click', handleDocumentClick, true)
    // 重置定位模式和垂直方向
    placementMode.value = 'dropdown'
    verticalDirection.value = null
  }
}, { immediate: true })

onUnmounted(() => {
  cleanupResizeObserver()
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('scroll', calculatePosition, true)
  document.removeEventListener('keydown', handleKeyDown)
  document.removeEventListener('click', handleDocumentClick, true)
})

// 暴露方法供外部调用，用于菜单内容高度变化时重新计算位置
defineExpose({
  recalculatePosition: calculatePosition
})
</script>

<style scoped>
/* 背景层淡入淡出动画 */
.dropdown-fade-enter-active,
.dropdown-fade-leave-active {
  transition: opacity 0.15s ease;
}

.dropdown-fade-enter-from,
.dropdown-fade-leave-to {
  opacity: 0;
}

/* 菜单淡入淡出动画（普通下拉模式） */
.dropdown-fade-enter-active + div,
.dropdown-fade-leave-active + div {
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.dropdown-fade-enter-from + div,
.dropdown-fade-leave-to + div {
  opacity: 0;
  transform: translateY(-8px) scale(0.95);
}

/* 底部弹出滑动动画 */
.dropdown-slide-up-enter-active,
.dropdown-slide-up-leave-active {
  transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s ease;
}

.dropdown-slide-up-enter-from {
  transform: translateY(100%);
  opacity: 0;
}

.dropdown-slide-up-leave-to {
  transform: translateY(100%);
  opacity: 0;
}
</style>
