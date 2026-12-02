---
'@still-void/ui': patch
---

`Progress` anima o preenchimento com `transform: scaleX` em vez de `width`, evitado o recálculo de layout a cada tick. Com `prefers-reduced-motion: reduce`, a transição continua desligada (já era o caso no CSS).
