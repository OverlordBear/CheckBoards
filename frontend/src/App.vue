<script setup>
import { onMounted, onUnmounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import DetailSheet from './components/DetailSheet.vue';
import FloatingTooltip from './components/FloatingTooltip.vue';
import ImageLightbox from './components/ImageLightbox.vue';
import { closeDetail, hideTooltip, markTouchStart } from './composables/useDetailDrawer';

const route = useRoute();

const onTouchStart = () => {
  markTouchStart();
  hideTooltip();
};

const onScroll = () => {
  hideTooltip();
};

watch(
  () => route.path,
  () => {
    closeDetail();
    hideTooltip();
  }
);

onMounted(() => {
  document.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
});

onUnmounted(() => {
  document.removeEventListener('touchstart', onTouchStart);
  window.removeEventListener('scroll', onScroll);
});
</script>

<template>
  <router-view />
  <FloatingTooltip />
  <DetailSheet />
  <ImageLightbox />
</template>
