<script setup>
import { computed } from 'vue';

const props = defineProps({
  inspectors: { type: Array, required: true },
  inspectorMissing: { type: Number, default: 0 },
  date: { type: String, default: '' },
});

const totalCount = computed(() =>
  props.inspectors.reduce((sum, p) => sum + (p.count || 0), 0)
);
</script>

<template>
  <aside class="aside">
    <div class="panel card">
      <div class="people-h">
        <span>已填写人员</span>
        <b>{{ inspectors.length }}</b>
      </div>
      <div class="people-sub">
        {{ date }}
        <template v-if="inspectors.length"> · 共 {{ totalCount }} 条记录</template>
      </div>

      <div v-if="!inspectors.length" class="people-empty">当天还没有人填写点检表</div>
      <ul v-else class="people-list">
        <li
          v-for="p in inspectors"
          :key="p.id"
          :title="(p.forms || []).join('、')"
        >
          <span class="pn">{{ p.name }}</span>
          <span class="pc">{{ p.count || 0 }} 条</span>
        </li>
      </ul>

      <div v-if="inspectorMissing" class="people-miss">
        另有 {{ inspectorMissing }} 条记录没填点检人
      </div>
    </div>
  </aside>
</template>

<style scoped>
.aside {
  position: sticky;
  top: 14px;
  max-height: calc(100vh - 28px);
  overflow-y: auto;
}

.aside .card {
  margin-top: 0;
}

@media (max-width: 880px) {
  .aside {
    position: static;
    order: 2;
    max-height: none;
    overflow: visible;
  }
}

.people-h {
  font-size: 13px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.people-h b {
  font-size: 17px;
  font-weight: 600;
  color: var(--brand);
  font-variant-numeric: tabular-nums;
}

.people-sub {
  font-size: 11px;
  color: var(--ink-3);
  margin-top: 3px;
}

.people-list {
  list-style: none;
  margin: 10px 0 0;
  padding: 0;
}

.people-list li {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 0;
  border-top: 1px solid var(--border);
  font-size: 13px;
}

.people-list li:first-child {
  border-top: 0;
}

.pn {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--ink);
}

.pc {
  font-size: 11px;
  color: var(--ink-2);
  flex: 0 0 auto;
  font-variant-numeric: tabular-nums;
}

.people-miss {
  font-size: 11px;
  color: var(--miss-ink);
  margin-top: 8px;
  line-height: 1.6;
}

.people-empty {
  font-size: 12px;
  color: var(--ink-3);
  padding: 14px 0 4px;
}
</style>
