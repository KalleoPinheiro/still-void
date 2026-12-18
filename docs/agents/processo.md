# Processo de trabalho dos agentes e tasks no Linear

> Vale para qualquer LLM ou pessoa que trabalhe no repositório. A seção "Como trabalhamos" do
> [`AGENTS.md`](../../AGENTS.md) tem as regras em uma linha cada; aqui está como cumprir cada uma (§ 1), como as
> tasks andam no Linear e no GitHub (§ 2) e o que as regras deny barram (§ 3). Release e changesets seguem o
> [`CONTRIBUTING.md`](../../CONTRIBUTING.md). Se este arquivo divergir do Linear ou do GitHub, o remoto vale e quem
> notar corrige aqui.

## 1. Regras de trabalho

Inspiradas em "How I use Claude Code to build apps", de Addy Osmani, as mesmas do EstomaSysTech, adaptadas a uma
biblioteca que dois apps consomem (o blog e o EstomaSysTech).

| Regra | Como cumprir |
| --- | --- |
| **Peça o resultado inteiro** | Leia o pedido como o resultado que o dono quer ver pronto, não como a primeira issue do caminho. Se o objetivo não cabe em um parágrafo, faça as perguntas antes de escrever código. Escolha técnica dentro do escopo, você decide e registra na task. |
| **Prove que terminou** | Rode `npm run verify` ([skill `verify`](../../.claude/skills/verify/SKILL.md)) e cole o `RESUMO.md` no PR. Mudou componente ou CSS: `--stories <componente>` (prints 360 e 1280, dark e light). Mudou `exports`, tipos, classe `sv-*` ou variável `--sv-*`: `--consumidores` (o tarball do branch no blog e no EstomaSysTech, com typecheck e testes). Veredito REPROVADO não é entrega. |
| **Decisão do dono** | *Port, don't redesign*: valor de token, nome de classe ou variável, bump major e qualquer escolha visual são do Kalléo. Monte as opções com prós, contras e a recomendação, e siga com o que não depende da resposta. |
| **Revisão com prova** | Todo achado de revisão (bot, the-judge ou outro agente) traz a reprodução: comando, teste que falha ou passo a passo. O procedente vira correção no PR ou task nova. No máximo 3 rodadas; o que sobrar vai para o dono. |
| **Eventos, não lembretes** | Depois de abrir o PR, assine a atividade dele (eventos de CI, revisão e comentário) e encerre o turno; o evento acorda a sessão. Não use `sleep`, laço de consulta nem lembrete periódico para saber se o CI terminou. Check vermelho: corrija no mesmo PR e empurre uma vez com todas as correções. |
| **Merge com CI verde e o sim do dono** | Merge só com todos os checks verdes no head final e o sim do Kalléo. O PR `chore: version packages` publica no npm ao entrar, então é sempre o clique dele. Canary (label `canary` ou workflow Snapshot) também publica: só com o sim dele. |
| **O que estava faltando?** | Quando algo falhar ou travar, responda essa pergunta na task e proponha virar regra: lint, teste de contrato em `tests/` (o padrão do repo, como `tests/package-contract.test.ts`), skill, ou lição em `.specs/LESSONS.md`. Regra de todo turno vira uma linha no `AGENTS.md`. |
| **Notas em dia** | Objetivo, decisões, o que falhou e o próximo passo ficam onde o próximo agente procura: a task no Linear (descrição e comentários) e `.specs/STATE.md` para decisão de arquitetura. |

Nada de segredo, token ou credencial em task, issue, PR ou doc: o repositório é público.

## 2. Tasks no Linear

### Quem guarda o quê

| Lugar | Guarda | Quem escreve |
| --- | --- | --- |
| **Linear, time Still Void (SV), projeto still-void** | a fila: prioridade, estado, dependência e a conversa da task | todo agente com o conector do Linear, e o dono |
| **Issue do GitHub** | o espelho 1:1 da task SV, criado pela sincronização GitHub↔Linear | a integração; agente sem o conector lê e comenta por aqui |
| **PR do GitHub** | o código, a evidência do `verify` e a revisão | o agente que entrega |

### Estados

| Estado | Quer dizer |
| --- | --- |
| Triage | chegou agora (issue nova no GitHub); triar no mesmo dia |
| Backlog | triada, ainda não pronta para pegar |
| Planejada/Brief | pronta para pegar: escopo claro, sem dependência aberta |
| Em andamento | há branch ou PR aberto |
| Homologação | mergeada na `main`, esperando o PR `chore: version packages` |
| Publicada | numa versão no npm (`latest`) |
| Canceled / Duplicate | não será feita / repetida de outra |

### Ciclo de uma task

1. **Criar.** Pelo Linear, no time SV, projeto still-void, com título que um consumidor da biblioteca entende. A
   sincronização cria a issue espelho no GitHub. Antes, procure se já existe.
2. **Pegar.** Confira que ninguém está nela, mova para "Em andamento" e comente `Assumida: <agente>, branch <nome>`.
3. **Branch e PR.** Branch com o id da task (o Linear sugere o nome, por exemplo `kalleopinheiro/sv-3-<slug>`). No corpo
   do PR, `Fixes SV-N` e `Refs #N` (a issue espelho), mais a evidência do `verify`. Não use `Closes #N`: ele fecha o
   espelho no merge e a task pula a Homologação.
4. **Merge.** A automação do time move a task para Homologação no merge.
5. **Release.** Quando o PR `chore: version packages` entra e a versão aparece no npm, mova as tasks do lote para
   "Publicada" e ponha a label da versão (`vX.Y.Z`). O espelho no GitHub fecha junto.

Trabalho pequeno que nasceu sem task (ajuste de processo, dependência) também ganha uma task SV, para o quadro mostrar
tudo o que está na `main` fora do npm.

### Sem o conector do Linear

Use o GitHub: leia a issue espelho, comente nela a reserva e o andamento e diga no PR que a task SV não foi atualizada.
O próximo agente com o conector acerta o Linear.

### Configuração do Linear (passo do dono)

Criar o time Still Void, ligar a sincronização de issues ao repositório still-void e a automação do PR (PR aberto ou em
rascunho leva a "Em andamento", merge a "Homologação") são configurações que só o dono muda. Até estarem ligadas, os
passos 1 e 4 são manuais.

## 3. Regras deny

`.claude/settings.json` nega por prefixo e `.claude/hooks/block-dangerous.sh` confere o comando inteiro antes de cada
`Bash`. Juntos barram:

- **git destrutivo:** push na `main`, force push (`--force`, `-f`, `+ref`), apagar branch remoto, push de tags,
  `reset --hard`, `clean -f`, `branch -D`, `checkout .`/`restore .`, `--no-verify`, `rm -rf`.
- **publicação:** `npm publish`/`unpublish`/`deprecate`/`dist-tag`, `changeset publish`/`version`/`tag`,
  `npm run release`/`version-packages`, `gh workflow run` (o Snapshot publica canary), `gh release` e a label `canary`.
- **configuração do repositório:** `gh repo edit`, proteção de branch, rulesets e `DELETE` pela API.

Só o `release.yml` e o `snapshot.yml` publicam, pelo Trusted Publishing. Se o trabalho precisar de um desses passos,
peça ao dono.
