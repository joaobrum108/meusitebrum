<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted } from 'vue';
import { ScrollTrigger, still } from '../boot/motion';
import { useLanguage, type Lang } from '../composables/useLanguage';
import { useSmoothScroll } from '../composables/useSmoothScroll';
import { useStoryProgress } from '../composables/useStoryProgress';

const { lang, t, setLang } = useLanguage();
const { chapter, measure, position, yOf } = useStoryProgress();
const { go, goToChapter, menuOpen } = useSmoothScroll();

// `on` lists the chapters in which each link is the current one
const LINKS = [
  { id: 'journey', key: 'n1', on: [1] },
  { id: 'engineering', key: 'n2', on: [2, 3] },
  { id: 'intelligence', key: 'n3', on: [4] },
  { id: 'creations', key: 'n4', on: [5] },
  { id: 'vision', key: 'n5', on: [6] },
  { id: 'connect', key: 'n6', on: [8] },
] as const;
const LANGS: { id: Lang; label: string; tag?: string }[] = [{ id: 'pt', label: 'Português', tag: 'pt-BR' }, { id: 'en', label: 'English' }];

// The texts change height with the language, so the reader is put back at the same point of the story
async function choose(l: Lang) {
  if (l === lang.value) return;
  const p = position();
  setLang(l);
  await nextTick();
  if (!still) ScrollTrigger.refresh();
  requestAnimationFrame(() => { measure(); go(yOf(p), true); });
}

function onKey(e: KeyboardEvent) { if (e.key === 'Escape') menuOpen.value = false; }
onMounted(() => addEventListener('keydown', onKey));
onBeforeUnmount(() => removeEventListener('keydown', onKey));
</script>

<template>
  <header id="top" :class="{ open: menuOpen }">
    <a class="mono" href="#surface" aria-label="JP. João Pedro Brum" @click.prevent="goToChapter('surface')">JP.</a>
    <button id="menu" type="button" :aria-expanded="menuOpen" aria-controls="nav" @click="menuOpen = !menuOpen">{{ t.menu }}</button>
    <nav id="nav" aria-label="Main">
      <a v-for="l in LINKS" :key="l.id" :href="'#' + l.id" :class="{ on: (l.on as readonly number[]).includes(chapter) }" @click.prevent="goToChapter(l.id)">{{ t[l.key] }}</a>
    </nav>
    <div class="lang" role="group" aria-label="Language">
      <button v-for="l in LANGS" :id="'lang-' + l.id" :key="l.id" type="button" :lang="l.tag" :aria-label="l.label" :aria-pressed="lang === l.id" @click="choose(l.id)">{{ l.id.toUpperCase() }}</button>
    </div>
  </header>
</template>
