<script setup>
import { computed, ref } from 'vue';
import { useContainerWidth } from '../../composables/useContainerWidth';
import { hideTooltip, showTooltip } from '../../composables/useDetailDrawer';

const props = defineProps({
  trend: { type: Array, required: true },
  focusDate: { type: String, default: '' },
  days: { type: Number, required: true },
});

const emit = defineEmits(['selectDate']);

const boxRef = ref(null);
const boxW = useContainerWidth(boxRef, 900);
const hoverDate = ref('');

const layout = computed(() => {
  const compact = boxW.value < 580;
  const W = compact ? Math.max(300, boxW.value) : 900;
  const H = compact ? 196 : 236;
  const padL = compact ? 26 : 36;
  const padR = compact ? 14 : 18;
  const padT = 24;
  const padB = compact ? 32 : 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const baseY = padT + plotH;
  const fontTick = compact ? 10 : 11;
  const fontVal = compact ? 9.5 : 10.5;

  let maxVal = 0;
  for (const d of props.trend) {
    if ((d.missing || 0) > maxVal) {
      maxVal = d.missing;
    }
    if ((d.bad || 0) > maxVal) {
      maxVal = d.bad;
    }
  }
  const yMax = Math.max(4, Math.ceil(maxVal / 4) * 4);
  const colW = props.trend.length ? plotW / props.trend.length : plotW;

  const gridLines = [0, 1, 2, 3, 4].map((t) => ({
    t,
    val: Math.round((yMax * t) / 4),
    y: baseY - (plotH * t) / 4,
  }));

  let focusIdx = -1;
  const pts = props.trend.map((d, i) => {
    const cx = padL + i * colW + colW / 2;
    const miss = d.missing || 0;
    const bad = d.bad || 0;
    const isFocus = d.date === props.focusDate;
    if (isFocus) {
      focusIdx = i;
    }
    const my = baseY - (miss / yMax) * plotH;
    const by = baseY - (bad / yMax) * plotH;
    return {
      d,
      i,
      cx,
      x0: padL + i * colW,
      miss,
      bad,
      my,
      by,
      isFocus,
    };
  });

  const enrichedPts = pts.map((p) => {
    const closePts = p.miss > 0 && p.bad > 0 && Math.abs(p.my - p.by) < 15;
    const showMissVal = p.miss > 0 && (!compact || pts.length <= 10 || p.isFocus || p.i % 2 === 0);
    const missLblY = closePts && p.my > p.by ? Math.min(baseY - 4, p.my + 15) : p.my - 8;
    const badLblY = closePts && p.by >= p.my ? Math.min(baseY - 4, p.by + 15) : p.by - 8;
    const nearFocus = focusIdx >= 0 && Math.abs(p.i - focusIdx) <= 1;
    const showLbl =
      !compact ||
      pts.length <= 8 ||
      p.isFocus ||
      (p.i === 0 && !nearFocus) ||
      (p.i === pts.length - 1 && !nearFocus) ||
      (p.i % 3 === 0 && !nearFocus);

    return {
      ...p,
      showMissVal,
      missLblY,
      badLblY,
      showLbl,
    };
  });

  let missLine = '';
  let missArea = '';
  let badLine = '';
  let badArea = '';
  if (enrichedPts.length >= 2) {
    missLine = enrichedPts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.cx.toFixed(1)} ${p.my.toFixed(1)}`)
      .join(' ');
    missArea =
      `${missLine} L${enrichedPts[enrichedPts.length - 1].cx.toFixed(1)} ${baseY.toFixed(1)} ` +
      `L${enrichedPts[0].cx.toFixed(1)} ${baseY.toFixed(1)} Z`;

    badLine = enrichedPts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.cx.toFixed(1)} ${p.by.toFixed(1)}`)
      .join(' ');
    badArea =
      `${badLine} L${enrichedPts[enrichedPts.length - 1].cx.toFixed(1)} ${baseY.toFixed(1)} ` +
      `L${enrichedPts[0].cx.toFixed(1)} ${baseY.toFixed(1)} Z`;
  }

  return {
    W,
    H,
    padL,
    padR,
    padT,
    plotH,
    baseY,
    colW,
    fontTick,
    fontVal,
    gridLines,
    pts: enrichedPts,
    missLine,
    missArea,
    badLine,
    badArea,
  };
});

function onColMove(d, e) {
  hoverDate.value = d.date;
  showTooltip(
    `${d.date}（${d.weekday || ''}）`,
    [`未点检 ${d.missing || 0} 格 · 有异常 ${d.bad || 0} 格（应检 ${d.required || 0}）`],
    e
  );
}

function onChartLeave() {
  hoverDate.value = '';
  hideTooltip();
}
</script>

<template>
  <div class="panel card">
    <div class="card-head">
      <div>
        <div class="card-title">近 {{ days }} 天未点检与异常趋势</div>
        <div class="card-sub">点击日期节点可切换当日分布与下方问题清单的统计日期</div>
      </div>
      <div class="legend">
        <span><i class="dot miss"></i>未点检</span>
        <span><i class="dot bad"></i>有异常</span>
      </div>
    </div>

    <div ref="boxRef" class="svg-box" @mouseleave="onChartLeave">
      <div v-if="!trend.length" class="empty">暂无趋势数据</div>
      <svg
        v-else
        :viewBox="`0 0 ${layout.W} ${layout.H}`"
        role="img"
        aria-label="近期未点检与异常趋势折线图"
      >
        <defs>
          <linearGradient id="gradMiss" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.14" />
            <stop offset="100%" stop-color="#f59e0b" stop-opacity="0" />
          </linearGradient>
          <linearGradient id="gradBad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#dc2626" stop-opacity="0.12" />
            <stop offset="100%" stop-color="#dc2626" stop-opacity="0" />
          </linearGradient>
        </defs>

        <g class="col-underlays" pointer-events="none">
          <template v-for="p in layout.pts" :key="`bg-${p.d.date}`">
            <rect
              v-if="hoverDate === p.d.date"
              :x="(p.cx - Math.min(20, layout.colW * 0.34)).toFixed(1)"
              :y="layout.padT - 6"
              :width="(Math.min(40, layout.colW * 0.68)).toFixed(1)"
              :height="layout.plotH + 10"
              rx="6"
              fill="rgba(24, 24, 27, 0.035)"
            />
            <line
              v-if="p.isFocus"
              :x1="p.cx.toFixed(1)"
              :y1="layout.padT - 2"
              :x2="p.cx.toFixed(1)"
              :y2="layout.baseY.toFixed(1)"
              stroke="rgba(37, 99, 235, 0.42)"
              stroke-width="1.2"
              stroke-dasharray="3,3"
            />
          </template>
        </g>

        <template v-for="gl in layout.gridLines" :key="gl.t">
          <line
            :x1="layout.padL"
            :y1="gl.y.toFixed(1)"
            :x2="layout.W - layout.padR"
            :y2="gl.y.toFixed(1)"
            :stroke="gl.t === 0 ? '#d4d4d8' : '#e4e4e7'"
            :stroke-dasharray="gl.t === 0 ? '' : '3,3'"
          />
          <text
            :x="layout.padL - 7"
            :y="(gl.y + 3.5).toFixed(1)"
            text-anchor="end"
            :font-size="layout.fontTick"
            fill="#71717a"
          >
            {{ gl.val }}
          </text>
        </template>

        <template v-if="layout.pts.length >= 2">
          <path :d="layout.missArea" fill="url(#gradMiss)" pointer-events="none" />
          <path :d="layout.badArea" fill="url(#gradBad)" pointer-events="none" />
          <path
            :d="layout.missLine"
            fill="none"
            stroke="#f59e0b"
            stroke-width="2.4"
            stroke-linecap="round"
            stroke-linejoin="round"
            pointer-events="none"
          />
          <path
            :d="layout.badLine"
            fill="none"
            stroke="#dc2626"
            stroke-width="2.4"
            stroke-linecap="round"
            stroke-linejoin="round"
            pointer-events="none"
          />
        </template>

        <g
          v-for="p in layout.pts"
          :key="p.d.date"
          class="trend-col"
          @mousemove="onColMove(p.d, $event)"
          @click="emit('selectDate', p.d.date)"
        >
          <rect
            :x="(p.x0 + 2).toFixed(1)"
            :y="layout.padT - 8"
            :width="Math.max(1, layout.colW - 4).toFixed(1)"
            :height="layout.plotH + 36"
            fill="transparent"
          />

          <template v-if="p.isFocus">
            <circle
              :cx="p.cx.toFixed(1)"
              :cy="p.my.toFixed(1)"
              r="8"
              fill="rgba(245, 158, 11, 0.18)"
            />
            <circle
              v-if="p.bad > 0 || p.miss !== p.bad"
              :cx="p.cx.toFixed(1)"
              :cy="p.by.toFixed(1)"
              r="8"
              fill="rgba(220, 38, 38, 0.16)"
            />
          </template>

          <circle
            :cx="p.cx.toFixed(1)"
            :cy="p.my.toFixed(1)"
            :r="p.isFocus ? 5 : 3.8"
            fill="#f59e0b"
            stroke="#fff"
            stroke-width="1.6"
          />
          <circle
            :cx="p.cx.toFixed(1)"
            :cy="p.by.toFixed(1)"
            :r="p.isFocus ? 5 : 3.8"
            fill="#dc2626"
            stroke="#fff"
            stroke-width="1.6"
          />

          <text
            v-if="p.showMissVal"
            :x="p.cx.toFixed(1)"
            :y="p.missLblY.toFixed(1)"
            text-anchor="middle"
            :font-size="layout.fontVal"
            font-weight="600"
            fill="#b45309"
          >
            {{ p.miss }}
          </text>
          <text
            v-if="p.bad > 0"
            :x="p.cx.toFixed(1)"
            :y="p.badLblY.toFixed(1)"
            text-anchor="middle"
            :font-size="layout.fontVal"
            font-weight="600"
            fill="#dc2626"
          >
            {{ p.bad }}
          </text>

          <text
            v-if="p.showLbl"
            :x="p.cx.toFixed(1)"
            :y="layout.baseY + 17"
            text-anchor="middle"
            :font-size="layout.fontTick"
            :font-weight="p.isFocus ? '600' : '400'"
            :fill="p.isFocus ? '#2563eb' : '#52525b'"
          >
            {{ p.d.label }}
          </text>
          <circle
            v-if="p.isFocus"
            :cx="p.cx.toFixed(1)"
            :cy="layout.baseY + 25"
            r="2.4"
            fill="#2563eb"
          />
        </g>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.legend {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  font-size: 11px;
  color: var(--ink-2);
}

.legend span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  display: inline-block;
}

.dot.miss {
  background: var(--miss);
}

.dot.bad {
  background: var(--bad);
}

.svg-box {
  position: relative;
  width: 100%;
}

.svg-box svg {
  width: 100%;
  height: auto;
  display: block;
  overflow: visible;
}

.trend-col {
  cursor: pointer;
}
</style>
