import { createApp } from 'vue';
import { Quasar } from 'quasar';
// Order matters: Quasar styles h1-h6, p and body, and the site's own CSS has to win.
import 'quasar/src/css/index.sass';
import './styles/index.css';
import './boot/motion';
import App from './App.vue';

// noHtmlAttrs: the page language belongs to useLanguage, not to Quasar's language pack
createApp(App).use(Quasar, { config: { dark: true, lang: { noHtmlAttrs: true } } }).mount('#q-app');
