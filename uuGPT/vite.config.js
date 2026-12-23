import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
// import vueDevTools from 'vite-plugin-vue-devtools'
import fs from 'fs';

const pkgPath = fileURLToPath(new URL('./package.json', import.meta.url));
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));

/**
 * 本地开发默认 HTTPS（与线上 Cookie Secure / 混合内容行为一致）。端口用 3000 即可，不必 443。
 * 纯 HTTP 排错时：VITE_DEV_HTTP=true npm run dev
 */
const devHttps = process.env.VITE_DEV_HTTP !== 'true';

/** 开发代理：浏览器只访问当前域名，由 Vite 转发到线上 API，绕过 CORS（见 .env.development） */
const devApiProxy = {
  '/dev-api': {
    target: 'https://api.uugpt.com',
    changeOrigin: true,
    secure: true,
    rewrite: (path) => path.replace(/^\/dev-api/, ''),
  },
  '/dev-api-cn': {
    target: 'https://apicn.uugpt.com',
    changeOrigin: true,
    secure: true,
    rewrite: (path) => path.replace(/^\/dev-api-cn/, ''),
  },
  // static/login.html 内请求写死为 /user/*（站点根路径），经 /dev-api 打开时不会自动带 /dev-api 前缀
  '/user': {
    target: 'https://api.uugpt.com',
    changeOrigin: true,
    secure: true,
  },
  // 登录页内 Cloudflare RUM 等脚本会打到当前源的 /cdn-cgi/*
  '/cdn-cgi': {
    target: 'https://api.uugpt.com',
    changeOrigin: true,
    secure: true,
  },
}

// // 检查是否禁用 HMR（通过环境变量控制）
// const disableHMR = process.env.VITE_DISABLE_HMR === 'true';

// https://vite.dev/config/
export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  plugins: [
    vue(),
    // vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@manages': fileURLToPath(new URL('./src/manages', import.meta.url)),
      '@utils': fileURLToPath(new URL('./src/utils', import.meta.url)),
      '@stores': fileURLToPath(new URL('./src/stores', import.meta.url)),
      '@router': fileURLToPath(new URL('./src/router', import.meta.url)),
      '@views': fileURLToPath(new URL('./src/views', import.meta.url)),
      '@components': fileURLToPath(new URL('./src/components', import.meta.url)),
      '@services': fileURLToPath(new URL('./src/services', import.meta.url)),
    },
  },
  server: {
    host: 'test.uugpt.com',
    port: 3000,
    strictPort: true,
    ...(devHttps
      ? {
          https: {
            key: fs.readFileSync('./ssl/_wildcard.uugpt.com-key.pem'),
            cert: fs.readFileSync('./ssl/_wildcard.uugpt.com.pem'),
          },
          // 自定义域名 + HTTPS 时显式指定 HMR，避免连错端口（如默认当成 443）
          hmr: {
            protocol: 'wss',
            host: 'test.uugpt.com',
            port: 3000,
            clientPort: 3000,
          },
        }
      : {}),
    proxy: devApiProxy,
  },
  build: {
    // 生产静态资源输出目录（与常见运维习惯一致）；上线请将 dist/ 内全部文件部署到站点根目录，且勿让 /assets/* 被 SPA 回退成 index.html
    outDir: 'dist',
  },
})
