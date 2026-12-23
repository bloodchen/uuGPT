import { createRouter, createWebHistory } from 'vue-router'
import { useGlobalParamentStore } from '@/stores/globalParamentStores';
import Cookies from 'js-cookie';
// 使用懒加载优化首屏加载速度
const Home = () => import('@views/Home.vue')
const Chat = () => import('@views/Chat.vue')
const Pricing = () => import('@views/Pricing.vue')
const Privacy = () => import('@views/Privacy.vue')
const Terms = () => import('@views/Terms.vue')
const ChangeLog = () => import('@views/ChangeLog.vue')
const Framed = () => import('@views/Framed.vue')
const Test = () => import('@views/Test.vue')
const TestPay = () => import('@views/TestPay.vue')
const NotFound = () => import('@views/NotFound.vue')

const routes = [
  {
    path: '/',
    name:'home',
    component: Home,
    meta: {
      seo: {
        title: (t) => t('seo.home.title'),
        description: (t) => t('seo.home.description'),
        keywords: (t) => t('seo.home.keywords')
      },
      indexable: true // 可被搜索引擎索引
    }
  },
  {
    path: '/chat',
    name:'chat',
    component: Chat,
    meta: {
      indexable: false // 不被搜索引擎索引
    }
  },
  {
    path: '/pricing',
    name: 'Pricing',
    component: Pricing,
    meta: {
      seo: {
        title: (t) => t('seo.Pricing.title'),
        description: (t) => t('seo.Pricing.description'),
        keywords: (t) => t('seo.Pricing.keywords')
      },
      indexable: true // 可被搜索引擎索引
    }
  },
  {
    path: '/privacy',
    name: 'Privacy',
    component: Privacy,
    meta: {
      seo: {
        title: (t) => t('seo.Privacy.title'),
        description: (t) => t('seo.Privacy.description'),
        keywords: (t) => t('seo.Privacy.keywords')
      },
      indexable: true // 可被搜索引擎索引
    }
  },
  {
    path: '/terms',
    name: 'Terms',
    component: Terms,
    meta: {
      seo: {
        title: (t) => t('seo.Terms.title'),
        description: (t) => t('seo.Terms.description'),
        keywords: (t) => t('seo.Terms.keywords')
      },
      indexable: true // 可被搜索引擎索引
    }
  },
  {
    path: '/changelog',
    name: 'ChangeLog',
    component: ChangeLog,
    meta: {
      seo: {
        title: (t) => t('seo.ChangeLog.title'),
        description: (t) => t('seo.ChangeLog.description'),
        keywords: (t) => t('seo.ChangeLog.keywords')
      },
      indexable: true // 可被搜索引擎索引
    }
  },
  {
    path: '/framed',
    name: 'Framed',
    component: Framed,
    meta: {
      indexable: false // 不被搜索引擎索引
    }
  },
  {
    path: '/test',
    name: 'Test',
    component: Test,
    meta: {
      indexable: false // 不被搜索引擎索引
    }
  },
  {
    path: '/test-pay',
    name: 'TestPay',
    component: TestPay,
    meta: {
      indexable: false // 不被搜索引擎索引
    }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFound,
    meta: {
      indexable: false // 不被搜索引擎索引
    }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to, from, next) => {
  try {
    if((to.path === '/' || to.name === 'home') && Cookies.get('uugpt_ut') && !window.location.search){
      next({ name: 'chat', replace: true })
      return;
    }
    next();
  } catch (error) {
    console.error('❌ [Router] 导航错误:', error);
    console.error('❌ [Router] 错误堆栈:', error?.stack);
    next(error);
  }
});

export default router
