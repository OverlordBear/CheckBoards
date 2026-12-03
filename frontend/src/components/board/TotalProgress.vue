<script setup>
import { computed } from 'vue';

const props = defineProps({
  total: { type: Object, required: true },
});

const pct = computed(() =>
  props.total.required > 0 ? Math.round((props.total.done * 100) / props.total.required) : 0
);
</script>

<template>
  <div class="panel card total">
    <div class="m">
      <b>{{ total.required }}</b>
      <span>应检格</span>
    </div>
    <div class="m">
      <b>{{ total.done }}</b>
      <span>已检</span>
    </div>
    <div class="m">
      <b :style="{ color: total.missing > 0 ? 'var(--miss-ink)' : 'var(--ink)' }">{{ total.missing }}</b>
      <span>未检</span>
    </div>
    <div class="m">
      <b :style="{ color: total.bad > 0 ? 'var(--bad-ink)' : 'var(--ink)' }">{{ total.bad }}</b>
      <span>异常</span>
    </div>
    <div class="progress">
      <i
        :style="{
          width: `${pct}%`,
          background: total.bad > 0 ? '#dc2626' : '#18181b',
        }"
      ></i>
    </div>
  </div>
</template>

<style scoped>
.total {
  display: flex;
  gap: 18px;
  align-items: center;
  flex-wrap: wrap;
}

.m {
  display: flex;
  flex-direction: column;
  min-width: 48px;
}

.m b {
  font-size: 22px;
  font-weight: 600;
  line-height: 1.25;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}

.m span {
  font-size: 11px;
  color: var(--ink-3);
}

.progress {
  flex: 1 1 120px;
  height: 7px;
  background: var(--track);
  border-radius: 999px;
  overflow: hidden;
}

.progress i {
  display: block;
  height: 100%;
  border-radius: 999px;
  transition: width 0.24s ease;
}
</style>
