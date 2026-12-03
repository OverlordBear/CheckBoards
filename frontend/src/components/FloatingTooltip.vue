<script setup>
import { computed, nextTick, ref, watch } from 'vue';
import { tooltipState } from '../composables/useDetailDrawer';

const tipRef = ref(null);
const pos = ref({ left: 0, top: 0 });

const updatePosition = async () => {
  if (!tooltipState.visible) {
    return;
  }
  let x = tooltipState.x;
  let y = tooltipState.y;
  pos.value = { left: x, top: y };
  await nextTick();
  const el = tipRef.value;
  if (!el) {
    return;
  }
  const rect = el.getBoundingClientRect();
  if (x + rect.width > window.innerWidth - 8) {
    x = Math.max(8, tooltipState.x - rect.width - 24);
  }
  if (y < 8) {
    y = tooltipState.y + 26;
  }
  pos.value = { left: x, top: y };
};

watch(
  () => [tooltipState.visible, tooltipState.x, tooltipState.y, tooltipState.title, tooltipState.lines],
  updatePosition
);

const styleObj = computed(() => ({
  left: `${pos.value.left}px`,
  top: `${pos.value.top}px`,
}));
</script>

<template>
  <div v-if="tooltipState.visible" ref="tipRef" class="svg-tip" :style="styleObj">
    <div><b>{{ tooltipState.title }}</b></div>
    <div v-for="(line, idx) in tooltipState.lines" :key="idx">{{ line }}</div>
  </div>
</template>
