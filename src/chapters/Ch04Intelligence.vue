<script setup lang="ts">
import SplitWords from '../components/SplitWords';
import StoryBeat from '../components/StoryBeat.vue';
import { useLanguage } from '../composables/useLanguage';

const { t } = useLanguage();
</script>

<template>
  <section id="intelligence">
    <StoryBeat>
      <p class="ch">{{ t.c4 }}</p>
      <h2><SplitWords :text="t.h4" /></h2>
      <p>{{ t.p4 }}</p>
    </StoryBeat>
    <StoryBeat align="bottom">
      <h2><SplitWords :text="t.h4b" /></h2>
      <div class="two">
        <div><h3>{{ t.t4a }}</h3><p>{{ t.p4a }}</p></div>
        <div><h3>{{ t.t4b }}</h3><p>{{ t.p4b }}</p></div>
      </div>
    </StoryBeat>
    <StoryBeat align="right">
      <h2><SplitWords :text="t.h4c" /></h2>
      <p>{{ t.p4c }}</p>
    </StoryBeat>
  </section>
</template>
