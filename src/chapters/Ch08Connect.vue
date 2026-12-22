<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { copyToClipboard } from 'quasar';
import SplitWords from '../components/SplitWords';
import StoryBeat from '../components/StoryBeat.vue';
import { useLanguage } from '../composables/useLanguage';

const EMAIL = 'joaobrum108@gmail.com';
const { t } = useLanguage();
const mail = ref<HTMLElement | null>(null), copied = ref(false);
let back = 0;

async function copy() {
  try { await copyToClipboard(EMAIL); copied.value = true; }
  catch { getSelection()?.selectAllChildren(mail.value!); }   // no clipboard: leave it selected
  clearTimeout(back);
  back = window.setTimeout(() => { copied.value = false; }, 1800);
}
onBeforeUnmount(() => clearTimeout(back));
</script>

<template>
  <section id="connect">
    <StoryBeat last>
      <div>
        <p class="ch">{{ t.c8 }}</p>
        <h2><SplitWords :text="t.h8" /></h2>
        <p>{{ t.p8 }}</p>
      </div>
      <footer class="end">
        <ul id="links">
          <li><span>LinkedIn</span><a href="https://www.linkedin.com/in/joao-pedro-brum-0601a2282" target="_blank" rel="noopener">joao-pedro-brum</a></li>
          <li><span>GitHub</span><a href="https://github.com/joaobrum108" target="_blank" rel="noopener">joaobrum108</a></li>
          <li><span>Email</span><a ref="mail" :href="'mailto:' + EMAIL">{{ EMAIL }}</a><button id="copy" type="button" @click="copy">{{ copied ? t.copied : t.copy }}</button></li>
        </ul>
        <p class="ever">{{ t.ever }}</p>
      </footer>
    </StoryBeat>
  </section>
</template>
