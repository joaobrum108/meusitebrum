<script setup lang="ts">
import { ref } from 'vue';
import { gsap } from '../boot/motion';
import { useLanguage } from '../composables/useLanguage';
import { all, useTextMotion } from '../composables/useTextMotion';

const { t } = useLanguage();
const root = ref<HTMLElement | null>(null);

// This chapter slows down: one mask for the photograph, soft arrivals for the words
useTextMotion(root, el => {
  const photo = el.querySelector('#photo');
  gsap.fromTo(photo, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', ease: 'none', scrollTrigger: { trigger: photo, start: 'top 95%', end: 'top 25%', scrub: 1 } });
  all(el, '.say>*').forEach(e => gsap.fromTo(e, { opacity: 0, y: 24 }, { opacity: 1, y: 0, scrollTrigger: { trigger: e, start: 'top 92%', end: 'top 62%', scrub: 1 } }));
  gsap.to(el, { opacity: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'bottom 70%', end: 'bottom 25%', scrub: true } });
});
</script>

<template>
  <section id="human" ref="root">
    <figure id="photo"><img src="/photo.jpg" width="1086" height="1448" alt="João Pedro Brum"></figure>
    <div class="say">
      <p class="ch">{{ t.c7 }}</p>
      <h2>{{ t.h7 }}</h2>
      <p>{{ t.p7a }}</p>
      <p>{{ t.p7b }}</p>
      <p>{{ t.p7c }}</p>
    </div>
  </section>
</template>
