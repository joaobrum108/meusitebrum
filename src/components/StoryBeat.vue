<script setup lang="ts">
// One screen of the story: the outer box gives the scroll length, the inner one stays put while it passes.
import { ref } from 'vue';
import { gsap } from '../boot/motion';
import { all, useTextMotion } from '../composables/useTextMotion';

const props = defineProps<{
  align?: 'right' | 'center' | 'bottom';
  hero?: boolean;   // the opening has its own entrance
  last?: boolean;   // the ending never fades out
  long?: boolean;
}>();
const root = ref<HTMLElement | null>(null);

// Adds the title's entrance to the timeline. Returns how to undo what GSAP cannot revert by itself.
function title(tl: gsap.core.Timeline, h: HTMLElement) {
  if (h.classList.contains('big')) {
    const text = h.textContent!, o = { n: 1 };
    tl.fromTo(h, { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5 }, 0)
      .to(o, { n: Number(text), duration: 1, ease: 'none', onUpdate: () => { h.textContent = String(Math.round(o.n)); } }, 0);
    return () => { h.textContent = text; };
  }
  if (h.classList.contains('pair')) {
    const hidden = { clipPath: 'inset(0 100% 0 0)' }, shown = { clipPath: 'inset(0 0% 0 0)' };
    tl.fromTo(all(h, 's'), hidden, { ...shown, duration: 0.5 }, 0).fromTo(all(h, 'span'), hidden, { ...shown, duration: 0.6 }, 0.35);
    return;
  }
  tl.fromTo(all(h, '.w>i'), { yPercent: 125, rotate: 5 }, { yPercent: 0, rotate: 0, duration: 0.7, stagger: { amount: 0.45 } }, 0);
}

useTextMotion(root, beat => {
  let undo: void | (() => void) = undefined;
  if (!props.hero) {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: beat, start: 'top 62%', end: 'top -12%', scrub: 0.7 } });
    const h = beat.querySelector('h2'), rest = all(beat, 'p,.two>div,#links li');
    if (h) undo = title(tl, h);
    if (rest.length) tl.fromTo(rest, { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.07 }, 0.35);
  }
  if (!props.last) {
    gsap.fromTo(all(beat, '.in'), { opacity: 1, y: 0 }, { opacity: 0, y: -50, ease: 'power1.in', immediateRender: false, scrollTrigger: { trigger: beat, start: 'bottom 97%', end: 'bottom 52%', scrub: true } });
  }
  return undo;
});
</script>

<template>
  <div ref="root" class="beat" :class="{ r: align === 'right', c: align === 'center', b: align === 'bottom', hero, last, long }">
    <div class="in"><slot /></div>
  </div>
</template>
