<script setup lang="ts">
import { ref } from 'vue';
import { gsap } from '../boot/motion';
import SplitWords from '../components/SplitWords';
import StoryBeat from '../components/StoryBeat.vue';
import { useLanguage } from '../composables/useLanguage';
import { useSmoothScroll } from '../composables/useSmoothScroll';
import { all, useTextMotion } from '../composables/useTextMotion';

const { t } = useLanguage();
const { goToChapter } = useSmoothScroll();
const root = ref<HTMLElement | null>(null);

// The entrance plays once per visit, not again when the language changes
let played = false;
useTextMotion(root, el => {
  if (played) return;
  played = true;
  gsap.from(all(el, 'h1 .w>i'), { yPercent: 110, duration: 1.5, ease: 'power4.out', stagger: 0.12 });
  gsap.from(all(el, '.low>*,small'), { opacity: 0, y: 18, duration: 1.2, delay: 0.5, stagger: 0.1 });
});
</script>

<template>
  <section id="surface" ref="root">
    <StoryBeat hero>
      <h1><b><SplitWords text="João Pedro" /></b><b><SplitWords text="Brum" /><small>{{ t.br }}</small></b></h1>
      <div class="low">
        <h2>{{ t.h0 }}</h2>
        <p>{{ t.p0 }}</p>
        <a id="cue" href="#journey" @click.prevent="goToChapter('journey')">{{ t.cue }}</a>
      </div>
    </StoryBeat>
    <StoryBeat align="center"><h2><SplitWords :text="t.h0b" /></h2></StoryBeat>
  </section>
</template>
