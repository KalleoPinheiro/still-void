---
"@still-void/ui": minor
---

Componente novo `PageHeader` (server-safe) para o cabeçalho de telas de app. Tem um título (`h1` por padrão; `headingLevel` aceita `h2` e `h3`) e slots opcionais `description`, `badge`, `leading` (ex.: link de voltar) e `actions`. O layout é mobile-first: os blocos ficam empilhados e passam a ficar lado a lado a partir de 40rem. Com `stackBadge`, um selo largo vai para a linha de baixo do título só por largura de tela, sem salto quando a fonte carrega. As classes são `.sv-page-header*`. Generaliza o `page-header.tsx` do estomasystech, usado em 28 arquivos.
