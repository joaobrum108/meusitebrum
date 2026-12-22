// Scroll-driven motion owned by one component. `build` runs inside a gsap.context, so everything
// it creates is reverted when the language changes (new words, new widths) or the component leaves.
import { onBeforeUnmount, onMounted, watch, type Ref } from 'vue';
import { gsap, still } from '../boot/motion';
import { useLanguage } from './useLanguage';

export const all = <T extends HTMLElement = HTMLElement>(root: Element, selector: string) => [...root.querySelectorAll<T>(selector)];

export function useTextMotion(root: Ref<HTMLElement | null>, build: (el: HTMLElement) => void | (() => void)) {
  if (still) return;
  const { lang } = useLanguage();
  let ctx: gsap.Context | null = null;
  const create = () => { if (root.value) ctx = gsap.context(() => build(root.value!)); };
  const revert = () => { ctx?.revert(); ctx = null; };
  onMounted(create);
  watch(lang, revert, { flush: 'pre' });    // before Vue swaps the text
  watch(lang, create, { flush: 'post' });   // after the new text is in place
  onBeforeUnmount(revert);
}
