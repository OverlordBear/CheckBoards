<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { fetchChart, getConfigUrl } from '../api/checkboard';
import ConfigBanner from '../components/ConfigBanner.vue';
import DistBarChart from '../components/home/DistBarChart.vue';
import IssueLists from '../components/home/IssueLists.vue';
import IssuePieChart from '../components/home/IssuePieChart.vue';
import KpiGrid from '../components/home/KpiGrid.vue';
import TrendLineChart from '../components/home/TrendLineChart.vue';
import { hideTooltip, openDetail } from '../composables/useDetailDrawer';
import { useRequestSeq } from '../composables/useRequestSeq';
import { normalizeDateParam, todayStr } from '../utils/date';

const route = useRoute();
const router = useRouter();
const loadSeq = useRequestSeq();

const focusDate = ref(normalizeDateParam(route.query.date));
const windowEnd = ref(focusDate.value);
const days = ref(7);
const pieMode = ref('all');
const loading = ref(false);
const errorMsg = ref('');
const data = ref(null);

const configUrl = getConfigUrl();

const pageTitle = computed(() =>
  data.value ? `${data.value.title || '点检看板'} · 异常与未检概览` : '点检看板 · 异常与未检概览'
);

const subText = computed(() => {
  if (loading.value && !data.value) {
    return '加载中…';
  }
  if (errorMsg.value && !data.value) {
    return '加载失败';
  }
  if (!data.value) {
    return '加载中…';
  }
  const t = data.value.total;
  return `${data.value.date} · 统计 ${t.forms} 张点检表（共 ${t.required} 格，不含纯记录表） · 数据 ${
    data.value.generatedAt || ''
  }`;
});

async function load(force = false) {
  const seq = loadSeq.next();
  loading.value = true;
  hideTooltip();
  try {
    const res = await fetchChart({
      date: focusDate.value,
      end: windowEnd.value,
      days: days.value,
      force,
    });
    if (!loadSeq.isCurrent(seq)) {
      return;
    }
    errorMsg.value = '';
    data.value = res;
    focusDate.value = res.date || focusDate.value;
    windowEnd.value = res.endDate || windowEnd.value;
  } catch (err) {
    if (!loadSeq.isCurrent(seq)) {
      return;
    }
    errorMsg.value = err instanceof Error ? err.message : String(err);
    data.value = null;
  } finally {
    if (loadSeq.isCurrent(seq)) {
      loading.value = false;
    }
  }
}

function onPickerChange(e) {
  const next = e.target.value || todayStr();
  focusDate.value = next;
  windowEnd.value = next;
  router.replace({ path: '/', query: { date: next } });
  load(false);
}

function changeDays(nextDays) {
  if (days.value === nextDays) {
    return;
  }
  days.value = nextDays;
  load(false);
}

function onSelectTrendDate(nextDate) {
  if (!nextDate || nextDate === focusDate.value) {
    return;
  }
  focusDate.value = nextDate;
  load(false);
}

function onResetFocus() {
  focusDate.value = windowEnd.value;
  load(false);
}

function onSelectDistForm(f) {
  openDetail({
    form: f.key,
    date: focusDate.value,
    unit: '',
    title: `${f.name} · 当日全部记录`,
  });
}

function onSelectPieForm(formKey, formName) {
  openDetail({
    form: formKey,
    date: focusDate.value,
    unit: '',
    title: `${formName} · 当日全部记录`,
  });
}

function onOpenIssueUnit(params) {
  openDetail({
    form: params.form,
    date: focusDate.value,
    unit: params.unit,
    title: params.title,
  });
}

watch(
  () => route.query.date,
  (qDate) => {
    if (typeof qDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(qDate) && qDate !== focusDate.value) {
      focusDate.value = qDate;
      windowEnd.value = qDate;
      load(false);
    }
  }
);

onMounted(() => {
  load(false);
});
</script>

<template>
  <div class="wrap">
    <header class="panel topbar">
      <div>
        <h1>{{ pageTitle }}</h1>
        <div class="sub">{{ loading && data ? '加载中…' : subText }}</div>
      </div>
      <div class="tools">
        <input type="date" :value="windowEnd" @change="onPickerChange" />
        <div class="seg">
          <button type="button" :class="{ on: days === 7 }" @click="changeDays(7)">近 7 天</button>
          <button type="button" :class="{ on: days === 14 }" @click="changeDays(14)">近 14 天</button>
        </div>
        <button type="button" class="btn" :disabled="loading" @click="load(true)">刷新</button>
        <router-link class="btn primary" :to="{ path: '/board', query: { date: focusDate } }">
          完整点检看板 ›
        </router-link>
      </div>
    </header>

    <ConfigBanner :reload-error="data?.reloadError" :config-errors="data?.configErrors" />

    <div v-if="errorMsg" class="panel card">
      <div class="empty">{{ errorMsg }}</div>
    </div>

    <template v-else-if="data">
      <KpiGrid
        :total="data.total"
        :date="data.date"
        :start-date="data.startDate"
        :end-date="data.endDate"
        @reset-focus="onResetFocus"
      />

      <div class="charts-top">
        <DistBarChart
          :forms="data.forms"
          :date="data.date"
          @select-form="onSelectDistForm"
        />
        <IssuePieChart
          v-model:mode="pieMode"
          :forms="data.forms"
          :days="data.days || days"
          @select-form="onSelectPieForm"
        />
      </div>

      <TrendLineChart
        :trend="data.trend"
        :focus-date="data.date"
        :days="data.days || days"
        @select-date="onSelectTrendDate"
      />

      <IssueLists
        :forms="data.forms"
        :total="data.total"
        @open-unit="onOpenIssueUnit"
      />
    </template>

    <div class="footbar">
      <span>口径：已排除纯记录表；视觉设备仅统计开机（满3条即齐）；未开线计正常；不统计结果未填与未登记编号</span>
      <a class="cfg" :href="configUrl" target="_blank">配置自检</a>
    </div>
  </div>
</template>

<style scoped>
.charts-top {
  display: grid;
  grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr);
  gap: 12px;
  margin-top: 12px;
}

@media (max-width: 940px) {
  .charts-top {
    grid-template-columns: 1fr;
  }
}
</style>
