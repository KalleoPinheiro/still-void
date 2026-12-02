---
"@still-void/ui": minor
---

Integração com o roteador do app sem reimplementar componentes. `Button` e `Badge` ganham `asChild` (via `Slot`, server-safe), e há um componente novo, `TextLink` (`.sv-link`, também com `asChild`). `Logo`, `Header`, `Footer`, `PostCard` e `FeaturedPostCard` aceitam `linkAs` (ex.: `linkAs={Link}` do `next/link`), tipado pelos novos `LinkComponent`/`LinkComponentProps`. `PostCard` e `FeaturedPostCard` ganham `meta` (substitui a linha de data/tempo de leitura) e `FeaturedPostCard` ganha `eyebrow`. Os textos de `Hero` (`eyebrow`, `title`, `description`) aceitam `ReactNode`. Sem `linkAs`/`asChild` o HTML é o mesmo de antes.
