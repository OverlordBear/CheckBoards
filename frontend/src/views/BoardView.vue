<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { fetchSummary, getConfigUrl } from '../api/checkboard';
import ConfigBanner from '../components/ConfigBanner.vue';
import FormCard from '../components/board/FormCard.vue';
import InspectorsAside from '../components/board/InspectorsAside.vue';
import TotalProgress from '../components/board/TotalProgress.vue';
import { openDetail } from '../composables/useDetailDrawer';
import { useRequestSeq } from '../composables/useRequestSeq';
import { normalizeDateParam, nowTimeStr, todayStr } from '../utils/date';
const route = useRoute();
const router = useRouter();
const loadSeq = useRequestSeq();
const date = ref(normalizeDateParam(route.query.date));
const loading = ref(false);
const errorMsg = ref('');
const data = ref(null);

const configUrl = getConfigUrl();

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
  const at = data.value.generatedAt ? `数据 ${data.value.generatedAt}` : nowTimeStr();
  return `${data.value.date} · 应检 ${t.required} 格，已检 ${t.done} 格 · ${at}`;
});

async function load(force = false) {
  const seq = loadSeq.next();
  loading.value = true;
  try {
    const res = await fetchSummary({ date: date.value, force });
    if (!loadSeq.isCurrent(seq)) {
      return;
    }
    errorMsg.value = '';
    data.value = res;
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
  date.value = next;
  router.replace({ path: '/board', query: { date: next } });
  load(false);
}

function openFormUnit(form, unitCode, unitLabel) {
  openDetail({
    form: form.key,
    date: date.value,
    unit: unitCode,
    title: unitLabel ? `${form.name} · ${unitLabel}` : form.name,
  });
}

function openFormAll(form) {
  openDetail({
    form: form.key,
    date: date.value,
    unit: '',
    title: `${form.name} · 全部数据`,
  });
}

watch(
  () => route.query.date,
  (qDate) => {
    if (typeof qDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(qDate) && qDate !== date.value) {
      date.value = qDate;
      load(false);
    }
  }
);

onMounted(() => {
  load(false);
});
</script>

<template>
  <div class="wrap board-wrap">
    <header class="panel topbar">
      <div>
        <h1>{{ data?.title || '点检看板' }}</h1>
        <div class="sub">{{ loading && data ? '加载中…' : subText }}</div>
      </div>
      <div class="tools">
        <router-link class="btn" :to="{ path: '/', query: { date } }">‹ 图表首页</router-link>
        <input type="date" :value="date" @change="onPickerChange" />
        <button type="button" class="btn" :disabled="loading" @click="load(true)">刷新</button>
      </div>
    </header>

    <ConfigBanner :reload-error="data?.reloadError" :config-errors="data?.configErrors" />

    <div v-if="errorMsg" class="panel card">
      <div class="empty">{{ errorMsg }}</div>
    </div>

    <div v-else-if="data" class="layout">
      <div class="main">
        <TotalProgress :total="data.total" />
        <div v-if="!data.forms.length" class="panel card">
          <div class="empty">没有可用的表单配置</div>
        </div>
        <FormCard
          v-for="f in data.forms"
          :key="f.key"
          :form="f"
          @open-unit="(code, label) => openFormUnit(f, code, label)"
          @open-all="openFormAll(f)"
        />
      </div>

      <InspectorsAside
        :inspectors="data.inspectors || []"
        :inspector-missing="data.inspectorMissing || 0"
        :date="data.date"
      />
    </div>

    <div class="footbar">
      <span></span>
      <a class="cfg" :href="configUrl" target="_blank">配置自检</a>
    </div>
  </div>
</template>

<style scoped>
.board-wrap {
  max-width: 1080px;
}

.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 244px;
  gap: 14px;
  align-items: start;
  margin-top: 12px;
}

.main {
  min-width: 0;
}

.main :deep(.total) {
  margin-top: 0;
}

@media (max-width: 880px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
</style>
