/**
 * 修复URL中多个问号的问题
 * 将第二个及之后的 ? 替换为 &
 * 例如: https://example.com/path?param1=value1?param2=value2
 * 修复为: https://example.com/path?param1=value1&param2=value2
 * @param {string} urlStr - 需要修复的URL字符串
 * @returns {string} 修复后的URL字符串
 */
export function fixMultipleQueryParams(urlStr) {
  if (!urlStr || typeof urlStr !== 'string') {
    return urlStr;
  }

  // 检查是否包含多个问号
  const firstQuestionMarkIndex = urlStr.indexOf('?');
  if (firstQuestionMarkIndex === -1) {
    // 没有问号，直接返回
    return urlStr;
  }

  // 将第一个问号之后的部分中的所有问号替换为&
  const beforeQuery = urlStr.substring(0, firstQuestionMarkIndex + 1);
  const afterFirstQuery = urlStr.substring(firstQuestionMarkIndex + 1);
  
  // 将后续的问号替换为&
  const fixedAfterQuery = afterFirstQuery.replace(/\?/g, '&');
  
  return beforeQuery + fixedAfterQuery;
}

// 解析 hash 参数为对象
export function parseHashParams() {
  const hash = window.location.hash.substring(1); // 去掉开头的 #
  const params = new URLSearchParams(hash);
  const result = {};

  for (const [key, value] of params) {
    result[key] = value;
  }

  return result;
}

export function removeHashParam(paramName) {
  // 解析当前 hash 参数
  const params = new URLSearchParams(window.location.hash.substring(1));

  // 删除指定参数
  if (params.has(paramName)) {
    params.delete(paramName);

    // 重建 hash 字符串
    const newHash = params.toString() ? '#' + params.toString() : '';

    // 更新 URL
    const url = new URL(window.location);
    url.hash = newHash;
    window.history.pushState({}, document.title, url);
  }
}

/**
 * 将 rem 转换为 px（基于当前根元素字体大小）
 * @param {number} rem - rem 值
 * @returns {number} px 值
 */
export function remToPx(rem) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    // SSR 环境，返回基于默认 16px 的计算值
    return rem * 16;
  }
  const rootFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
  return rem * rootFontSize;
}

/**
 * 获取 Cookie 值
 * @param {string} name - Cookie 名称
 * @returns {string|null} Cookie 值，如果不存在则返回 null
 */
export function getCookieValue(name) {
  const cookies = document.cookie.split(';');
  for (let i = 0; i < cookies.length; i++) {
    const cookie = cookies[i].trim();
    if (cookie.startsWith(`${name}=`)) {
      return cookie.substring(name.length + 1);
    }
  }
  return null;
}

/**
 * 将 API 错误消息转换为用户友好的提示
 * @param {string} errorMsg - 错误消息代码或消息
 * @param {Function} t - i18n 翻译函数
 * @returns {string} 用户友好的错误消息
 */
export function formatApiErrorMessage(errorMsg, t) {
  if (!errorMsg) {
    return t('ERR.UNKNOWN', { default: 'Unknown error, please try again later' });
  }
  
  // 错误消息映射表
  const errorMap = {
    'ERR_API_TIMEOUT': 'ERR.API_TIMEOUT',
    'ERR_CONNECTION_FAILED': 'ERR.CONNECTION_FAILED',
    'ERR_UNKNOW_NETWORKERROR': 'ERR.UNKNOW_NETWORKERROR',
    'ERR_NO_UID': 'ERR.NO_UID',
    'ERR_INVALID_EMAIL': 'ERR.INVALID_EMAIL',
    'ERR_PASSWORD_ERROR': 'ERR.PASSWORD_ERROR',
    'ERR_NO_MORE_CALLS': 'ERR.NO_MORE_CALLS',
    'ERR_NO_MORE_TOKEN': 'ERR.NO_MORE_TOKEN',
    'ERR_NO_MORE_DEVICE': 'ERR.NO_MORE_DEVICE',
    'ERR_VIP_ONLY': 'ERR.VIP_ONLY',
    'ERR_UNKNOWN_MODEL': 'ERR.UNKNOWN_MODEL',
    'ERR_NO_ACCESS': 'ERR.UNKNOWN',
    'ERR_CODE_ERROR': 'ERR.UNKNOWN',
    'wrong code': 'ERR.UNKNOWN',
    'NO_UID': 'ERR.NO_UID',
    'unknown error': 'ERR.UNKNOWN',
  };
  
  // 查找对应的语言包 key
  const i18nKey = errorMap[errorMsg];
  if (i18nKey) {
    return t(i18nKey, { default: errorMsg });
  }
  
  // 如果错误消息以 ERR_ 开头，尝试直接使用
  if (errorMsg.startsWith('ERR_')) {
    const key = errorMsg.replace('ERR_', 'ERR.');
    try {
      return t(key, { default: errorMsg });
    } catch {
      return t('ERR.UNKNOWN', { default: errorMsg });
    }
  }
  
  // 默认返回未知错误
  return t('ERR.UNKNOWN', { default: errorMsg });
}