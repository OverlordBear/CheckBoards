<script setup>
import { closeLightbox, drawerState } from '../composables/useDetailDrawer';
</script>

<template>
  <div v-if="drawerState.lightboxSrc" class="lightbox" @click="closeLightbox">
    <img :src="drawerState.lightboxSrc" alt="放大预览" />
  </div>
</template>

<style scoped>
.lightbox {
  position: fixed;
  inset: 0;
  background: rgba(24, 24, 27, 0.84);
  display: flex;
  z-index: 25;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.lightbox img {
  max-width: 100%;
  max-height: 100%;
  border-radius: var(--radius);
  border: 1px solid rgba(255, 255, 255, 0.14);
}
</style>
