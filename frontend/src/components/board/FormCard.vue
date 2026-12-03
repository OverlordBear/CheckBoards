<script setup>
import { computed } from 'vue';

const props = defineProps({
  form: { type: Object, required: true },
});

const emit = defineEmits(['openUnit', 'openAll']);

const pill = computed(() => {
  const f = props.form;
  const req = f.required || 0;
  const done = f.done || 0;
  if (f.recordOnly) {
    return done > 0 ? { cls: 'ok', text: '已记录' } : { cls: 'none', text: '未记录' };
  }
  if (req > 0 && done >= req) {
    if ((f.bad || 0) > 0) {
      return { cls: 'bad', text: '已检齐 · 有异常' };
    }
    if ((f.off || 0) > 0 && f.off >= done) {
      return { cls: 'off', text: f.offLabel || '未开线' };
    }
    return { cls: 'ok', text: '已检齐' };
  }
  if (done > 0) {
    return { cls: 'warn', text: `差 ${req - done} 格` };
  }
  return { cls: 'none', text: '未检' };
});

function chipClass(c) {
  if (!c.done) {
    return 'miss';
  }
  if (c.bad) {
    return 'bad';
  }
  if (c.empty) {
    return 'res-empty';
  }
  if (c.off) {
    return 'off';
  }
  return '';
}

function chipTail(c) {
  if (!c.done) {
    return '';
  }
  const parts = [];
  if (c.off) {
    parts.push(c.offLabel || '未开线');
  }
  if (c.count > 1) {
    parts.push(`×${c.count}`);
  }
  return parts.join(' ');
}

const footBits = computed(() => {
  const f = props.form;
  const bits = [];
  if (f.records) {
    bits.push({ text: `记录 ${f.records} 条` });
  }
  if (f.off) {
    bits.push({ text: `${f.offLabel || '未开线'} ${f.off} 格` });
  }
  if (f.late) {
    bits.push({ text: `补录 ${f.late} 格` });
  }
  if (f.orphan) {
    bits.push({ text: `未登记编号 ${f.orphan} 条`, warn: true });
  }
  if (f.empty) {
    bits.push({ text: `结果未填 ${f.empty} 格`, warn: true });
  }
  return bits;
});
</script>

<template>
  <div v-if="form.error" class="panel card">
    <div class="card-top">
      <span class="name">{{ form.name }}</span>
      <span class="pill bad">查询失败</span>
    </div>
    <div class="foot err-foot">{{ form.error }}</div>
  </div>

  <div v-else class="panel card">
    <div class="card-top">
      <span class="name">{{ form.name }}</span>
      <span class="pill" :class="pill.cls">{{ pill.text }}</span>
    </div>

    <div v-if="form.cells?.length" class="chips">
      <template v-for="c in form.cells" :key="c.code">
        <button
          v-if="c.done"
          type="button"
          class="chip"
          :class="chipClass(c)"
          @click="emit('openUnit', c.code, c.label)"
        >
          <i></i>
          <span>{{ c.label }}</span>
          <em v-if="chipTail(c)">{{ chipTail(c) }}</em>
        </button>
        <span v-else class="chip miss">
          <i></i>
          <span>{{ c.label }}</span>
        </span>
      </template>
    </div>

    <div class="foot-row">
      <span class="foot">
        <template v-for="(bit, idx) in footBits" :key="idx">
          <span v-if="idx > 0"> · </span>
          <span :class="{ warn: bit.warn }">{{ bit.text }}</span>
        </template>
      </span>
      <button type="button" class="allbtn" @click="emit('openAll')">
        查看全部数据
        <em v-if="form.records">{{ form.records }}</em>
      </button>
    </div>
  </div>
</template>

<style scoped>
.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.name {
  font-size: 15px;
  font-weight: 600;
  color: var(--ink);
}

.pill {
  font-size: 11px;
  padding: 2px 9px;
  border-radius: 999px;
  white-space: nowrap;
  font-weight: 500;
  border: 1px solid transparent;
}

.pill.ok {
  background: var(--ok-bg);
  border-color: var(--ok-border);
  color: var(--ok-ink);
}

.pill.none {
  background: var(--surface-2);
  border-color: var(--border);
  color: var(--ink-3);
}

.pill.warn {
  background: var(--miss-bg);
  border-color: var(--miss-border);
  color: var(--miss-ink);
}

.pill.bad {
  background: var(--bad-bg);
  border-color: var(--bad-border);
  color: var(--bad-ink);
}

.pill.off {
  background: var(--surface-2);
  border-color: var(--border);
  color: var(--ink-2);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.chip {
  border: 1px solid var(--border);
  background: var(--surface-2);
  border-radius: var(--radius-sm);
  padding: 6px 11px;
  font-size: 12px;
  color: var(--ink);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: inherit;
  line-height: 18px;
  transition: background 0.14s ease, border-color 0.14s ease;
}

button.chip:hover {
  background: #ececef;
  border-color: var(--border-strong);
}

.chip i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  display: inline-block;
}

.chip.miss {
  border-style: dashed;
  border-color: var(--border-strong);
  color: var(--ink-3);
  background: var(--surface);
  cursor: default;
}

.chip.miss i {
  background: #a1a1aa;
}

.chip.bad {
  background: var(--bad-bg);
  border-color: var(--bad-border);
  color: var(--bad-ink);
}

.chip.bad i {
  background: var(--bad);
}

.chip.res-empty {
  background: var(--miss-bg);
  border-color: var(--miss-border);
  color: var(--miss-ink);
}

.chip.res-empty i {
  background: var(--miss);
}

.chip.off {
  background: var(--surface-2);
  border-color: var(--border);
  color: var(--ink-2);
}

.chip.off i {
  background: #a1a1aa;
}

.chip em {
  font-style: normal;
  color: var(--ink-3);
  font-size: 11px;
}

.foot-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px 8px;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid var(--border);
}

.foot {
  font-size: 11px;
  color: var(--ink-3);
  min-width: 0;
  flex: 1 1 auto;
}

.err-foot {
  color: var(--bad-ink);
  margin-top: 8px;
}

.foot .warn {
  color: var(--miss-ink);
}

.allbtn {
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: var(--radius-sm);
  padding: 5px 10px;
  font-size: 11px;
  font-weight: 500;
  color: var(--ink);
  cursor: pointer;
  font-family: inherit;
  white-space: nowrap;
  transition: background 0.14s ease, border-color 0.14s ease;
}

.allbtn:hover {
  background: var(--surface-2);
  border-color: var(--border-strong);
}

.allbtn em {
  font-style: normal;
  color: var(--ink-3);
  margin-left: 4px;
}
</style>
