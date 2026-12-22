// Lets HTML elements follow the 3D world: WorldCanvas emits after each rendered frame.
import { onBeforeUnmount, onMounted } from 'vue';

export interface World {
  render(p: number, time: number, dt: number): void;
  resize(): void;
  layers(p: number): number[][];
  paint(lang: string): void;
  pointer(x: number, y: number): void;
  lighten(): boolean;
}
type Listener = (p: number, world: World) => void;
const listeners = new Set<Listener>();

export const emitWorldFrame: Listener = (p, world) => listeners.forEach(f => f(p, world));
export function onWorldFrame(f: Listener) {
  onMounted(() => { listeners.add(f); });
  onBeforeUnmount(() => { listeners.delete(f); });
}
