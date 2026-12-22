// Each word inside its own mask, so titles can rise word by word.
// Vue renders the spans itself, which keeps the DOM in sync when the language changes.
import { h, type FunctionalComponent } from 'vue';
import { still } from '../boot/motion';

const SplitWords: FunctionalComponent<{ text: string }> = ({ text }) =>
  still ? [text] : text.split(/\s+/).flatMap((w, i) => [i ? ' ' : '', h('span', { class: 'w' }, [h('i', w)])]);
SplitWords.props = ['text'];

export default SplitWords;
