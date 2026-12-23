/**
 * 头像管理工具
 * 功能：
 * 1. 缓存头像到本地 IndexedDB
 * 2. 检测头像地址变更并更新缓存
 * 3. 处理头像加载失败的情况
 */

const DB_NAME = 'uugpt_avatar_cache';
const DB_VERSION = 1;
const STORE_NAME = 'avatars';

let db = null;

/**
 * 初始化 IndexedDB
 */
function initDB() {
  return new Promise((resolve, reject) => {
    if (db) {
      resolve(db);
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      reject(request.error);
    };

    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const database = event.target.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const objectStore = database.createObjectStore(STORE_NAME, { keyPath: 'url' });
        objectStore.createIndex('timestamp', 'timestamp', { unique: false });
      }
    };
  });
}

/**
 * 从 URL 生成缓存键（使用 URL 作为键）
 */
function getCacheKey(url) {
  return url;
}

/**
 * 将头像图片转换为 Blob 并缓存
 */
async function cacheAvatar(url) {
  try {
    const database = await initDB();
    
    // 检查是否已缓存
    const existing = await getCachedAvatar(url);
    if (existing) {
      return existing;
    }

    // 下载图片
    const response = await fetch(url, {
      mode: 'cors',
      credentials: 'omit'
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const blob = await response.blob();
    
    // 存储到 IndexedDB
    const transaction = database.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    
    const avatarData = {
      url: url,
      blob: blob,
      timestamp: Date.now()
    };

    await new Promise((resolve, reject) => {
      const request = store.put(avatarData);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });

    // 返回 Blob URL
    return URL.createObjectURL(blob);
  } catch (error) {
    // 如果缓存失败，返回原始 URL
    return url;
  }
}

/**
 * 从缓存获取头像
 */
async function getCachedAvatar(url) {
  try {
    const database = await initDB();
    const transaction = database.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    
    return new Promise((resolve, reject) => {
      const request = store.get(url);
      request.onsuccess = () => {
        const result = request.result;
        if (result && result.blob) {
          // 返回 Blob URL
          const blobUrl = URL.createObjectURL(result.blob);
          resolve(blobUrl);
        } else {
          resolve(null);
        }
      };
      request.onerror = () => {
        resolve(null);
      };
    });
  } catch (error) {
    return null;
  }
}

/**
 * 检查头像 URL 是否变更，如果变更则更新缓存
 */
async function updateAvatarIfChanged(newUrl, oldUrl) {
  if (!newUrl || newUrl === '') {
    return null;
  }

  // 如果 URL 相同，直接返回缓存
  if (newUrl === oldUrl) {
    return await getCachedAvatar(newUrl) || newUrl;
  }

  // URL 变更，清除旧缓存并缓存新的
  if (oldUrl && oldUrl !== '') {
    await clearCachedAvatar(oldUrl);
  }

  // 缓存新头像
  return await cacheAvatar(newUrl);
}

/**
 * 清除指定 URL 的缓存
 */
async function clearCachedAvatar(url) {
  try {
    const database = await initDB();
    const transaction = database.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    
    return new Promise((resolve, reject) => {
      const request = store.delete(url);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    // Failed to clear cache
  }
}

/**
 * 清理过期的缓存（可选，保留最近使用的）
 */
async function cleanOldCache(maxAge = 30 * 24 * 60 * 60 * 1000) {
  try {
    const database = await initDB();
    const transaction = database.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const index = store.index('timestamp');
    
    const now = Date.now();
    const request = index.openCursor();
    
    request.onsuccess = (event) => {
      const cursor = event.target.result;
      if (cursor) {
        if (now - cursor.value.timestamp > maxAge) {
          cursor.delete();
        }
        cursor.continue();
      }
    };
  } catch (error) {
    // Failed to clean cache
  }
}

/**
 * 获取头像 URL（优先使用缓存）
 */
export async function getAvatarUrl(avatarUrl) {
  if (!avatarUrl || avatarUrl === '') {
    return null;
  }

  // 先尝试从缓存获取
  const cached = await getCachedAvatar(avatarUrl);
  if (cached) {
    return cached;
  }

  // 如果缓存不存在，尝试缓存新头像
  return await cacheAvatar(avatarUrl);
}

/**
 * 更新头像（处理 URL 变更）
 */
export async function updateAvatar(newUrl, oldUrl) {
  return await updateAvatarIfChanged(newUrl, oldUrl);
}

/**
 * 清理所有缓存（用于登出等场景）
 */
export async function clearAllCache() {
  try {
    const database = await initDB();
    const transaction = database.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    
    return new Promise((resolve, reject) => {
      const request = store.clear();
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    // Failed to clear all cache
  }
}

// 定期清理旧缓存（可选）
if (typeof window !== 'undefined') {
  // 页面加载时清理一次
  cleanOldCache();
  // 每24小时清理一次
  setInterval(() => {
    cleanOldCache();
  }, 24 * 60 * 60 * 1000);
}

