---
"@still-void/ui": patch
---

Cascata por `@layer` em vez de `!important`:
- `shadcn-overrides.css` deixa de usar `!important`. As regras passam para a camada `sv-overrides`, declarada depois das camadas do Tailwind v4, então continuam vencendo os utilitários `shadow-*` em qualquer ordem de import. Um `shadow-lg!` explícito ou o CSS próprio do app (fora de camada) agora vencem.
- `.sv-gradient-border` vai para `@layer components`: `rounded-*` e `bg-*` do Tailwind no mesmo elemento passam a vencer o raio/fundo padrão. Antes a classe ficava fora de camada e ganhava dos utilitários, motivo pelo qual o blog mantinha uma cópia local.

Verificado no Chrome nas duas ordens de import.
