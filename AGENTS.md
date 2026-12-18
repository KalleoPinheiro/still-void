# AGENTS.md — Still Void UI

> Fonte única das instruções para qualquer agente (Claude, Codex, Gemini, Cursor, Copilot) e para pessoas.
> `CLAUDE.md` e `GEMINI.md` só importam este arquivo. Regra nova de projeto entra aqui ou num arquivo
> linkado daqui, nunca num arquivo por ferramenta.

`@still-void/ui` — a React/Next.js-first design system, ported literally from the `blog.kalleopinheiro.dev` "Still Void" prototype. Built on shadcn/ui, it splits into a server-safe entry (`@still-void/ui/react`, no hooks, renders in Next.js Server Components) and a `'use client'` entry (`@still-void/ui/react/client`). The package was framework-agnostic through `1.x`; the `2.0` breaking change (see [docs/migration-v1-to-v2.md](docs/migration-v1-to-v2.md)) removed the bare framework-agnostic core entry point in favor of this React/Next.js-only positioning — tokens and recipes still stay plain TypeScript/CSS underneath the React layer, but there is no public non-React entry point anymore.

## Design Context

- [PRODUCT.md](PRODUCT.md) — register (product), users (dev consumers of the library), positioning (React/Next.js-first + RSC-safe), anti-references, design principles.
- [DESIGN.md](DESIGN.md) — visual system: dark-first near-black palette, one switchable accent (`data-accent`), Sora/Manrope/JetBrains Mono, zero shadows, `.sv-gradient-border` as the one deliberate signature flourish.

Read both before making component or visual decisions. In one line: **port, don't redesign** — every token value is literal from the spec; approximating a color "for elegance" is a regression.

## Release

Versioning and publishing are automated with Changesets + GitHub Actions — see [CONTRIBUTING.md](CONTRIBUTING.md) for the full flow. The rules that bind every change:

- **Every change under `src/` or `scripts/` needs a changeset** (`npm run changeset`). CI fails the PR otherwise. Write the description for a consumer of the library — it ships verbatim in the changelog.
- **Never hand-edit `version` in `package.json` or `CHANGELOG.md`.** Both are generated; `npm run version-packages` and the release workflow own them.
- **Bump levels:** patch = bug/a11y/CSS fix with no rename; minor = new component, recipe, token, prop or export; major = removing or renaming an export, an `sv-*` class or a `--sv-*` variable, or raising `engines.node`/peer ranges. A token value **corrected against the spec is a patch**; a token value **changed by aesthetic choice is a major** — that is the versioning form of *port, don't redesign*.
- **The `exports` map is public API.** Its five subpaths, plus the `sv-*` classes and `--sv-*` variables, are what consumers depend on. `npm run lint:package` (publint + are-the-types-wrong) runs in CI and must stay green.

## Comandos

| Comando | Quando |
| --- | --- |
| `npm run lint` / `npm run typecheck` / `npm test` | antes de abrir o PR (o CI roda os mesmos) |
| `npm run build` / `npm run lint:package` / `npm run check:treeshake` | mudou `src/`, `exports` ou CSS |
| `npm run changeset` | toda mudança em `src/` ou `scripts/` |
| `npm run verify` | antes de dizer que uma entrega está pronta ([skill `verify`](.claude/skills/verify/SKILL.md)) |
| `npm run storybook` | conferir componente nos modos dark e light e nos acentos |

## Como trabalhamos (qualquer agente)

Detalhe e passo a passo em [`docs/agents/processo.md`](docs/agents/processo.md).

- **Peça o resultado inteiro.** Trate o pedido como o resultado que o dono quer ver pronto; se o objetivo não cabe em um parágrafo, faça as perguntas antes de escrever código.
- **Prove que terminou.** Toda entrega volta com a evidência do `npm run verify`: gates do CI; prints do Storybook em 360 e 1280 px, dark e light, quando muda componente ou CSS; e o pacote do branch instalado no blog e no EstomaSysTech quando muda API pública. Sem prova, não está pronta.
- **Decisão de gosto ou de produto é do dono.** *Port, don't redesign*: valor de token, nome de classe ou variável e bump major são decisões do Kalléo; leve as opções com a recomendação.
- **Eventos, não lembretes.** Acompanhe PR e CI pelos eventos do GitHub (assinatura de atividade do PR, webhook), nunca por `sleep`, laço de consulta ou lembrete periódico.
- **Merge só com CI verde e o sim do dono.** Nada vai direto para a `main`. O PR `chore: version packages` publica no npm ao entrar: esse merge é sempre do Kalléo. Canary (label `canary` ou o workflow Snapshot) também publica: só com o sim dele.
- **Tasks no Linear.** A fila e o estado de cada task moram no Linear (time Still Void); a issue do GitHub é o espelho 1:1. Branch com o id da task e, no PR, `Fixes SV-N` e `Refs #N`.
- **O que estava faltando?** Quando algo falhar ou travar, proponha virar regra: lint, teste de contrato em `tests/`, skill, ou lição em `.specs/LESSONS.md`.

As regras deny de `.claude/settings.json` e o hook `.claude/hooks/block-dangerous.sh` barram push na `main`, force push, `reset --hard`, publicação no npm e disparo de workflow. Não contorne: peça ao dono.
