<script setup lang="ts">
// Names of the five layers of chapter 03, pinned to the 3D object. Written straight to the DOM: it runs every frame.
import { ref } from 'vue';
import { LAYERS } from '../content/content.js';
import { useLanguage } from '../composables/useLanguage';
import { onWorldFrame } from '../composables/useWorldFrame';

const { lang } = useLanguage();
const root = ref<HTMLElement | null>(null), tags = ref<HTMLElement[]>([]);
const ramp = (a: number, b: number, p: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));

onWorldFrame((p, world) => {
  const shown = ramp(3.2, 3.25, p) * (1 - ramp(3.33, 3.38, p));
  root.value!.style.visibility = shown ? 'visible' : 'hidden';
  if (!shown) return;
  world.layers(p).forEach(([x, y], i) => {
    const tag = tags.value[i];
    tag.style.opacity = String(Math.min(1, Math.max(0, shown * 2.4 - i * 0.28)));
    tag.style.transform = `translate(${Math.min(x, innerWidth - tag.offsetWidth - 24)}px,${y - 12}px)`;
  });
});
</script>

<template>
  <div id="labels" ref="root" aria-hidden="true">
    <div v-for="([name, note], i) in LAYERS[lang]" :key="i" ref="tags"><b style="font-weight:inherit">{{ name }}</b><small>{{ note }}</small></div>
  </div>
</template>
