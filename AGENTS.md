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

## Memória compartilhada — segundo cérebro (Obsidian)

A memória compartilhada entre agentes/LLMs deste projeto vive no vault unificado
**`KalleoPinheiro/obsidian-notes`** (repositório privado no GitHub:
https://github.com/KalleoPinheiro/obsidian-notes), não neste repositório nem na
memória interna de cada ferramenta. A referência primária é o **repositório** —
agentes podem rodar em máquinas remotas, CI ou outros ambientes sem clone local.

- **Acesso:** clone o repositório se não houver clone local; rode
  `git pull --rebase` antes de ler ou escrever e faça push ao terminar.
  No desktop do Kalléo o clone fica em `C:\Users\Cliente\Projects\obsidian-notes`,
  mas não assuma que esse caminho existe no seu ambiente.
- **Antes de escrever no vault:** leia o `AGENTS.md` da raiz do vault (contrato
  de zonas de escrita, schemas e segurança).
- **Antes de trabalhar neste projeto:** leia o hub `wiki/projects/still-void.md` e as
  últimas entradas do diário `wiki/team/` no vault.
- **Depois de trabalho relevante:** atualize o hub `wiki/projects/still-void.md`
  (estado atual, decisões, próximos passos); registre decisões como nota
  `type: decision` em `wiki/` referenciando o hub; devlogs de marcos e
  aprendizados reutilizáveis vão para `wiki/` / `wiki/concepts/`; e acrescente
  1 linha ao diário `wiki/team/YYYY-MM-DD.md` no formato
  `- HH:MM | <agente> | <área> | <resultado> | <commit/arquivo>`.
- **Sem acesso ao vault?** Se você não tiver acesso ao repositório privado,
  registre a atualização pendente (texto do hub + linha de diário) na descrição
  do PR deste projeto — nunca descarte a atualização.
- **Nunca:** escrever em `segundo-cerebro/**` (zona exclusiva do Krypto,
  somente leitura para os demais agentes); duplicar tarefas do Linear no vault
  (tarefas vivem no Linear, team Dev — o vault só referencia IDs `DEV-N`);
  commitar segredos ou dados de paciente/cliente; despejar transcrição de
  sessão — a memória é destilada (decisões, estado, aprendizados).
- **Commits no vault:** prefixo `docs(wiki): ...`; `git pull --rebase` antes de
  editar; nunca force-push; mudanças estruturais via branch + PR.
