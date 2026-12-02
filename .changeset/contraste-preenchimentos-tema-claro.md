---
"@still-void/ui": patch
---

Tema claro: o `Badge` padrão e as variantes `destructive` do `Button` e do `Badge` passam a pintar o fundo com o tom "ink" do matiz (`--sv-accent-ink`, `--sv-danger-ink`) em vez do tom de superfície (`--sv-accent`, `--sv-danger`). O texto claro (`--sv-bg`) sobre esses fundos media 1,79:1 (badge, cyan) e 2,93:1 (destructive) e agora passa de 4,5:1 (WCAG AA) com qualquer `data-accent`. No tema escuro os dois tons são idênticos, então nada muda visualmente. O hover de `Button` `accent` e `destructive` e do `Badge` `destructive` passa a misturar o fundo com `--sv-text` em vez de `transparent`: no tema claro o hover do `accent` caía para ~4,2:1 e agora também fica acima de 4,5:1. Nenhuma classe ou variável foi renomeada.
