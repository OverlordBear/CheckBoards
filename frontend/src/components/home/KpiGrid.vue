<script setup>
import { computed } from 'vue';

const props = defineProps({
  total: { type: Object, required: true },
  date: { type: String, default: '' },
  startDate: { type: String, default: '' },
  endDate: { type: String, default: '' },
});

const emit = defineEmits(['resetFocus']);

const missPct = computed(() =>
  props.total.required > 0 ? Math.round((props.total.missing * 100) / props.total.required) : 0
);

const issueCount = computed(
  () => props.total.issueUnits ?? props.total.missing + props.total.bad
);

const isCustomFocus = computed(
  () => Boolean(props.date && props.endDate && props.date !== props.endDate)
);
</script>

<template>
  <div class="kpis">
    <div class="panel kpi">
      <div class="kpi-t">
        <span>未点检格数</span>
        <i class="kpi-dot" style="background: #f59e0b"></i>
      </div>
      <div class="kpi-v" :class="total.missing > 0 ? 'tone-miss' : 'tone-ok'">
        {{ total.missing }}
      </div>
      <div class="kpi-s">
        {{ total.required > 0 ? `占应检 ${total.required} 格的 ${missPct}%` : '无应检格' }}
      </div>
    </div>

    <div class="panel kpi">
      <div class="kpi-t">
        <span>有异常格数</span>
        <i class="kpi-dot" style="background: #dc2626"></i>
      </div>
      <div class="kpi-v" :class="total.bad > 0 ? 'tone-bad' : 'tone-ok'">
        {{ total.bad }}
      </div>
      <div class="kpi-s">已检 {{ total.done }} 格中发现异常</div>
    </div>

    <div class="panel kpi">
      <div class="kpi-t">
        <span>问题格数合计</span>
        <i class="kpi-dot" :style="{ background: issueCount > 0 ? '#18181b' : '#16a34a' }"></i>
      </div>
      <div
        class="kpi-v"
        :class="issueCount > 0 ? (total.bad > 0 ? 'tone-bad' : 'tone-miss') : 'tone-ok'"
      >
        {{ issueCount }}
      </div>
      <div class="kpi-s">
        {{
          issueCount > 0
            ? `涉及 ${total.issueForms} / ${total.forms} 张点检表`
            : '当天设备已检且无异常'
        }}
      </div>
    </div>

    <div class="panel kpi">
      <div class="kpi-t">
        <span>当前统计日期</span>
        <i class="kpi-dot" style="background: #2563eb"></i>
      </div>
      <div class="kpi-v date-val">{{ date }}</div>
      <div class="kpi-s">
        <template v-if="isCustomFocus">
          在趋势图点选 ·
          <button type="button" class="reset-btn" @click="emit('resetFocus')">
            回到 {{ endDate }}
          </button>
        </template>
        <template v-else>区间 {{ startDate }} ~ {{ endDate }}</template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.kpis {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-top: 12px;
}

.kpi {
  padding: 14px 16px;
}

.kpi-t {
  font-size: 12px;
  color: var(--ink-2);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.kpi-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
}

.kpi-v {
  font-size: 27px;
  font-weight: 600;
  line-height: 1.2;
  margin-top: 6px;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}

.kpi-v.date-val {
  font-size: 19px;
  padding-top: 4px;
}

.kpi-s {
  font-size: 11px;
  color: var(--ink-3);
  margin-top: 5px;
}

.reset-btn {
  border: 0;
  background: none;
  padding: 0;
  font: inherit;
  color: var(--accent);
  cursor: pointer;
  font-weight: 500;
}

.tone-miss {
  color: var(--miss-ink);
}

.tone-bad {
  color: var(--bad-ink);
}

.tone-ok {
  color: var(--ok-ink);
}

@media (max-width: 780px) {
  .kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
  }
  .kpi {
    padding: 11px 12px;
  }
  .kpi-v {
    font-size: 23px;
  }
}
</style>
