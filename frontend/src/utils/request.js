import axios from 'axios';
import { API_BASE } from './env';

function parseJsonBody(raw) {
  if (raw && typeof raw === 'object') {
    return raw;
  }
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch {
      return null;
    }
  }
  return null;
}

const service = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  withCredentials: true,
  headers: {
    'X-Requested-With': 'XMLHttpRequest',
    Accept: 'application/json',
  },
});

// 请求拦截器：GET 请求附加时间戳防缓存
service.interceptors.request.use(
  (config) => {
    if ((config.method || 'get').toLowerCase() === 'get') {
      config.params = {
        ...config.params,
        _t: Date.now(),
      };
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截器：统一校验登录拦截 / 业务状态码 / HTTP 异常
service.interceptors.response.use(
  (response) => {
    const data = parseJsonBody(response.data);
    if (!data) {
      return Promise.reject(
        new Error(`接口异常：HTTP ${response.status}，返回内容不是 JSON，可能登录已失效或被网关拦截`)
      );
    }
    if (data.success === false) {
      return Promise.reject(new Error(data.error || '未知错误'));
    }
    return data;
  },
  (error) => {
    const res = error.response;
    if (res) {
      const body = parseJsonBody(res.data);
      if (body && body.error) {
        return Promise.reject(new Error(body.error));
      }
      return Promise.reject(new Error(`接口异常：HTTP ${res.status}`));
    }
    if (error.code === 'ECONNABORTED' || String(error.message || '').includes('timeout')) {
      return Promise.reject(new Error('请求超时，请检查网络后重试'));
    }
    return Promise.reject(new Error(error.message || '网络异常'));
  }
);

export default service;
