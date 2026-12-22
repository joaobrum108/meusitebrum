// Position in the story: 0 to 9, where the whole part is the chapter.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

export const CHAPTER_IDS = ['surface', 'journey', 'engineering', 'systems', 'intelligence', 'creations', 'vision', 'human', 'connect'];
const LAST = CHAPTER_IDS.length - 1;

let tops: number[] = [], end = 1;
const depth = ref(0);
const chapter = computed(() => Math.min(LAST, Math.floor(depth.value)));

function measure() {
  tops = CHAPTER_IDS.map(id => document.getElementById(id)!.getBoundingClientRect().top + scrollY);
  end = Math.max(tops[LAST] + 1, document.documentElement.scrollHeight - innerHeight);
  sync();
}
const nextTop = (i: number) => (i < LAST ? tops[i + 1] : end);

// Where the page is right now
function position() {
  if (!tops.length) return 0;
  const y = scrollY; let i = 0;
  while (i < LAST && y >= tops[i + 1]) i++;
  return i + Math.min(1, Math.max(0, (y - tops[i]) / (nextTop(i) - tops[i])));
}
// The scroll offset of a position
function yOf(p: number) {
  const i = Math.min(LAST, Math.floor(p));
  return tops[i] + (p - i) * (nextTop(i) - tops[i]);
}
const topOf = (i: number) => tops[i];
function sync() { depth.value = position(); }

export const useStoryProgress = () => ({ depth, chapter, measure, position, yOf, topOf });

// Called once, by App.vue
export function installStoryProgress() {
  onMounted(() => {
    measure();
    addEventListener('scroll', sync, { passive: true });
    addEventListener('resize', measure);
  });
  onBeforeUnmount(() => {
    removeEventListener('scroll', sync);
    removeEventListener('resize', measure);
  });
}
