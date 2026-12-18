# AGENTS.md — Still Void (design system)

> Entry point for any LLM/agent working in this repository. Read `CLAUDE.md` for the
> design-system rules (tokens, recipes, release flow) — they bind every change. This file adds
> the multi-project orchestration workflow shared with the owner's other repositories.

## Linear + GitHub workflow (multi-project orchestration)

Updated 2026-12-18. Still Void is one of the owner's products orchestrated in a single Linear
workspace ("Task board", slug `estomasystech`) with **one team: Dev (key `DEV`)** — issue IDs
are `DEV-N`.

- Linear project for this repo: **Design System**, under the initiative **Produtos próprios**
  (together with `estomasystech`). Sibling project: `Blog` (initiative **Presença e conteúdo**).
- Every task for this repo carries labels `repo:design-system` and a `tipo:*` label
  (`tipo:bug`, `tipo:feature`, `tipo:chore`, `tipo:conteudo`, `tipo:pesquisa`).
- GitHub Issues sync: this repo is one-way on creation (GitHub → Linear); updates sync both ways.
  The team's default/two-way repo is `estomasystech`, so open design-system issues **here on
  GitHub** — they appear in Linear automatically. Do not create tasks directly in Linear
  expecting a GitHub mirror in this repo.
- Branches/PRs reference the Linear issue ID (e.g. `dev-123-slug`, `Fixes DEV-123`).
- Cycles are 1 week, shared across all projects; the owner's focus view is `Minha semana` in Linear.
- Consumers: `estomasystech` and `blog.kalleopinheiro.dev` use `@still-void/ui`. Breaking changes
  follow the Changesets flow in `CONTRIBUTING.md` and need the owner's approval before release.
  Never publish or merge on your own.
