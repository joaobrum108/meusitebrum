// Smooth scroll on the window itself, and the jumps between chapters.
import { onBeforeUnmount, onMounted, ref } from 'vue';
import Lenis from 'lenis';
import { gsap, ScrollTrigger, still } from '../boot/motion';
import { CHAPTER_IDS, useStoryProgress } from './useStoryProgress';

const { measure, topOf } = useStoryProgress();
const menuOpen = ref(false);
let lenis: Lenis | null = null;

function go(y: number, now = false) {
  if (lenis) lenis.scrollTo(y, { immediate: now, duration: Math.min(4, 1.2 + Math.abs(y - scrollY) / innerHeight * 0.08), force: true });
  else scrollTo(0, y);
}

function goToChapter(id: string) {
  menuOpen.value = false;
  measure();
  const i = CHAPTER_IDS.indexOf(id);
  // Land where the first words are already on screen
  go(i > 0 && i !== 7 ? topOf(i) + innerHeight * (i === 8 ? 1.1 : 0.12) : topOf(i));
  try { history.replaceState(null, '', '#' + id); } catch { /* sandboxed page */ }
}

export const useSmoothScroll = () => ({ go, goToChapter, menuOpen });

// Called once, by App.vue
export function installSmoothScroll() {
  if (still) return;
  const tick = (t: number) => lenis?.raf(t * 1000);
  onMounted(() => {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
  });
  onBeforeUnmount(() => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  });
}
