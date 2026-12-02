---
"@still-void/ui": minor
---

CSS por camada. Além de `style.css` (inalterado, continua sendo o caminho recomendado), o pacote exporta `@still-void/ui/css/<camada>.css`: `base`, `content`, `forms`, `controls`, `overlays`, `data`, `app-shell`, `toast` e `motion`. Cada arquivo é uma fatia contígua de `style.css`, e a concatenação na ordem acima é idêntica a ele. Um app que não usa sidebar nem toast pode importar só as camadas que usa (sempre `theme.css` antes, `base.css` primeiro e `motion.css` por último).
