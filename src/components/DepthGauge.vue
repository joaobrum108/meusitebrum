<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useLanguage } from '../composables/useLanguage';
import { useSmoothScroll } from '../composables/useSmoothScroll';
import { CHAPTER_IDS, useStoryProgress } from '../composables/useStoryProgress';

const { chapters } = useLanguage();
const { depth, chapter } = useStoryProgress();
const { goToChapter } = useSmoothScroll();
const fill = computed(() => `scaleY(${Math.min(1, depth.value / 8)})`);

// The chapter's name shows on arrival, then steps back
const named = ref(true);
let hide = 0;
watch(chapter, () => {
  named.value = true;
  clearTimeout(hide);
  hide = window.setTimeout(() => { named.value = false; }, 2400);
}, { immediate: true });
onBeforeUnmount(() => clearTimeout(hide));
</script>

<template>
  <div id="gauge" role="navigation" aria-label="Chapters">
    <i id="fill" :style="{ transform: fill }" /><i id="water" />
    <a
      v-for="(id, i) in CHAPTER_IDS" :key="id" :href="'#' + id" :style="{ top: i / 8 * 100 + '%' }"
      :class="{ on: i === chapter, show: i === chapter && named }" :aria-current="i === chapter ? 'step' : undefined"
      @click.prevent="goToChapter(id)"
    ><span>{{ chapters[i] }}</span></a>
  </div>
</template>
