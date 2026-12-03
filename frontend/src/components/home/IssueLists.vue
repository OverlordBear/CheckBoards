<script setup>
import { computed } from 'vue';

const props = defineProps({
  forms: { type: Array, required: true },
  total: { type: Object, required: true },
});

const emit = defineEmits(['openUnit']);

const errForms = computed(() => props.forms.filter((f) => Boolean(f.error)));

const badItems = computed(() => {
  const list = [];
  for (const f of props.forms) {
    if (f.error) {
      continue;
    }
    for (const u of f.badUnits || []) {
      list.push({
        formKey: f.key,
        formName: f.name,
        code: u.code,
        label: u.label,
        last: u.last,
        badRecords: u.badRecords,
      });
    }
  }
  return list;
});

const missItems = computed(() => {
  const list = [];
  for (const f of props.forms) {
    if (f.error) {
      continue;
    }
    for (const u of f.missingUnits || []) {
      list.push({
        formKey: f.key,
        formName: f.name,
        code: u.code,
        label: u.label,
        quota: Boolean(f.quotaUnit),
      });
    }
  }
  return list;
});

function badMeta(it) {
  const bits = [];
  if (it.last) {
    bits.push(`最晚 ${it.last}`);
  }
  if (it.badRecords) {
    bits.push(`异常记录 ${it.badRecords} 条`);
  }
  return bits.join(' · ') || '存在异常项';
}
</script>

<template>
  <div class="issues">
    <div class="panel card">
      <div class="card-head">
        <div class="card-title">有异常设备 / 机台</div>
        <span class="badge" :class="total.bad ? 'bad' : 'ok'">{{ total.bad }} 格</span>
      </div>

      <div v-if="!badItems.length && !errForms.length" class="calm">当天无异常设备 / 机台</div>
      <ul v-else class="issue-list">
        <li v-for="f in errForms" :key="f.key" class="issue-item">
          <div class="issue-main">
            <div class="issue-name">{{ f.name }}</div>
            <div class="issue-meta err-text">查询失败：{{ f.error }}</div>
          </div>
        </li>

        <li
          v-for="it in badItems"
          :key="`${it.formKey}:${it.code}`"
          class="issue-item click"
          @click="
            emit('openUnit', {
              form: it.formKey,
              unit: it.code,
              title: `${it.formName} · ${it.label}`,
            })
          "
        >
          <div class="issue-main">
            <div class="issue-name">{{ it.formName }} · {{ it.label }}</div>
            <div class="issue-meta">{{ badMeta(it) }}</div>
          </div>
          <span class="issue-act bad">查看异常明细 ›</span>
        </li>
      </ul>
    </div>

    <div class="panel card">
      <div class="card-head">
        <div class="card-title">未点检设备 / 机台</div>
        <span class="badge" :class="total.missing ? 'miss' : 'ok'">{{ total.missing }} 格</span>
      </div>

      <div v-if="!missItems.length" class="calm">当天应检设备已全部完成点检</div>
      <ul v-else class="issue-list">
        <li
          v-for="it in missItems"
          :key="`${it.formKey}:${it.code}`"
          class="issue-item click"
          @click="
            emit('openUnit', {
              form: it.formKey,
              unit: '',
              title: `${it.formName} · 当日全部记录`,
            })
          "
        >
          <div class="issue-main">
            <div class="issue-name">{{ it.formName }} · {{ it.label }}</div>
            <div class="issue-meta">
              {{
                it.quota
                  ? '点击可核对当天视觉设备提交记录（含开机/换线/交班）'
                  : '当天尚未查询到该单位的匹配记录'
              }}
            </div>
          </div>
          <span class="issue-act">核对该表记录 ›</span>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.issues {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 12px;
}

.issues .card {
  margin-top: 0;
}

@media (max-width: 820px) {
  .issues {
    grid-template-columns: 1fr;
  }
}

.badge {
  font-size: 11px;
  padding: 2px 9px;
  border-radius: 999px;
  font-weight: 600;
  border: 1px solid transparent;
}

.badge.bad {
  background: var(--bad-bg);
  border-color: var(--bad-border);
  color: var(--bad-ink);
}

.badge.miss {
  background: var(--miss-bg);
  border-color: var(--miss-border);
  color: var(--miss-ink);
}

.badge.ok {
  background: var(--ok-bg);
  border-color: var(--ok-border);
  color: var(--ok-ink);
}

.issue-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.issue-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 8px;
  min-height: 44px;
  border-top: 1px solid var(--border);
  border-radius: var(--radius-sm);
  transition: background 0.14s ease;
}

.issue-item:first-child {
  border-top: 0;
}

.issue-item.click {
  cursor: pointer;
}

.issue-item.click:hover {
  background: var(--surface-2);
}

.issue-main {
  min-width: 0;
  flex: 1;
}

.issue-name {
  font-size: 13px;
  font-weight: 500;
  color: var(--ink);
  word-break: break-word;
}

.issue-meta {
  font-size: 11px;
  color: var(--ink-2);
  margin-top: 2px;
}

.err-text {
  color: var(--bad-ink);
}

.issue-act {
  font-size: 12px;
  color: var(--accent);
  white-space: nowrap;
  flex: 0 0 auto;
  font-weight: 500;
}

.issue-act.bad {
  color: var(--bad-ink);
}
</style>
