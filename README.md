# João Pedro Brum

Autobiografia digital em nove capítulos, conduzida pelo scroll, em um único mundo 3D.
Vue 3, Quasar e Vite, com GSAP, Lenis e Three.js.

## Rodar

Requer Node.js 20.19+ ou 22.12+.

```bash
npm install
npm run dev
```

`npm run build` confere os tipos e gera a versão final em `dist/`. `npm run preview` serve essa versão.

## Estrutura

```
index.html                 casca da página e fontes
src/main.ts                Vue + Quasar; define a ordem do CSS
src/App.vue                monta o canvas, o cabeçalho, o medidor e os capítulos
src/boot/motion.ts         GSAP, ScrollTrigger e detecção de movimento reduzido
src/composables/           idioma, posição na história, rolagem suave, animações
src/components/            canvas 3D, cabeçalho, medidor, rótulos, bloco de história, palavras animadas
src/chapters/              um componente por capítulo
src/content/content.js     todos os textos em inglês e português, produtos, perguntas e camadas
src/scene/                 mundo 3D: câmera, luz, GLSL, partículas e objetos
src/styles/                um arquivo por parte do site; index.css define a ordem
public/photo.jpg           fotografia do capítulo 07
docs/                      guia da conversão e imagens de referência
docs/original/             index.html e main.js de antes do Vue, só para consulta
```

## Alterações comuns

- **Texto:** edite `EN` e `PT` em `content.js`.
- **Foto:** substitua `public/photo.jpg` (retrato 3:4).
- **Novo produto:** adicione um item em `PRODUCTS`, em `content.js`. Ele recebe um objeto 3D genérico até ganhar um próprio em `products.js`.
- **Novo bloco em um capítulo:** use `<StoryBeat>` e ajuste `BEATS` em `scene.js`, que sincroniza a câmera.
