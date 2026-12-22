import { computed, ref, watch } from 'vue';
import { CHAPTERS_EN, CHAPTERS_PT, EN, PT } from '../content/content.js';

export type Lang = 'pt' | 'en';
type Texts = Record<keyof typeof EN, string>;

const KEY = 'jp-lang';
const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

const lang = ref<Lang>(saved() === 'pt' ? 'pt' : 'en');
const t = computed<Texts>(() => (lang.value === 'pt' ? { ...EN, ...PT } : EN));
const chapters = computed(() => (lang.value === 'pt' ? CHAPTERS_PT : CHAPTERS_EN));

watch(lang, l => { document.documentElement.lang = l === 'pt' ? 'pt-BR' : 'en'; }, { immediate: true });

function setLang(l: Lang) {
  lang.value = l;
  try { localStorage.setItem(KEY, l); } catch { /* private mode: the choice lasts for this visit */ }
}

export const useLanguage = () => ({ lang, t, chapters, setLang });
