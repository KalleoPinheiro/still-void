---
name: verify
description: Proves a still-void delivery is done before the agent says so, and returns evidence the owner can check without running anything - the CI gates (lint, typecheck, tests, build, lint:package, check:treeshake), prints of the affected Storybook stories at 360 and 1280 px in dark and light, and, for public API changes, the branch's package (npm pack, never published) installed in the blog and in EstomaSysTech with their typecheck and tests. Use before declaring any component, CSS, token or export change ready, when asked to "prove it works", "mostre que terminou", "verify", "rode o verify", or when the PR needs screenshots. Do NOT use to publish a canary, to change tests, or as a substitute for the CI.
---

# verify

Prova que a entrega do design system terminou. Nenhuma mudança de componente, CSS, token ou `exports` é declarada
pronta sem a evidência desta skill no PR. O dono confere olhando o PR, sem rodar nada.

```bash
npm run verify                                        # gates do CI
npm run verify -- --stories button,dialog             # + prints do Storybook
npm run verify -- --consumidores                      # + blog e EstomaSysTech com o pacote do branch
npm run verify -- --stories field --consumidores blog # combinações valem
```

A evidência fica em `verify-evidencia/<branch>/` (ignorada pelo git):

- `RESUMO.md`: veredito, commit testado (e se havia mudança não commitada), tabela de gates, prints e tabela dos
  consumidores. É o que vai no PR; o commit dele tem de ser o head do PR.
- `resultado.json`: o mesmo em dados.
- `prints/<story>__<modo>__<largura>.png`: cada story em 360 e 1280 px, nos modos dark e light.
- `testes/*.log`: o log de cada etapa.

O veredito é **APROVADO** só se todos os gates passam, todos os prints saem e todos os consumidores passam. O comando
sai com código 0 só nesse caso. Com `--sem-gates` o melhor veredito é **PARCIAL**, que não vale como entrega.

`--saida <pasta>` muda o destino. A pasta tem de estar vazia ou ser de uma rodada anterior (o verify deixa nela o
arquivo `.verify-evidencia`); a raiz do repositório é recusada, e o verify só apaga o que ele mesmo escreveu: a marca lista os
arquivos da rodada anterior em `prints/` e `testes/`, e qualquer outro arquivo ali fica.

## Qual prova cada mudança pede

| Mudou | Rode |
| --- | --- |
| docs, testes, CI | `npm run verify` |
| componente, recipe ou CSS | `npm run verify -- --stories <componente>` (o id ou o nome do componente no Storybook) |
| `exports`, tipos, classe `sv-*`, variável `--sv-*`, peer ou `engines` | `npm run verify -- --stories <componente> --consumidores` |
| antes do merge do PR `chore: version packages` | `npm run verify -- --consumidores` na `main` |

`--consumidores` faz `npm pack` do branch, clona o blog e o EstomaSysTech (repositórios públicos, clone raso numa pasta
temporária), instala as dependências deles, troca o `@still-void/ui` pelo tarball e roda `typecheck` e `test` de cada
um. Nada é publicado e nada é enviado aos repositórios dos apps. O clone é temporário, mas os scripts e as
dependências dos apps rodam com as permissões de quem chama o verify: rode numa máquina ou contêiner de trabalho,
nunca onde há credencial que não pode vazar. Isso substitui o canary como prova: o canary
(label `canary` ou workflow Snapshot) publica no npm e só sai com o sim do dono.

## Regras

1. **Nunca altere um teste para fazê-lo passar.** Teste falhou, o veredito é REPROVADO: conserte o código.
2. **Não declare pronto com veredito REPROVADO.** Relate o que falhou, com a cauda do log.
3. **Não publique para provar.** Nada de canary, `npm publish` ou workflow disparado; as regras deny barram, e o
   `npm pack` basta.
4. **A skill não substitui o CI.** O CI do PR roda de novo os gates (lint, typecheck, testes, build, `lint:package`,
   `check:treeshake`), mais `npm audit` e o changeset. Prints do Storybook e consumidores ele não roda: a prova deles
   é só a do verify.
5. **Print é evidência, não teste visual.** Compare com o `DESIGN.md` (*port, don't redesign*): sem sombra, fonte certa,
   um acento por vez. Diferença de token é achado, não gosto.

## Ambiente

- Node 22 (`.nvmrc`) e `npm ci` feito.
- Os prints usam Chrome ou Chromium sem cabeça: `--chrome <caminho>`, a variável `CHROME`, o Chromium do Playwright
  (`npx playwright install chromium`) ou um Chrome do sistema. O Storybook é buildado (`npm run build-storybook`) e
  servido localmente em `127.0.0.1`, numa porta livre. O Chrome roda com sandbox; só como root o verify passa
  `--no-sandbox`, porque o Chrome não abre sem ele.
- `--consumidores` precisa de rede para clonar e instalar. O blog usa pnpm (chamado pelo `npx` na versão do
  `packageManager` dele); o EstomaSysTech usa npm.

## Relato

Ao relatar a entrega, cite o veredito, cole o `RESUMO.md` no corpo do PR e, se algo falhou, a cauda do log. Os links
dos prints no `RESUMO.md` apontam para a pasta local, que o git ignora: anexe as imagens no PR e troque os links pelos
anexos, senão quem revisa não vê os prints. Não diga "pronto" sem o veredito APROVADO.
