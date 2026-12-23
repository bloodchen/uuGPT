/**
 * v-scroll-fade 指令（通用滚动上下边缘渐隐）
 *
 * 用法：
 *  1) 在滚动容器上添加类名：scroll-fade
 *  2) 在同一元素上使用指令：v-scroll-fade
 *     - 可选参数：
 *       v-scroll-fade="{ axis: 'y' | 'x' | 'both', threshold: 10, size: 16, position: 'top' | 'bottom' | 'both' }"
 *       - axis: 渐隐方向，默认 'y'（仅上下）；可选 'x'（左右）或 'both'（上下左右）
 *       - threshold: 顶/底/左/右 边缘阈值（px），默认 10
 *       - size: 渐隐高度（px），默认 16；水平高度跟随，可用 --fade-x-size 单独覆盖
 *       - position: 渐隐显示位置，默认 'both'（顶部和底部都显示）；可选 'top'（仅顶部）或 'bottom'（仅底部）
 *
 * 示例：
 *  <div class="overflow-y-auto scroll-fade" v-scroll-fade>
 *    ...（默认：顶部和底部都显示渐隐）
 *  </div>
 *  
 *  <div class="overflow-y-auto scroll-fade" v-scroll-fade="{ position: 'top' }">
 *    ...（仅顶部显示渐隐）
 *  </div>
 *  
 *  <div class="overflow-y-auto scroll-fade" v-scroll-fade="{ position: 'bottom' }">
 *    ...（仅底部显示渐隐）
 *  </div>
 *
 * 可调参数（通过 CSS 变量覆盖）：
 *  --fade-size: 渐隐高度，默认 16px，可在容器行内或样式中设置
 *     例如：style="--fade-size: 20px"
 *
 * 行为说明：
 *  - 当距离顶部或底部 ≤ 10px 时，隐藏对应方向的渐隐；否则显示
 *  - 显示/隐藏带 0.2s 动画（在 .scroll-fade 中定义）
 */

function updateFadeFlags(el, binding) {
  const value = binding?.value || {};
  const axis = value.axis || 'y';
  const threshold = Number.isFinite(value.threshold) ? value.threshold : 10;
  const size = Number.isFinite(value.size) ? value.size : null;
  const position = value.position || 'both'; // 'top' | 'bottom' | 'both'

  if (size != null) {
    el.style.setProperty('--fade-size', `${size}px`);
  }

  // 设置渐隐显示位置
  const topEnabled = position === 'top' || position === 'both' ? 1 : 0;
  const bottomEnabled = position === 'bottom' || position === 'both' ? 1 : 0;
  el.style.setProperty('--fade-top-enabled', topEnabled);
  el.style.setProperty('--fade-bottom-enabled', bottomEnabled);

  const scrollTop = el.scrollTop || 0;
  const scrollHeight = el.scrollHeight || 0;
  const clientHeight = el.clientHeight || 0;

  const scrollLeft = el.scrollLeft || 0;
  const scrollWidth = el.scrollWidth || 0;
  const clientWidth = el.clientWidth || 0;

  const atTop = scrollTop <= threshold;
  const atBottom = scrollTop + clientHeight >= scrollHeight - threshold;
  const atLeft = scrollLeft <= threshold;
  const atRight = scrollLeft + clientWidth >= scrollWidth - threshold;

  // 1 显示渐隐，0 隐藏渐隐（带 0.2s 动画，见 CSS）
  const yEnabled = axis === 'y' || axis === 'both';
  const xEnabled = axis === 'x' || axis === 'both';

  el.style.setProperty('--fade-top-strength', yEnabled ? (atTop ? '0' : '1') : '0');
  el.style.setProperty('--fade-bottom-strength', yEnabled ? (atBottom ? '0' : '1') : '0');
  el.style.setProperty('--fade-left-strength', xEnabled ? (atLeft ? '0' : '1') : '0');
  el.style.setProperty('--fade-right-strength', xEnabled ? (atRight ? '0' : '1') : '0');
}

function onScroll(e, binding) {
  updateFadeFlags(e.currentTarget, binding);
}

export default {
  mounted(el, binding) {
    updateFadeFlags(el, binding);
    el.__scrollFadeHandler = (evt) => onScroll(evt, binding);
    el.addEventListener('scroll', el.__scrollFadeHandler, { passive: true });
    const ro = new ResizeObserver(() => updateFadeFlags(el, binding));
    ro.observe(el);
    el.__scrollFadeRO = ro;
    let attempts = 0;
    const tick = () => {
      if (attempts++ < 10) {
        updateFadeFlags(el, binding);
        requestAnimationFrame(tick);
      }
    };
    requestAnimationFrame(tick);
  },
  updated(el, binding) {
    updateFadeFlags(el, binding);
  },
  unmounted(el) {
    if (el.__scrollFadeHandler) {
      el.removeEventListener('scroll', el.__scrollFadeHandler);
      delete el.__scrollFadeHandler;
    }
    if (el.__scrollFadeRO) {
      try { el.__scrollFadeRO.disconnect(); } catch (_) {}
      delete el.__scrollFadeRO;
    }
  }
};


