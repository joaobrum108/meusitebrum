<script setup lang="ts">
import SplitWords from '../components/SplitWords';
import StoryBeat from '../components/StoryBeat.vue';
import { useLanguage } from '../composables/useLanguage';

const { t } = useLanguage();
</script>

<template>
  <section id="systems">
    <StoryBeat>
      <p class="ch">{{ t.c3 }}</p>
      <h2><SplitWords :text="t.h3" /></h2>
      <p>{{ t.p3 }}</p>
    </StoryBeat>
    <!-- LayerLabels names the 3D layers during this one -->
    <StoryBeat>
      <h2 class="nar"><SplitWords :text="t.h3b" /></h2>
      <p>{{ t.p3b }}</p>
    </StoryBeat>
    <StoryBeat>
      <h2 class="big">16</h2>
      <p>{{ t.p3c }}</p>
    </StoryBeat>
    <StoryBeat align="right">
      <h2 class="pair"><s>MySQL</s> <span>PostgreSQL</span></h2>
      <p>{{ t.p3d }}</p>
    </StoryBeat>
    <StoryBeat align="bottom">
      <h2><SplitWords :text="t.h3e" /></h2>
      <p>{{ t.p3e }}</p>
    </StoryBeat>
  </section>
</template>
