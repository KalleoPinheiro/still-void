---
"@still-void/ui": minor
---

Links seguros: novo `safeHref` (server-safe) troca por `"#"` qualquer `href` com `javascript:`, `vbscript:` ou `data:` (já normalizado como o navegador faz, com espaços e caracteres de controle). `Logo`, `Header`, `Footer`, `PostCard`, `FeaturedPostCard`, `TextLink` e `PaginationLink` passam o `href` por ele, inclusive com `linkAs`/`asChild`. Hrefs relativos, âncoras, `http(s):`, `mailto:` e `tel:` não mudam.
