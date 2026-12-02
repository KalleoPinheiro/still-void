---
"@still-void/ui": minor
---

`ChartLine` ganha `strokeWidth` (padrão 2, como antes), `dash` (`'dashed'`, `'dotted'` ou um `stroke-dasharray`), `markers` (círculos nos pontos; `true` = raio 3) e `label` (vira `<title>` da série). Componentes novos `ChartLegend`/`ChartLegendItem` (lista HTML com amostra de cor, tracejado ou barra). Assim séries se distinguem sem depender só da cor (WCAG 1.4.1).
