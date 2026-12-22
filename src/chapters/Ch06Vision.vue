<script setup lang="ts">
import { ref } from 'vue';
import { gsap } from '../boot/motion';
import SplitWords from '../components/SplitWords';
import StoryBeat from '../components/StoryBeat.vue';
import { useLanguage } from '../composables/useLanguage';
import { all, useTextMotion } from '../composables/useTextMotion';
import { QUESTIONS } from '../content/content.js';

const { lang, t } = useLanguage();
const root = ref<HTMLElement | null>(null);

// The questions light up one at a time
useTextMotion(root, el => {
  const li = all(el, '#ask li');
  const tl = gsap.timeline({ scrollTrigger: { trigger: el.querySelector('.long'), start: 'top 30%', end: 'bottom 105%', scrub: 0.5 } });
  li.forEach((l, i) => { tl.to(l, { opacity: 1, x: 0, duration: 1 }, i * 0.8).to(l, { opacity: 0.45, duration: 1 }, i * 0.8 + 1.5); });
  tl.to(li, { opacity: 0.95, duration: 1 });
});
</script>

<template>
  <section id="vision" ref="root">
    <StoryBeat>
      <p class="ch">{{ t.c6 }}</p>
      <h2><SplitWords :text="t.h6" /></h2>
      <p>{{ t.p6 }}</p>
    </StoryBeat>
    <StoryBeat long>
      <ul id="ask">
        <li v-for="(q, i) in QUESTIONS" :key="i"><span>{{ q[lang][0] }}</span><b>{{ q[lang][1] }}</b></li>
      </ul>
    </StoryBeat>
  </section>
</template>
