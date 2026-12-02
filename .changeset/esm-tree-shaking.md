---
"@still-void/ui": patch
---

Build ESM com um módulo por arquivo: `@still-void/ui/react` e `@still-void/ui/react/client` agora são tree-shakable. Importar só o `ThemeToggle` do entry client caía de ~169 KB minificados (~53 KB gzip) — o entry inteiro, com Select, DropdownMenu, Dialog, Toast e as dependências Radix — para menos de 1 KB; `Dialog` sozinho sai com ~79 KB (antes ~168 KB). Os exports públicos, os tipos (`.d.ts`/`.d.cts` idênticos aos da 3.5.1), os cinco subpaths e a diretiva `'use client'` do entry client continuam iguais; nenhum consumidor precisa mudar nada. O CJS continua em arquivo único. Os módulos internos ficam em `dist/react/_modules/` e `dist/react/**/chunk-*.js`, fora do mapa `exports` — não importe esses caminhos.
