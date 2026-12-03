import { API_BASE } from '../utils/env';
import request from '../utils/request';

export function fetchChart(params) {
  return request({
    url: '/chart',
    method: 'get',
    params: {
      date: params.date,
      end: params.end,
      days: params.days,
      force: params.force ? 1 : undefined,
    },
  });
}

export function fetchSummary(params) {
  return request({
    url: '/summary',
    method: 'get',
    params: {
      date: params.date,
      force: params.force ? 1 : undefined,
    },
  });
}

export function fetchDetail(params) {
  return request({
    url: '/detail',
    method: 'get',
    params: {
      form: params.form,
      date: params.date,
      unit: params.unit || '',
    },
  });
}

export function getConfigUrl() {
  return `${API_BASE}/config`;
}
