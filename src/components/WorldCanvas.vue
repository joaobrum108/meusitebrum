<script setup lang="ts">
// The only canvas of the site, fixed behind every chapter. Words first, world second: Three.js loads after mount.
// Nothing from Three.js is reactive; the scene lives in plain variables.
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { small, still } from '../boot/motion';
import { useLanguage } from '../composables/useLanguage';
import { useStoryProgress } from '../composables/useStoryProgress';
import { emitWorldFrame, type World } from '../composables/useWorldFrame';

const canvas = ref<HTMLCanvasElement | null>(null);
const on = ref(false);
const { lang } = useLanguage();
const { position, yOf } = useStoryProgress();

let world: World | null = null, gone = false, raf = 0;
let p = 0, last = 0, time = 0, slow = 0, seen = 0, vw = innerWidth;

function draw(at: number, t: number, dt: number) {
  if (!world) return;
  world.render(at, t, dt);
  emitWorldFrame(at, world);
}

function frame(now: number) {
  const raw = now - last, dt = Math.min(0.1, raw / 1000), goal = position();
  last = now;
  p += (goal - p) * (still ? 1 : 1 - Math.exp(-dt * 7));
  if (Math.abs(goal - p) < 1e-5) p = goal;
  time += dt;
  draw(p, still ? 8 : time, dt);
  // Frames running slow: ask the world for less
  if (!still && raw < 400) {
    slow = slow * 0.95 + raw * 0.05;
    if (++seen > 70 && slow > 25) { world?.lighten(); seen = 0; slow = 16; }
  }
}
function loop(now: number) {
  raf = requestAnimationFrame(loop);
  if (document.hidden) last = now; else frame(now);
}
// Reduced motion: no loop, one frame per scroll
function once() { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }

function onPointer(e: PointerEvent) { world?.pointer(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); }
function onResize() {
  if (small && innerWidth === vw) return;   // the phone's address bar moving, not a real resize
  vw = innerWidth;
  world?.resize();
  if (still) once();
}
function stop() {
  cancelAnimationFrame(raf);
  removeEventListener('pointermove', onPointer);
  removeEventListener('resize', onResize);
  removeEventListener('scroll', once);
  world = null;
  on.value = false;
}
function onLost(e: Event) { e.preventDefault(); stop(); }

watch(lang, l => { world?.paint(l); if (still && world) once(); }, { flush: 'post' });

onMounted(async () => {
  const el = canvas.value!;
  try {
    const { createScene } = await import('../scene/scene.js');
    if (gone) return;
    const made: World = createScene(el, { small, still });
    await document.fonts?.load?.('500 30px Archivo').catch(() => {});
    if (gone) return;
    made.paint(lang.value);
    world = made;
  } catch (e) {
    console.warn('3D world unavailable, showing the still version.', e);
    return;
  }
  p = position(); last = performance.now();
  el.addEventListener('webglcontextlost', onLost);
  addEventListener('pointermove', onPointer, { passive: true });
  addEventListener('resize', onResize);
  if (still) { frame(last); addEventListener('scroll', once, { passive: true }); }
  else raf = requestAnimationFrame(loop);
  on.value = true;
  // Freeze the world at any point of the story, to compare with docs/referencia: __jp.at(3.27)
  if (import.meta.env.DEV) Object.assign(self, { __jp: { at(v: number) { cancelAnimationFrame(raf); p = v; draw(v, 8, 0.016); }, yOf, P: position } });
});

onBeforeUnmount(() => {
  gone = true;
  stop();
  canvas.value?.removeEventListener('webglcontextlost', onLost);
  canvas.value?.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();   // gives the GPU memory back
});
</script>

<template>
  <canvas id="gl" ref="canvas" :class="{ on }" aria-hidden="true" />
</template>
