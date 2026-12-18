# Processo de trabalho dos agentes e tasks no Linear

> Vale para qualquer LLM ou pessoa que trabalhe no repositório. A seção "Como trabalhamos" do
> [`CLAUDE.md`](../../CLAUDE.md) tem as regras em uma linha cada; aqui está como cumprir cada uma (§ 1), como as
> tasks andam no Linear e no GitHub (§ 2) e o que as regras deny barram (§ 3). Release e changesets seguem o
> [`CONTRIBUTING.md`](../../CONTRIBUTING.md). Se este arquivo divergir do Linear ou do GitHub, o remoto vale e quem
> notar corrige aqui.

## 1. Regras de trabalho

Inspiradas em "How I use Claude Code to build apps", de Addy Osmani, as mesmas do EstomaSysTech, adaptadas a uma
biblioteca que dois apps consomem (o blog e o EstomaSysTech).

| Regra | Como cumprir |
| --- | --- |
| **Peça o resultado inteiro** | Leia o pedido como o resultado que o dono quer ver pronto, não como a primeira issue do caminho. Se o objetivo não cabe em um parágrafo, faça as perguntas antes de escrever código. Escolha técnica dentro do escopo, você decide e registra na task. |
| **Prove que terminou** | Rode `npm run verify` ([skill `verify`](../../.claude/skills/verify/SKILL.md)) e cole o `RESUMO.md` no PR, com os prints anexados no PR (os links do resumo apontam para a pasta local, que o git ignora). Mudou componente ou CSS: `--stories <componente>` (prints 360 e 1280, dark e light). Mudou `exports`, tipos, classe `sv-*` ou variável `--sv-*`: `--consumidores` (o tarball do branch no blog e no EstomaSysTech, com typecheck e testes). Veredito REPROVADO não é entrega. |
| **Decisão do dono** | *Port, don't redesign*: valor de token, nome de classe ou variável, bump major e qualquer escolha visual são do Kalléo. Monte as opções com prós, contras e a recomendação, e siga com o que não depende da resposta. |
| **Revisão com prova** | Todo achado de revisão (bot, the-judge ou outro agente) traz a reprodução: comando, teste que falha ou passo a passo. O procedente vira correção no PR ou task nova. No máximo 3 rodadas; o que sobrar vai para o dono. |
| **Eventos, não lembretes** | Depois de abrir o PR, assine a atividade dele (eventos de CI, revisão e comentário) e encerre o turno; o evento acorda a sessão. Não use `sleep`, laço de consulta nem lembrete periódico para saber se o CI terminou. Check vermelho: corrija no mesmo PR e empurre uma vez com todas as correções. |
| **Merge com CI verde e o sim do dono** | Merge só com todos os checks verdes no head final e o sim do Kalléo. O PR `chore: version packages` publica no npm ao entrar, então é sempre o clique dele. Canary (label `canary` ou workflow Snapshot) também publica: só com o sim dele. |
| **O que estava faltando?** | Quando algo falhar ou travar, responda essa pergunta na task e proponha virar regra: lint, teste de contrato em `tests/` (o padrão do repo, como `tests/package-contract.test.ts`), skill, ou lição em `.specs/LESSONS.md`. Regra de todo turno vira uma linha no `CLAUDE.md`. |
| **Notas em dia** | Objetivo, decisões, o que falhou e o próximo passo ficam onde o próximo agente procura: a task no Linear (descrição e comentários) e `.specs/STATE.md` para decisão de arquitetura. |

Nada de segredo, token ou credencial em task, issue, PR ou doc: o repositório é público.

## 2. Tasks no Linear

O fluxo comum aos repositórios do dono (workspace, time Dev, projeto Design System, labels, sincronização e cycles)
está no [`AGENTS.md`](../../AGENTS.md). Esta seção só diz como uma task deste repo anda por ele.

### Estados no time Dev

| Estado | Para uma task deste repo |
| --- | --- |
| Triage | chegou agora (issue nova no GitHub); triar no mesmo dia |
| Backlog | triada, ainda não pronta para pegar |
| Planejada/Brief | pronta para pegar: escopo claro, sem dependência aberta |
| Em andamento | há branch ou PR aberto |
| Homologação | mergeada na `main`, esperando o PR `chore: version packages` |
| Em produção | numa versão publicada no npm (`latest`) |
| Canceled / Duplicate | não será feita / repetida de outra |

### Ciclo de uma task

1. **Criar.** Abra a issue no GitHub deste repo, com título que um consumidor da biblioteca entende. Ela aparece no
   Linear (time Dev); lá ela ganha o projeto Design System e as labels `repo:design-system` e `tipo:*`. Antes,
   procure se já existe. Task criada direto no Linear não ganha espelho aqui.
2. **Pegar.** Confira que ninguém está nela, mova para "Em andamento" e comente `Assumida: <agente>, branch <nome>`.
3. **Branch e PR.** Branch com o id da task (por exemplo `dev-123-<slug>`). No corpo do PR, `Fixes DEV-N` e
   `Refs #N` (a issue do GitHub), mais a evidência do `verify`.
4. **Merge.** A task vai para Homologação.
5. **Release.** Quando o PR `chore: version packages` entra e a versão aparece no npm, mova as tasks do lote para
   "Em produção" com a versão (`vX.Y.Z`) no comentário.

Trabalho pequeno que nasceu sem task (ajuste de processo, dependência) também ganha uma, para o quadro mostrar tudo o
que está na `main` fora do npm.

### Sem o conector do Linear

Use o GitHub: leia a issue, comente nela a reserva e o andamento e diga no PR que a task `DEV-N` não foi atualizada.
O próximo agente com o conector acerta o Linear.

## 3. Regras deny

`.claude/settings.json` nega por prefixo e `.claude/hooks/block-dangerous.sh` confere o comando inteiro, sem aspas e
cada `gh api` por vez, antes de cada `Bash`. Juntos barram:

- **git destrutivo:** push com destino `main` (de qualquer origem, como `feature:main`), force push (`--force`,
  `--force-with-lease`, `-f`, `+ref`), apagar branch remoto, push de tags (`--tags`, `--follow-tags`, `v1.2.3`),
  `reset --hard`, `clean -f`, `branch -D`, `checkout .`/`restore .`, `--no-verify`, `rm -rf`.
- **publicação:** `npm publish`/`unpublish`/`deprecate`/`dist-tag`, `changeset publish`/`version`/`tag`,
  `npm run release`/`version-packages`, `gh workflow run` (o Snapshot publica canary), `gh release` e a label `canary`
  (também dentro de uma lista, como `bug,canary`, no `gh pr edit` e no `gh pr create`; `gh pr list --label canary` só
  filtra e passa).
- **configuração do repositório:** `gh repo edit`, mudança na proteção de branch ou nos rulesets (só leitura com
  `-X GET` passa) e `DELETE` pela API, com `-X` ou `--method`, em qualquer ordem.

Só o `release.yml` e o `snapshot.yml` publicam, pelo Trusted Publishing. Se o trabalho precisar de um desses passos,
peça ao dono.

Esses guardas pegam engano, não são fronteira de segurança: olham só o texto do comando, então um `git push` sem
destino que a configuração do git manda para a `main` passa por eles. Quem garante a `main` é a proteção de branch no
GitHub; o agente sempre empurra com o branch de destino escrito (`git push -u origin <branch>`).
