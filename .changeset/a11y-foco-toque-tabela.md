---
"@still-void/ui": patch
---

Acessibilidade:
- `DialogContent`, `AlertDialogContent` e `BottomSheetContent` devolvem o foco ao elemento que estava focado ao abrir, inclusive quando o diálogo é controlado e aberto sem `Trigger` (`onCloseAutoFocus` com `preventDefault()` continua desligando isso).
- Alvos de toque: `.sv-logo`, `.sv-footer__link` e `.sv-link` têm no mínimo 24px de altura (WCAG 2.5.8) e 44px em telas < 64rem ou ponteiro grosso; os botões de fechar de diálogo e toast têm no mínimo 24×24.
- Campos (`.sv-field`) usam no mínimo 16px de fonte em telas < 64rem ou ponteiro grosso, o que evita o zoom automático do iOS Safari.
- `Table` declara papéis ARIA explícitos (`table`, `rowgroup`, `row`, `cell`, `columnheader`/`rowheader`), então a variante empilhada (que troca o `display`) não perde a semântica de tabela no Safari/VoiceOver.
- O trigger do `Select` alinha o texto à esquerda, como os outros campos.
