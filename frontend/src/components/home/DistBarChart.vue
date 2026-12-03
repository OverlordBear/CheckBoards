<script setup>
import { computed, ref } from 'vue';
import { useContainerWidth } from '../../composables/useContainerWidth';
import { hideTooltip, showTooltip } from '../../composables/useDetailDrawer';

const props = defineProps({
  forms: { type: Array, required: true },
  date: { type: String, default: '' },
});

const emit = defineEmits(['selectForm']);

const boxRef = ref(null);
const boxW = useContainerWidth(boxRef, 470);

const layout = computed(() => {
  const narrow = boxW.value < 420;
  const W = narrow ? Math.max(300, boxW.value) : 470;
  const rowH = narrow ? 38 : 34;
  const padTop = 4;
  const labelW = narrow ? 104 : 124;
  const rightW = narrow ? 84 : 104;
  const barMaxW = W - labelW - rightW;
  const barH = narrow ? 18 : 16;
  const barYOff = Math.floor((rowH - barH) / 2);
  const txtYOff = Math.round(rowH * 0.63);
  const fontLbl = narrow ? 11.5 : 12;
  const fontStat = narrow ? 10.5 : 11;

  const sorted = props.forms.slice().sort((a, b) => {
    const sa = (a.missing || 0) + (a.bad || 0) + (a.error ? 100 : 0);
    const sb = (b.missing || 0) + (b.bad || 0) + (b.error ? 100 : 0);
    if (sb !== sa) {
      return sb - sa;
    }
    return (b.bad || 0) - (a.bad || 0);
  });

  let maxUnits = 4;
  for (const f of sorted) {
    if ((f.required || 0) > maxUnits) {
      maxUnits = f.required;
    }
  }
  const unitW = barMaxW / maxUnits;
  const H = padTop + sorted.length * rowH + 6;

  const rows = sorted.map((f, i) => {
    const y = padTop + i * rowH;
    const req = f.required || 0;
    const miss = f.missing || 0;
    const bad = f.bad || 0;
    const trackW = Math.max(unitW, req * unitW);
    const barY = y + barYOff;
    const dividers = [];
    for (let g = 1; g < req; g++) {
      dividers.push(labelW + g * unitW);
    }
    const statusParts = [];
    if (miss > 0) {
      statusParts.push(`未检 ${miss}`);
    }
    if (bad > 0) {
      statusParts.push(`异常 ${bad}`);
    }
    const statusText = statusParts.length ? statusParts.join(' · ') : `正常 ${req}/${req}`;
    const statusColor = bad > 0 ? '#dc2626' : miss > 0 ? '#b45309' : '#16a34a';

    return {
      f,
      y,
      barY,
      trackW,
      missW: miss * unitW,
      badX: labelW + miss * unitW,
      badW: bad * unitW,
      dividers,
      statusText,
      statusBold: statusParts.length > 0,
      statusColor,
    };
  });

  return { W, H, rowH, labelW, barH, txtYOff, fontLbl, fontStat, rows };
});

function onRowMove(f, e) {
  if (f.error) {
    showTooltip(f.name, [`查询失败：${f.error}`], e);
  } else {
    showTooltip(`${f.name}（应检 ${f.required || 0} 格）`, [`未点检 ${f.missing || 0} 格 · 有异常 ${f.bad || 0} 格`], e);
  }
}
</script>

<template>
  <div class="panel card">
    <div class="card-head">
      <div>
        <div class="card-title">当日各表未点检与异常分布</div>
        <div class="card-sub">{{ date }} · 点击任意表单行可核对当日明细</div>
      </div>
      <div class="legend">
        <span><i class="dot miss"></i>未点检</span>
        <span><i class="dot bad"></i>有异常</span>
      </div>
    </div>

    <div ref="boxRef" class="svg-box" @mouseleave="hideTooltip">
      <div v-if="!forms.length" class="empty">没有可统计的点检表</div>
      <svg
        v-else
        :viewBox="`0 0 ${layout.W} ${layout.H}`"
        role="img"
        aria-label="当日各表未点检与异常分布"
      >
        <g
          v-for="row in layout.rows"
          :key="row.f.key"
          class="bar-row"
          @mousemove="onRowMove(row.f, $event)"
          @click="emit('selectForm', row.f)"
        >
          <rect
            class="row-bg"
            x="0"
            :y="row.y"
            :width="layout.W"
            :height="layout.rowH"
            rx="8"
            fill="transparent"
          />
          <text
            :x="layout.labelW - 10"
            :y="row.y + layout.txtYOff"
            text-anchor="end"
            :font-size="layout.fontLbl"
            fill="#18181b"
          >
            {{ row.f.name }}
          </text>

          <template v-if="row.f.error">
            <rect
              :x="layout.labelW"
              :y="row.barY"
              :width="row.trackW.toFixed(1)"
              :height="layout.barH"
              rx="4"
              fill="#fef2f2"
            />
            <text
              :x="layout.labelW + 8"
              :y="row.y + layout.txtYOff"
              :font-size="layout.fontStat"
              fill="#dc2626"
            >
              查询失败
            </text>
          </template>

          <template v-else>
            <rect
              :x="layout.labelW"
              :y="row.barY"
              :width="row.trackW.toFixed(1)"
              :height="layout.barH"
              rx="4"
              fill="#f4f4f5"
            />
            <rect
              v-if="row.missW > 0"
              :x="layout.labelW"
              :y="row.barY"
              :width="row.missW.toFixed(1)"
              :height="layout.barH"
              rx="3"
              fill="#f59e0b"
            />
            <rect
              v-if="row.badW > 0"
              :x="row.badX.toFixed(1)"
              :y="row.barY"
              :width="row.badW.toFixed(1)"
              :height="layout.barH"
              rx="3"
              fill="#dc2626"
            />
            <line
              v-for="(gx, gIdx) in row.dividers"
              :key="gIdx"
              :x1="gx.toFixed(1)"
              :y1="row.barY"
              :x2="gx.toFixed(1)"
              :y2="row.barY + layout.barH"
              stroke="#ffffff"
              stroke-width="1.4"
            />
            <text
              :x="(layout.labelW + row.trackW + 8).toFixed(1)"
              :y="row.y + layout.txtYOff"
              :font-size="layout.fontStat"
              :font-weight="row.statusBold ? '600' : '500'"
              :fill="row.statusColor"
            >
              {{ row.statusText }}
            </text>
          </template>
        </g>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.card {
  margin-top: 0;
}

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
  border-radius: 3px;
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

.bar-row {
  cursor: pointer;
}

.bar-row:hover .row-bg {
  fill: var(--surface-2);
}
</style>
