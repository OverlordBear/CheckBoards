<script setup>
import { ref } from 'vue';
import { closeDetail, drawerState, openLightbox } from '../composables/useDetailDrawer';
import { resolveCtx } from '../utils/env';

const brokenUrls = ref({});

function resultText(r) {
  const results = r.results || [];
  if (results.length > 1) {
    return results.map((x) => `${x.label}：${x.valueLabel || '未填'}`).join(' · ');
  }
  if (results.length === 1) {
    return results[0].valueLabel || '结果未填';
  }
  return r.resultLabel || '';
}

function recordParts(r) {
  const parts = [];
  if (r.unitLabel) {
    parts.push({ text: r.unitLabel });
  }
  if (r.orphan) {
    parts.push({ text: '未登记编号', tagClass: 'tag warn' });
  }
  if (r.off) {
    parts.push({ text: r.offLabel || '未开线', tagClass: 'tag off' });
  } else {
    const rt = resultText(r);
    if (rt) {
      parts.push({ text: rt });
    } else if (r.empty) {
      parts.push({ text: '结果未填' });
    }
  }
  if (r.late) {
    parts.push({ text: '补录', tagClass: 'tag late' });
  }
  if (r.createdDate) {
    parts.push({ text: `创建 ${r.createdDate}` });
  }
  return parts;
}

function fallbackAbnormalNote(r) {
  if (r.itemTotal > 0) {
    return '总结果为异常，但未发现具体异常项（明细可能未填）';
  }
  if (drawerState.pendingCount > 0) {
    return `点检项字段待配置（${drawerState.pendingCount} 项），暂时看不到具体哪一项`;
  }
  return '总结果为异常';
}

function resolvePicList(list) {
  return (list || []).map((u) => resolveCtx(u)).filter(Boolean);
}

function markBroken(src) {
  brokenUrls.value = { ...brokenUrls.value, [src]: true };
}
</script>

<template>
  <div v-if="drawerState.open" class="sheet">
    <div class="sheet-bar">
      <button type="button" class="back" aria-label="返回" @click="closeDetail">‹</button>
      <span class="sheet-title">{{ drawerState.title }}</span>
    </div>

    <div class="wrap">
      <div v-if="drawerState.loading" class="empty">加载中…</div>
      <div v-else-if="drawerState.error" class="empty">{{ drawerState.error }}</div>
      <template v-else>
        <div class="hint">
          {{ drawerState.date }} · 共 {{ drawerState.records.length }} 条
          <template v-if="drawerState.records.length >= drawerState.limit">
            （只显示最近 {{ drawerState.limit }} 条）
          </template>
        </div>
        <div v-if="!drawerState.records.length" class="empty">当天没有记录</div>

        <div
          v-for="r in drawerState.records"
          :key="r.id"
          class="row"
          :class="{ bad: r.abnormal }"
        >
          <div class="row-top">
            <span>{{ r.inspector || '未知' }}</span>
            <span>{{ r.time || '' }}</span>
          </div>

          <div class="row-sub">
            <template v-if="recordParts(r).length">
              <template v-for="(p, idx) in recordParts(r)" :key="idx">
                <span v-if="idx > 0"> · </span>
                <span v-if="p.tagClass" :class="p.tagClass">{{ p.text }}</span>
                <template v-else>{{ p.text }}</template>
              </template>
            </template>
            <template v-else>—</template>
          </div>

          <div v-if="!r.off && r.abnormalItems.length" class="items">
            <div class="items-t">
              异常项 {{ r.abnormalItems.length }}
              <template v-if="r.itemTotal"> / {{ r.itemTotal }}</template>
            </div>
            <div v-for="(it, iIdx) in r.abnormalItems" :key="iIdx" class="item">
              <div class="item-row">
                <span class="item-l">{{ it.label }}</span>
                <span class="item-v">{{ it.count && it.value ? `× ${it.value}` : '×' }}</span>
              </div>
              <div v-if="it.remark" class="item-note">
                {{ it.remarkLabel || '备注' }}：{{ it.remark }}
              </div>
              <div v-if="resolvePicList(it.images).length" class="pics">
                <img
                  v-for="(src, pIdx) in resolvePicList(it.images)"
                  :key="pIdx"
                  class="thumb"
                  :class="{ broken: brokenUrls[src] }"
                  :src="src"
                  alt="图片加载失败"
                  loading="lazy"
                  @click="openLightbox(src)"
                  @error="markBroken(src)"
                />
              </div>
            </div>
          </div>

          <div v-else-if="!r.off && r.abnormal" class="items">
            <div class="items-t">{{ fallbackAbnormalNote(r) }}</div>
          </div>

          <div v-if="resolvePicList(r.images).length" class="pics">
            <img
              v-for="(src, pIdx) in resolvePicList(r.images)"
              :key="pIdx"
              class="thumb"
              :class="{ broken: brokenUrls[src] }"
              :src="src"
              alt="图片加载失败"
              loading="lazy"
              @click="openLightbox(src)"
              @error="markBroken(src)"
            />
          </div>

          <a v-if="r.url" class="open" :href="resolveCtx(r.url)">打开原单 ›</a>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.sheet {
  position: fixed;
  inset: 0;
  background: var(--bg);
  overflow-y: auto;
  z-index: 15;
}

.sheet-bar {
  position: sticky;
  top: 0;
  z-index: 2;
  background: var(--surface);
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 10px;
  border-bottom: 1px solid var(--border);
}

.back {
  font-size: 22px;
  line-height: 1;
  color: var(--ink);
  min-width: 36px;
  min-height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  background: none;
  border: 0;
  cursor: pointer;
}

.sheet-title {
  font-size: 16px;
  font-weight: 600;
}

.sheet .wrap {
  max-width: 760px;
}

.hint {
  font-size: 11px;
  color: var(--ink-3);
  margin: 2px 2px 8px;
}

.row {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 12px 14px;
  margin-top: 8px;
}

.row.bad {
  background: var(--bad-bg);
  border-color: var(--bad-border);
}

.row-top {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 500;
}

.row-sub {
  font-size: 11px;
  color: var(--ink-2);
  margin-top: 4px;
}

.row.bad .row-sub {
  color: var(--bad-ink);
}

.tag {
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 6px;
  background: var(--surface-2);
  color: var(--ink-2);
}

.tag.late {
  background: var(--miss-bg);
  color: var(--miss-ink);
}

.tag.off {
  background: var(--surface-2);
  color: var(--ink-2);
}

.tag.warn {
  background: var(--miss-bg);
  color: var(--miss-ink);
}

.items {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--border);
}

.items-t {
  font-size: 11px;
  color: var(--bad-ink);
  margin-bottom: 2px;
  font-weight: 500;
}

.item {
  padding: 3px 0;
}

.item-row {
  display: flex;
  gap: 8px;
  font-size: 12px;
}

.item-l {
  flex: 1;
  color: var(--ink);
}

.item-v {
  color: var(--bad-ink);
  font-weight: 600;
}

.item-note {
  font-size: 11px;
  color: var(--ink-2);
  margin-top: 2px;
  line-height: 1.6;
  white-space: pre-wrap;
}

.pics {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}

.thumb {
  width: 64px;
  height: 64px;
  object-fit: cover;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface-2);
  cursor: zoom-in;
}

.thumb.broken {
  background: var(--bad-bg);
  border-color: var(--bad-border);
}

a.open {
  display: inline-block;
  margin-top: 6px;
  font-size: 12px;
  color: var(--accent);
  text-decoration: none;
}
</style>
