<script setup>
import { computed } from 'vue';

const props = defineProps({
  reloadError: { type: String, default: '' },
  configErrors: { type: Array, default: () => [] },
});

const messages = computed(() => {
  const list = [];
  if (props.reloadError) {
    list.push(props.reloadError);
  }
  if (props.configErrors?.length) {
    list.push(...props.configErrors);
  }
  return list;
});
</script>

<template>
  <div v-if="messages.length" class="banner">
    <b>配置有问题，看板可能不准</b>
    <div v-for="(msg, idx) in messages" :key="idx">{{ msg }}</div>
  </div>
</template>
