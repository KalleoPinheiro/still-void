---
"@still-void/ui": minor
---

Ilha de tema escuro: `data-theme="dark"` num elemento dentro de uma página clara agora aplica os tokens escuros (antes só `:root` os tinha, então a ilha continuava clara). Os tokens `*-ink` voltam a apontar para as cores de superfície, e o texto da ilha usa `--sv-text`. Para uma ilha clara dentro de página escura, ponha também `data-accent` na ilha.
