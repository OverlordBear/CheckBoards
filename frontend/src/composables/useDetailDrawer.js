import { reactive } from 'vue';
import { fetchDetail } from '../api/checkboard';
import { useRequestSeq } from './useRequestSeq';

const detailSeq = useRequestSeq();

export const drawerState = reactive({
  open: false,
  loading: false,
  error: '',
  title: '明细',
  date: '',
  limit: 500,
  pendingCount: 0,
  records: [],
  lightboxSrc: '',
});

export const tooltipState = reactive({
  visible: false,
  title: '',
  lines: [],
  x: 0,
  y: 0,
});

let lastTouchAt = 0;

export function markTouchStart() {
  lastTouchAt = Date.now();
}

export function isRecentTouch() {
  return Date.now() - lastTouchAt < 600;
}

export function showTooltip(title, lines, e) {
  if (isRecentTouch()) {
    return;
  }
  tooltipState.title = title;
  tooltipState.lines = lines;
  tooltipState.visible = true;
  tooltipState.x = e.clientX + 12;
  tooltipState.y = e.clientY - 12;
}

export function hideTooltip() {
  tooltipState.visible = false;
}

export async function openDetail(params) {
  hideTooltip();
  const seq = detailSeq.next();
  drawerState.open = true;
  drawerState.loading = true;
  drawerState.error = '';
  drawerState.title = params.title || params.form;
  drawerState.date = params.date;
  drawerState.records = [];
  drawerState.pendingCount = 0;

  try {
    const res = await fetchDetail({
      form: params.form,
      date: params.date,
      unit: params.unit || '',
    });
    if (!detailSeq.isCurrent(seq)) {
      return;
    }
    drawerState.date = res.date;
    drawerState.limit = res.limit || 500;
    drawerState.pendingCount = (res.pendingItems || []).length;
    drawerState.records = res.records || [];
  } catch (err) {
    if (!detailSeq.isCurrent(seq)) {
      return;
    }
    drawerState.error = err instanceof Error ? err.message : String(err);
  } finally {
    if (detailSeq.isCurrent(seq)) {
      drawerState.loading = false;
    }
  }
}

export function closeDetail() {
  detailSeq.invalidate();
  drawerState.open = false;
  drawerState.lightboxSrc = '';
}

export function openLightbox(src) {
  drawerState.lightboxSrc = src;
}

export function closeLightbox() {
  drawerState.lightboxSrc = '';
}
