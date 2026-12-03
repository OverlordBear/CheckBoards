/**
 * 解析部署上下文路径（例如 "/ec" 或 ""）。
 * 兼容 /spa/checkboard/、/ec/spa/checkboard/、/checkboard/、/api/checkboard/。
 */
export function resolveCtxPath(pathname = window.location.pathname) {
  for (const marker of ['/spa/', '/checkboard/', '/api/']) {
    const idx = pathname.indexOf(marker);
    if (idx > 0) {
      return pathname.substring(0, idx);
    }
    if (idx === 0) {
      return '';
    }
  }
  return '';
}

export const CTX_PATH = resolveCtxPath();
export const API_BASE = `${CTX_PATH}/api/checkboard`;

/** 把配置模板中的 {ctx} 替换为当前部署上下文前缀。 */
export function resolveCtx(url) {
  return String(url ?? '').replace(/\{ctx\}/g, CTX_PATH);
}
