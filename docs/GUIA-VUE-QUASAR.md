# Guia de conversão para Vue 3 + Quasar

O site que está em `src/` é a referência final aprovada. A conversão troca a organização do código, não o visual.
Em caso de dúvida, valem, nesta ordem: o código em `src/`, as imagens em `docs/referencia/`, este guia.

## 1. Cores

| Uso | Valor |
|---|---|
| Fundo (preto absoluto) | `#030305` |
| Azul noturno | `#080D20` |
| Azul profundo | `#172B65` |
| Azul elétrico (linha d'água, foco) | `#4965FF` |
| Violeta | `#7357D9` |
| Branco (títulos) | `#F5F5F7` |
| Cinza (rótulos) | `#9195A3` |
| Texto corrido | `#C3C6D1` |
| Texto do capítulo 07 | `#DCDEE6` |

Ficam como variáveis CSS em `src/styles/base.css`. As cores do 3D mudam com a narrativa e estão em `src/scene/scene.js`
(`top`, `low`, `glow`, `c1`, `c2`) e em `src/scene/shaders.js`. Não as substitua por variáveis do Quasar.
Verde e vermelho aparecem só dentro das telas 3D de Fidelizaê (`#2fbf72`) e Vivax (`#ff4b4b`).

`quasar.variables.scss`:

```scss
$primary: #4965FF;
$secondary: #172B65;
$accent: #7357D9;
$dark: #080D20;
$dark-page: #030305;
$typography-font-family: 'Archivo', 'Helvetica Neue', Arial, sans-serif;
```

## 2. Fontes

- **Archivo**, com os eixos de largura (100 a 125) e de peso (300 a 600). A largura é parte da identidade: sem o eixo `wdth`, os títulos ficam errados.
- **Newsreader**, só no capítulo 07 (`#human`), quando a voz fica pessoal.

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,300..600&family=Newsreader:ital,opsz,wght@0,6..72,300..400;1,6..72,300..400&display=swap">
```

| Elemento | Tamanho | Peso | Largura | Entrelinha | Espaçamento |
|---|---|---|---|---|---|
| Nome (h1) | `clamp(50px, 12.1vw, 220px)` | 300 | 125% | .86 | -.055em |
| Título (h2) | `clamp(33px, 4.7vw, 74px)` | 300 | 118% | 1.04 | -.025em |
| Número 16 | `clamp(110px, 21vw, 360px)` | 300 | 125% | .78 | -.07em |
| Título final | `clamp(38px, 6.6vw, 112px)` | 300 | 118% | 1.04 | -.025em |
| Título do capítulo 07 | `clamp(38px, 4.6vw, 72px)`, Newsreader | 300 | n/a | 1.05 | -.02em |
| Texto | `clamp(16px, 1.25vw, 19px)` | 400 | 100% | 1.6 | 0 |

Margem lateral: `max(6vw, 20px)`. Pontos de quebra: `900px` (menu) e `760px` (celular). Não use os do Quasar no lugar deles.

## 3. Estrutura sugerida

```
src/
  App.vue
  boot/motion.ts                 registra GSAP e ScrollTrigger
  composables/
    useStoryProgress.ts          measure(), P(), yOf()  (main.js, "Position in the story")
    useSmoothScroll.ts           Lenis e go()           (main.js, "Smooth scroll and links")
    useTextMotion.ts             words(), motion()      (main.js, "Type motion")
    useLanguage.ts               setLang(), ou vue-i18n (main.js, "Language")
  components/
    WorldCanvas.vue              o único canvas, chama createScene()
    SiteHeader.vue               header.css
    DepthGauge.vue               gauge.css
    LayerLabels.vue              #labels, em ch03-systems.css
    StoryBeat.vue                .beat > .in, com variantes esquerda, r, c, b
  chapters/
    Ch00Surface.vue   Ch01Journey.vue   Ch02Engineering.vue
    Ch03Systems.vue   Ch04Intelligence.vue   Ch05Creations.vue
    Ch06Vision.vue    Ch07Human.vue     Ch08Connect.vue
  scene/                         copiar sem reescrever
  content/                       textos, produtos e perguntas
  styles/                        copiar, mantendo a ordem de index.css
```

Os capítulos 01 e 02 não têm CSS próprio: usam só `base.css`.

## 4. O que não pode mudar

1. **Um canvas só, fixo, para o site inteiro.** Nunca um por capítulo. Ele monta uma vez em `App.vue`.
2. **O progresso `P` vai de 0 a 9.** A parte inteira é o capítulo. Câmera, partículas e luz leem esse número.
3. **A quantidade de `.beat` por capítulo sincroniza com a câmera.** `BEATS = [2, 3, 4, 5, 3, produtos + 2]` em `scene.js`. Se mudar os beats, mude ali também.
4. **Os 9 capítulos são `<section>` filhas diretas de `<main>`, na mesma ordem.** `main.js` depende disso.
5. **A rolagem é a da janela.** `position: sticky`, Lenis e ScrollTrigger dependem dela. Nenhum elemento pai pode ter `overflow: hidden` ou `auto`, nem `transform`.
6. **Objetos do Three.js ficam fora da reatividade.** Use variáveis comuns ou `shallowRef` com `markRaw`. Um `ref` comum derruba o desempenho.
7. **Limpeza em `onUnmounted`:** `ctx.revert()` do GSAP, `lenis.destroy()`, cancelar o `requestAnimationFrame` e remover os listeners.
8. **Ao trocar de idioma:** reverter as animações, trocar os textos, remedir e só então recriar as animações. Também chame `scene.paint(lang)` para as telas 3D.
   A função `words()` altera o DOM dos títulos, então o Vue não deve atualizar esse texto enquanto a animação estiver ativa.
9. **Manter `prefers-reduced-motion`** e a redução automática de qualidade (`scene.lighten()`).

## 5. Cuidados com o Quasar

- Importe `src/styles/index.css` **depois** do CSS do Quasar. O CSS do Quasar define estilos próprios para `h1` a `h6`, `p` e `body`, que mudariam tamanho, peso e margem.
- Não use `QLayout` com `container`, `QScrollArea` nem `QPageContainer`: eles mudam a rolagem ou o espaçamento da página.
- Cabeçalho, medidor e links são HTML simples. `QBtn`, `QTabs`, `QCard` e `QChip` trariam cantos, ondas e sombras que não existem no site.
- O Quasar serve bem para `useQuasar().dark.set(true)`, `copyToClipboard`, `Screen` e formulários futuros.

## 6. Pedido pronto para colar

> Converta este projeto Vite para Vue 3 (Composition API, `<script setup lang="ts">`) com Quasar, seguindo `docs/GUIA-VUE-QUASAR.md`.
> O visual, as animações, as cores, as fontes e os textos devem ficar idênticos a `src/` e às imagens em `docs/referencia/`.
> Copie `src/scene/` sem reescrever os shaders nem as posições da câmera. Mantenha um único canvas fixo.
> Não redesenhe nada e não troque elementos por componentes visuais do Quasar.
> Ao terminar, compare cada capítulo com a imagem de referência, em 1440x860 e 390x844.

## 7. Conferência

- [ ] Os 9 capítulos batem com as imagens de referência
- [ ] A animação funciona descendo e subindo
- [ ] Títulos em Archivo largo, capítulo 07 em Newsreader
- [ ] PT e EN trocam tudo, inclusive as telas dos produtos
- [ ] Menu do celular abre e fecha
- [ ] Os nomes das cinco camadas acompanham o objeto 3D
- [ ] Sem rolagem lateral em 360 px
