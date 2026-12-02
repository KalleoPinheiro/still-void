---
"@still-void/ui": patch
---

`cn` agora é só `clsx`: o `tailwind-merge` saiu das dependências. Os componentes usam apenas classes `sv-*`, que o `tailwind-merge` não sabe mesclar, então ele não resolvia nenhum conflito e custava ~26 KB minificados em qualquer import que usasse `cn` (ex.: `Button` caiu de 27.900 B para 1.681 B min, medido com esbuild resolvendo o pacote). Quem passava utilitários Tailwind conflitantes em `className` (ex.: `p-2 p-4`) passa a receber as duas classes, como em qualquer `clsx`.
