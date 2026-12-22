<script setup lang="ts">
import SplitWords from '../components/SplitWords';
import StoryBeat from '../components/StoryBeat.vue';
import { useLanguage } from '../composables/useLanguage';
import { ILLUSTRATIVE, PRODUCTS } from '../content/content.js';

const { lang, t } = useLanguage();
</script>

<template>
  <section id="creations">
    <StoryBeat align="center">
      <p class="ch">{{ t.c5 }}</p>
      <h2><SplitWords :text="t.h5" /></h2>
      <p>{{ t.p5 }}</p>
    </StoryBeat>
    <!-- One beat per product: the camera in scene.js counts them from the same list -->
    <StoryBeat v-for="(p, i) in PRODUCTS" :id="p.id" :key="p.id" :align="i % 2 ? 'right' : undefined">
      <h2><SplitWords :text="p.name" /></h2>
      <p class="st">{{ p[lang].status }}</p>
      <p data-k="text">{{ p[lang].text }}</p>
      <p class="fine">{{ ILLUSTRATIVE[lang] }}</p>
    </StoryBeat>
    <StoryBeat id="next">
      <h2><SplitWords :text="t.h5n" /></h2>
      <p>{{ t.p5n }}</p>
    </StoryBeat>
  </section>
</template>
