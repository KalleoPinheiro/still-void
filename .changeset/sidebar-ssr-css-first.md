---
"@still-void/ui": patch
---

`SidebarProvider` agora renderiza CSS-first no servidor. Antes da hidratação o HTML traz o `SidebarPanel` como `<aside>` em fluxo e `.sv-app-shell` sem `data-mobile`; uma media query nova em `style.css` esconde esse `<aside>` abaixo de 1024px até o JS montar a gaveta. No desktop a página já pinta com a sidebar no lugar e o conteúdo não salta mais para o lado depois de hidratar (o estomasystech media CLS ~0,18). Depois da hidratação nada muda: `matchMedia` decide entre `<aside>` e gaveta como antes. Com `breakpoint` customizado, o provider emite `data-breakpoint="<px>"` e um `<style>` inline equivalente, removido após a hidratação. `useSidebar().isMobile` vale `false` até hidratar (antes valia `true`), então espaçadores manuais que reservavam a largura da sidebar enquanto `isMobile` era `true` (ex.: `SidebarSpace` no estomasystech) viram no-op e podem ser removidos. Sem mismatch de hidratação.
