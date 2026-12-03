function pad(n) {
  return n < 10 ? `0${n}` : `${n}`;
}

export function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function nowTimeStr() {
  const d = new Date();
  return `刷新于 ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function normalizeDateParam(raw) {
  if (typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) {
    return raw.trim();
  }
  const m = (window.location.search || '').match(/[?&]date=(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : todayStr();
}
