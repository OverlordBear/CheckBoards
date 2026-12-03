import { onMounted, onUnmounted, ref } from 'vue';

export function useContainerWidth(elRef, fallback) {
  const width = ref(fallback);
  let observer = null;
  let timer = 0;

  const measure = () => {
    const el = elRef.value;
    const next = el?.clientWidth || window.innerWidth || fallback;
    if (Math.abs(next - width.value) >= 16 || width.value === fallback) {
      width.value = next;
    }
  };

  const onResize = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(measure, 120);
  };

  onMounted(() => {
    measure();
    if (typeof ResizeObserver !== 'undefined' && elRef.value) {
      observer = new ResizeObserver(onResize);
      observer.observe(elRef.value);
    } else {
      window.addEventListener('resize', onResize);
    }
  });

  onUnmounted(() => {
    window.clearTimeout(timer);
    if (observer) {
      observer.disconnect();
      observer = null;
    } else {
      window.removeEventListener('resize', onResize);
    }
  });

  return width;
}
