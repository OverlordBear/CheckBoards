<script setup>
import { computed, ref } from 'vue';
import { hideTooltip, showTooltip } from '../../composables/useDetailDrawer';

const PALETTE = ['#dc2626', '#f59e0b', '#18181b', '#2563eb', '#475569', '#0d9488', '#6366f1', '#94a3b8'];

const props = defineProps({
  forms: { type: Array, required: true },
  days: { type: Number, required: true },
  mode: { type: String, default: 'all' },
});

const emit = defineEmits(['update:mode', 'selectForm']);

const activeIdx = ref(-1);

const modeName = computed(() =>
  props.mode === 'missing' ? '未点检' : props.mode === 'bad' ? '异常' : '问题'
);

function donutArc(cx, cy, ro, ri, a0, a1) {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const x1 = cx + ro * Math.cos(a0);
  const y1 = cy + ro * Math.sin(a0);
  const x2 = cx + ro * Math.cos(a1);
  const y2 = cy + ro * Math.sin(a1);
  const x3 = cx + ri * Math.cos(a1);
  const y3 = cy + ri * Math.sin(a1);
  const x4 = cx + ri * Math.cos(a0);
  const y4 = cy + ri * Math.sin(a0);
  return (
    `M${x1.toFixed(2)} ${y1.toFixed(2)} ` +
    `A${ro} ${ro} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} ` +
    `L${x3.toFixed(2)} ${y3.toFixed(2)} ` +
    `A${ri} ${ri} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)} Z`
  );
}

const chartData = computed(() => {
  const raw = props.forms
    .map((f) => {
      const value =
        props.mode === 'missing'
          ? f.periodMissing || 0
          : props.mode === 'bad'
            ? f.periodBad || 0
            : f.periodIssues || 0;
      return {
        key: f.key,
        name: f.name,
        value,
        missing: f.periodMissing || 0,
        bad: f.periodBad || 0,
      };
    })
    .filter((x) => x.value > 0)
    .sort((a, b) => b.value - a.value);

  const total = raw.reduce((sum, item) => sum + item.value, 0);
  const cx = 93;
  const cy = 93;
  const ro = 78;
  const ri = 48;

  const slices = [];
  if (raw.length === 1) {
    const only = raw[0];
    slices.push({
      ...only,
      color: PALETTE[0],
      pct: '100%',
    });
  } else if (raw.length > 1 && total > 0) {
    let angle = -Math.PI / 2;
    raw.forEach((it, idx) => {
      const frac = it.value / total;
      const pct = `${(frac * 100).toFixed(frac * 100 >= 10 ? 0 : 1)}%`;
      const sweep = frac * Math.PI * 2;
      const gap = Math.min(0.032, sweep * 0.25);
      const a0 = angle + gap / 2;
      const a1 = angle + sweep - gap / 2;
      angle += sweep;
      slices.push({
        ...it,
        color: PALETTE[idx % PALETTE.length],
        pct,
        path: donutArc(cx, cy, ro, ri, a0, a1),
      });
    });
  }

  return { total, cx, cy, ro, ri, slices };
});

function onHover(idx, it, e) {
  activeIdx.value = idx;
  showTooltip(
    `${it.name}（占比 ${it.pct}）`,
    [`未点检 ${it.missing} 格次 · 有异常 ${it.bad} 格次`],
    e
  );
}

function onLeave() {
  activeIdx.value = -1;
  hideTooltip();
}
</script>

<template>
  <div class="panel card">
    <div class="card-head">
      <div>
        <div class="card-title">近 {{ days }} 天各表{{ modeName }}贡献占比</div>
        <div class="card-sub">点击扇区或表名可查看该表当日记录</div>
      </div>
      <div class="seg sm">
        <button
          type="button"
          :class="{ on: mode === 'all' }"
          @click="emit('update:mode', 'all')"
        >
          全部问题
        </button>
        <button
          type="button"
          :class="{ on: mode === 'missing' }"
          @click="emit('update:mode', 'missing')"
        >
          仅未点检
        </button>
        <button
          type="button"
          :class="{ on: mode === 'bad' }"
          @click="emit('update:mode', 'bad')"
        >
          仅异常
        </button>
      </div>
    </div>

    <div class="pie-wrap" @mouseleave="onLeave">
      <div class="pie-svg-box">
        <svg viewBox="0 0 186 186" role="img" aria-label="周期问题占比饼状图">
          <template v-if="!chartData.total">
            <circle
              :cx="chartData.cx"
              :cy="chartData.cy"
              :r="(chartData.ro + chartData.ri) / 2"
              fill="none"
              stroke="#bbf7d0"
              :stroke-width="chartData.ro - chartData.ri"
            />
            <text
              :x="chartData.cx"
              :y="chartData.cy - 2"
              text-anchor="middle"
              font-size="22"
              font-weight="600"
              fill="#16a34a"
            >
              0
            </text>
            <text
              :x="chartData.cx"
              :y="chartData.cy + 16"
              text-anchor="middle"
              font-size="11"
              fill="#52525b"
            >
              无{{ modeName }}
            </text>
          </template>

          <template v-else>
            <circle
              v-if="chartData.slices.length === 1"
              class="pie-slice"
              :cx="chartData.cx"
              :cy="chartData.cy"
              :r="(chartData.ro + chartData.ri) / 2"
              fill="none"
              :stroke="chartData.slices[0].color"
              :stroke-width="chartData.ro - chartData.ri"
              @mousemove="onHover(0, chartData.slices[0], $event)"
              @click="emit('selectForm', chartData.slices[0].key, chartData.slices[0].name)"
            />
            <template v-else>
              <path
                v-for="(it, idx) in chartData.slices"
                :key="it.key"
                class="pie-slice"
                :d="it.path"
                :fill="it.color"
                :style="{ opacity: activeIdx < 0 || activeIdx === idx ? 1 : 0.32 }"
                @mousemove="onHover(idx, it, $event)"
                @click="emit('selectForm', it.key, it.name)"
              />
            </template>

            <text
              :x="chartData.cx"
              :y="chartData.cy - 2"
              text-anchor="middle"
              font-size="22"
              font-weight="600"
              fill="#18181b"
            >
              {{ chartData.total }}
            </text>
            <text
              :x="chartData.cx"
              :y="chartData.cy + 16"
              text-anchor="middle"
              font-size="11"
              fill="#71717a"
            >
              近{{ days }}天累计格次
            </text>
          </template>
        </svg>
      </div>

      <div v-if="!chartData.total" class="calm" style="width: 100%">
        近 {{ days }} 天未发现{{ modeName }}记录
      </div>

      <ul v-else class="pie-legend">
        <li
          v-for="(it, idx) in chartData.slices"
          :key="it.key"
          :class="{ active: activeIdx === idx }"
          :style="{ opacity: activeIdx < 0 || activeIdx === idx ? 1 : 0.45 }"
          @mousemove="onHover(idx, it, $event)"
          @click="emit('selectForm', it.key, it.name)"
        >
          <span class="pie-leg-l">
            <i class="pie-swatch" :style="{ background: it.color }"></i>
            <span class="pie-name">{{ it.name }}</span>
          </span>
          <span class="pie-val">{{ it.value }} 格 · {{ it.pct }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.card {
  margin-top: 0;
}

.pie-wrap {
  display: grid;
  grid-template-columns: 186px minmax(0, 1fr);
  gap: 14px;
  align-items: center;
}

.pie-svg-box {
  width: 186px;
  height: 186px;
  flex: 0 0 auto;
}

.pie-svg-box svg {
  width: 100%;
  height: 100%;
  display: block;
  overflow: visible;
}

.pie-slice {
  cursor: pointer;
  transition: opacity 0.16s ease;
}

.pie-legend {
  list-style: none;
  margin: 0;
  padding: 0;
}

.pie-legend li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 8px;
  border-radius: 9px;
  font-size: 12px;
  cursor: pointer;
  transition: background 0.14s ease, opacity 0.16s ease;
}

.pie-legend li:hover,
.pie-legend li.active {
  background: var(--surface-2);
}

.pie-leg-l {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.pie-swatch {
  width: 9px;
  height: 9px;
  border-radius: 3px;
  flex: 0 0 auto;
}

.pie-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--ink);
}

.pie-val {
  font-size: 11px;
  color: var(--ink-2);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

@media (max-width: 520px) {
  .pie-wrap {
    grid-template-columns: 1fr;
    justify-items: center;
    gap: 10px;
  }
  .pie-svg-box {
    width: 168px;
    height: 168px;
  }
  .pie-legend {
    width: 100%;
  }
  .pie-legend li {
    padding: 7px 8px;
    min-height: 36px;
  }
}
</style>
