<script setup lang="ts">
import SplitWords from '../components/SplitWords';
import StoryBeat from '../components/StoryBeat.vue';
import { useLanguage } from '../composables/useLanguage';

const { t } = useLanguage();
</script>

<template>
  <section id="engineering">
    <StoryBeat>
      <p class="ch">{{ t.c2 }}</p>
      <h2><SplitWords :text="t.h2" /></h2>
      <p>{{ t.p2 }}</p>
    </StoryBeat>
    <StoryBeat align="right">
      <h2><SplitWords :text="t.h2b" /></h2>
      <p>{{ t.p2b }}</p>
    </StoryBeat>
    <StoryBeat align="bottom">
      <h2><SplitWords :text="t.h2c" /></h2>
      <p>{{ t.p2c }}</p>
    </StoryBeat>
    <StoryBeat align="center"><h2><SplitWords :text="t.h2d" /></h2></StoryBeat>
  </section>
</template>
