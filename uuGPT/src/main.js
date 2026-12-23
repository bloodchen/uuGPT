import './assets/main.css'
import './assets/skeleton.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import i18n from './i18n'
import App from './App.vue'
import router from './router'
import scrollFade from './utils/scrollFade'
import VueTippy from 'vue-tippy'
import 'tippy.js/dist/tippy.css'
import { createPersistedState } from 'pinia-plugin-persistedstate'


const app = createApp(App)
const pinia = createPinia();
pinia.use(createPersistedState({
  // afterHydrate: (ctx) => {
  //   if (ctx.store.$id === 'globalParamentStores') {
  //     ctx.store.isLoading = false;
  //   }
  // },
}));
app.use(pinia)
app.use(router)
app.use(i18n)
app.use(VueTippy, {
  defaultProps: {
    placement: 'top',
    allowHTML: true,
    // 点击时自动隐藏 tooltip，解决触屏设备上点击后一直显示的问题
    hideOnClick: true,
    // 触屏设备上使用长按显示（可选，如果不需要可以设置为 false）
    touch: ['hold', 500],
    // 确保在点击外部时也隐藏
    interactive: false,
  },
})
app.directive('scroll-fade', scrollFade)
app.mount('#app')