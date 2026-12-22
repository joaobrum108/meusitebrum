<script setup lang="ts">
import { onMounted } from 'vue';
import { ScrollTrigger, still } from './boot/motion';
import { installSmoothScroll, useSmoothScroll } from './composables/useSmoothScroll';
import { CHAPTER_IDS, installStoryProgress, useStoryProgress } from './composables/useStoryProgress';
import DepthGauge from './components/DepthGauge.vue';
import LayerLabels from './components/LayerLabels.vue';
import SiteHeader from './components/SiteHeader.vue';
import WorldCanvas from './components/WorldCanvas.vue';
import Ch00Surface from './chapters/Ch00Surface.vue';
import Ch01Journey from './chapters/Ch01Journey.vue';
import Ch02Engineering from './chapters/Ch02Engineering.vue';
import Ch03Systems from './chapters/Ch03Systems.vue';
import Ch04Intelligence from './chapters/Ch04Intelligence.vue';
import Ch05Creations from './chapters/Ch05Creations.vue';
import Ch06Vision from './chapters/Ch06Vision.vue';
import Ch07Human from './chapters/Ch07Human.vue';
import Ch08Connect from './chapters/Ch08Connect.vue';

const { measure, topOf } = useStoryProgress();
const { go } = useSmoothScroll();
installStoryProgress();
installSmoothScroll();

// The web fonts change every height on the page: measure again once they are in
onMounted(async () => {
  await document.fonts?.ready;
  if (!still) ScrollTrigger.refresh();
  measure();
  const i = CHAPTER_IDS.indexOf(location.hash.slice(1));
  if (i > 0) go(topOf(i) + innerHeight * 0.12, true);
});
</script>

<template>
  <div class="fallback" aria-hidden="true" />
  <WorldCanvas />
  <SiteHeader />
  <DepthGauge />
  <!-- The scroll is the window's: no parent here may have overflow or transform -->
  <main>
    <Ch00Surface />
    <Ch01Journey />
    <Ch02Engineering />
    <LayerLabels />
    <Ch03Systems />
    <Ch04Intelligence />
    <Ch05Creations />
    <Ch06Vision />
    <Ch07Human />
    <Ch08Connect />
  </main>
</template>
