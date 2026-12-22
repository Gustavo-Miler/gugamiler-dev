// https://astro.build/config
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://gugamiler.dev',
  output: 'static',
  image: { layout: 'constrained' },
  markdown: {
    // O Shiki remove a classe `language-mermaid`, que o script do case usa
    // para encontrar e renderizar os diagramas.
    syntaxHighlight: { type: 'shiki', excludeLangs: ['mermaid'] },
  },
});
