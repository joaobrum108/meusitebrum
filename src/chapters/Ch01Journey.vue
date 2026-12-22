<script setup lang="ts">
import SplitWords from '../components/SplitWords';
import StoryBeat from '../components/StoryBeat.vue';
import { useLanguage } from '../composables/useLanguage';

const { t } = useLanguage();
</script>

<template>
  <section id="journey">
    <StoryBeat>
      <p class="ch">{{ t.c1 }}</p>
      <h2><SplitWords :text="t.h1" /></h2>
      <p>{{ t.p1 }}</p>
    </StoryBeat>
    <StoryBeat align="right">
      <h2><SplitWords :text="t.h1b" /></h2>
      <p>{{ t.p1b }}</p>
    </StoryBeat>
    <StoryBeat align="bottom">
      <h2><SplitWords :text="t.h1c" /></h2>
      <p>{{ t.p1c }}</p>
    </StoryBeat>
  </section>
</template>
