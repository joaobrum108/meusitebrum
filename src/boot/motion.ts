// GSAP is registered once, before any component mounts.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Visitors who asked the system for less motion get the still version of the page.
export const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
// Phones and touch screens: lighter 3D world.
export const small = matchMedia('(max-width:760px),(pointer:coarse)').matches;

export { gsap, ScrollTrigger };
