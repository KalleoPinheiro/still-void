# STATE

## Decisions

### AD-001
- **Decision**: Componentes do pacote são estilizados por **classes `sv-*` com CSS real** em `src/css/style.css`, dirigido por `var(--sv-*)`. Classes utilitárias Tailwind não são o mecanismo de estilo base de nenhum componente.
- **Reason**: `DESIGN.md` §7 ("Don'ts") proíbe explicitamente exigir Tailwind para usar um componente. Além da lei escrita, é a única forma de o componente seguir `[data-theme]`/`[data-accent]` sem configuração do consumidor — a camada shadcn atual está travada na paleta dark porque os tokens no `tailwind.config.ts` são hex literais.
- **Trade-off**: Perde-se a colagem direta de código shadcn upstream (que vem em utilitárias). Cada componente portado exige escrever a regra CSS equivalente, e a superfície de `style.css` cresce.
- **Scope**: Todos os componentes exportados por `@still-void/ui/react` e `@still-void/ui/react/client`.
- **Date**: 2026-08-22
- **Status**: active

### AD-002
- **Decision**: Primitivos de formulário sem necessidade real de estado (`NativeSelect`, `Textarea`, `Checkbox`, `RadioGroup`, `RadioGroupItem`, `FileInput`, família `Table`) são **nativos e server-safe**, exportados de `@still-void/ui/react`. Radix só entra quando o comportamento é impossível no elemento nativo (combobox com portal, dialog, menu, tooltip, tabs).
- **Reason**: Um `<input type="checkbox">` dentro de um `<form>` com Server Actions não precisa de JS. Usar Radix ali custaria uma boundary `'use client'` e uma dependência de runtime por controle — exatamente o argumento que o relatório do VittaFlow usou para rejeitar `Select` como substituto de `<select>`. Aplicar o mesmo raciocínio a checkbox e radio é consistência, não exceção.
- **Trade-off**: Indicador de check/radio fica limitado ao que `accent-color` e pseudo-elementos permitem; não há ícone customizado. Um par Radix pode ser adicionado depois em `/react/client` com nomes distintos, sem conflito.
- **Scope**: Catálogo de componentes; decide o entry point (`/react` vs `/react/client`) de todo primitivo novo.
- **Date**: 2026-08-22
- **Status**: active

### AD-003
- **Decision**: `NativeSelect` (campo `<select>`) e `Select` (combobox Radix) **coexistem** como componentes distintos com propósitos declarados. Nenhum é depreciado em favor do outro.
- **Reason**: São contratos diferentes: um é campo de formulário serializável por `FormData` e operável por `userEvent.selectOptions`; o outro é combobox com listbox em portal e visual controlado. Forçar um a substituir o outro quebra um dos dois usos.
- **Trade-off**: Dois componentes com nome parecido no catálogo — mitigado por documentação explícita da diferença.
- **Scope**: Catálogo e documentação.
- **Date**: 2026-08-22
- **Status**: active

### AD-004
- **Decision**: Valores visuais herdados de defaults do Tailwind/shadcn (não do spec Still Void) podem ser reancorados na escala de tokens do sistema, e isso é classificado como **`patch`** (correção contra a spec), não `major`. Toda reancoragem é declarada nominalmente no changeset.
- **Reason**: `CONTRIBUTING.md` distingue "valor corrigido contra a spec = patch" de "valor mudado por escolha estética = major". `DESIGN.md:194` declara que nenhum primitivo de `Button`/`Input` foi especificado na v1 — logo os valores atuais são defaults vazados, não spec. O caso concreto é `text-sm` (14px, default do Tailwind) → `var(--sv-text-base)` (15px).
- **Trade-off**: Consumidor pode notar diferença de 1px na tipografia do campo sem um bump major avisando. Mitigado por changeset explícito.
- **Scope**: Migração da camada shadcn para CSS `sv-*`.
- **Date**: 2026-08-22
- **Status**: active

### AD-005
- **Decision**: Estado visual de foco no sistema é `outline: 2px solid var(--sv-accent-ink)` com `outline-offset: 2px` — nunca `box-shadow`, nunca as utilitárias `ring-*` do Tailwind.
- **Reason**: `box-shadow` é proibido pela Flat-By-Default Rule; `ring-*` do Tailwind é implementado com `box-shadow` e, no config atual do pacote, referencia uma cor (`accent`) que não existe — resultado: nenhum foco visível hoje, falha de WCAG 2.4.7. `--sv-accent-ink` é o token já validado para ≥4.5:1 nos dois temas.
- **Trade-off**: `outline` não acompanha `border-radius` em navegadores muito antigos; aceitável para o baseline suportado.
- **Scope**: Todos os componentes interativos e focáveis.
- **Date**: 2026-08-22
- **Status**: active

### AD-006
- **Decision**: Um componente server-safe pode expor **`as`** (union fechada de tags) **e** **`asChild`** (via `@radix-ui/react-slot`), e `@radix-ui/react-slot` passa a ser dependência **direta**. `as` cobre a troca de tag; `asChild` cobre composição arbitrária (`next/link`, componente do consumidor). Quando ambos forem passados, `asChild` vence e `as` é ignorado.
- **Reason**: Decisão do usuário em 2026-08-23, sobre a alternativa de escolher só um. Verificado antes de aceitar: `@radix-ui/react-slot@1.3.3` não tem diretiva `'use client'`, não usa nenhum hook e depende só de `@radix-ui/react-compose-refs` — logo é compatível com AD-002 e não força boundary client. Hoje o Slot já existe como transitiva (via `react-dialog`, `react-select`, `react-menu`, `react-primitive`); promovê-lo a direta remove a fragilidade de depender de uma transitiva que o Radix pode reorganizar.
- **Trade-off**: `Card` passa a ser o primeiro componente server-safe com dependência de runtime, e a superfície de API dobra em um componente que hoje só tem `className`. Exige documentar quando usar cada um. Precedência `asChild` > `as` precisa ser testada, não só documentada.
- **Scope**: Todo componente do catálogo que precise trocar o elemento renderizado.
- **Date**: 2026-08-23
- **Status**: active

### AD-007
- **Decision**: Divergência entre documentação e artefato publicado é resolvida **na direção que agrega**, quando a capacidade é genuinamente desejada. Caso concreto: `docs/design-system.md` anuncia a família `AlertDialog` e `@radix-ui/react-alert-dialog` está em `dependencies`, mas nenhum símbolo existe em `src/` — resolve-se **portando e exportando** o componente, não apagando a linha da doc.
- **Reason**: Decisão do usuário em 2026-08-23. Confirmação destrutiva é lacuna real de um design system, e o consumidor (VittaFlow) hoje usa `window.confirm` para operações destrutivas em prontuário. A dependência já está instalada e paga.
- **Trade-off**: Mais superfície de API para 0 call sites atuais. A alternativa (remover a dep) economizaria 108K de install por consumidor. Custo aceito porque a lacuna funcional é real.
- **Scope**: Catálogo; e como precedente para futuras divergências doc↔artefato.
- **Date**: 2026-08-23
- **Status**: active

### AD-008
- **Decision**: `FileInput` **mantém** o comportamento atual (`<input type="file">` visível, botão nativo via `::file-selector-button`) como default, e **ganha uma variante** para o padrão `label` + input escondido com rótulo em `children`. Nenhum consumidor quebra.
- **Reason**: Decisão do usuário em 2026-08-23. As duas abordagens são legítimas: a atual mantém o controle nativo acessível por padrão; a pedida no relatório dá controle visual total e alvo de clique maior, e é o workaround que o VittaFlow já usa.
- **Trade-off**: Mais superfície de API e mais teste para 2 call sites. O modo de input escondido exige cuidado extra de a11y — foco visível no `label` e exposição do arquivo escolhido.
- **Scope**: `FileInput`.
- **Date**: 2026-08-23
- **Status**: active — execução confirmada para a **rodada 3** (2026-08-24); fora da rodada 2

### AD-009
- **Decision**: Abrir/fechar dos componentes com portal (`Dialog`, `AlertDialog`, `Select`, `DropdownMenu`, `Tooltip`) anima com **fade mínimo**: transição de `opacity` dirigida por `[data-state="open"|"closed"]`, com `var(--sv-duration-fast)` e `var(--sv-ease-hover)`, zerada dentro de `@media (prefers-reduced-motion: reduce)`. Nada de zoom, slide ou translate.
- **Reason**: Decisão do usuário em 2026-08-24. `DESIGN.md:192` só permite motion quando ela carrega estado — abrir/fechar é exatamente isso, enquanto zoom/slide é decoração. Custo zero de regressão: as classes `animate-in`/`zoom-*`/`slide-*` que os componentes emitem hoje dependem de `tailwindcss-animate`, que **nunca esteve instalado** neste repo, logo nada anima atualmente.
- **Trade-off**: Perde-se o "feel" do shadcn upstream, que é o que a maioria dos consumidores reconhece. Em troca, ~60 linhas de keyframes a menos e uma regra de motion que o design system consegue defender.
- **Scope**: Toda camada visual de componente com estado aberto/fechado.
- **Date**: 2026-08-24
- **Status**: active

### AD-010
- **Decision**: `lucide-react` entra como **dependência direta**, e o design system expõe um componente **`Icon`** server-safe (`name` de union fechada sobre um set curado, `size`, `label`) sobre a classe `.sv-icon`. Ícone é `currentColor`, tamanho vem de `var(--sv-space-*)`, `aria-hidden` por padrão e `role="img"` + `aria-label` quando `label` é passado. Cada ícone é importado nominalmente do lucide — nunca `import * as`.
- **Reason**: Decisão do usuário em 2026-08-24, com o custo declarado na mesa (31 MB desempacotado no `node_modules` de todo consumidor). Objetivo explícito: padronizar o uso de ícones também nas aplicações consumidoras, não só dentro do pacote. `lucide-react` é o padrão de fato do shadcn, tem zero dependências e trata `react` como peer.
- **Trade-off**: 31 MB de install para quem usa só `Button` e `Card` — 300× o peso do `@radix-ui/react-alert-dialog` que o próprio intake tratou como problema. O bundle final continua ~1 KB por ícone graças ao tree-shaking, então o custo é de disco/instalação, não de runtime. `Icon` com set curado (em vez de re-export nomeado por ícone) mantém a API pública pequena: ampliar o set é `minor`, e nenhum ícone individual vira export que só sai em `major`.
- **Scope**: Camada de ícones do pacote e todo componente que precise de indicador visual.
- **Date**: 2026-08-24
- **Status**: superseded by AD-013 (a premissa de que o `lucide-react` era server-safe não se sustentou)

### AD-011
- **Decision**: `@still-void/ui/tailwind.css` é publicado contendo **apenas** um bloco `@theme` que mapeia `--color-sv-*`, fonte, espaçamento e raio para `var(--sv-*)`. Sem `@source` e sem os aliases `--color-background`, `--color-ring`, `--color-destructive`, `--color-destructive-foreground`. O peer `tailwindcss` volta a `>=3`, seguindo opcional, e `@still-void/ui/tailwind-preset` (v3) continua exportado.
- **Reason**: Decisão do usuário em 2026-08-24. Depois de migrar a família client para CSS `sv-*`, o `dist` não emite mais nenhuma classe Tailwind — o `@source` pedido pelo relatório não teria o que varrer, e os quatro aliases existiam só por causa das classes que a migração elimina. O arquivo deixa de servir o pacote e passa a servir o **código do consumidor**, que quer `bg-sv-surface` nos componentes dele.
- **Trade-off**: Diverge do bloco literal que o relatório do VittaFlow pediu; se algum consumidor já tiver copiado aquele bloco à mão, os quatro aliases continuam do lado dele (o que é correto — são apelidos do app, não do design system).
- **Scope**: Superfície de integração com Tailwind.
- **Date**: 2026-08-24
- **Status**: active

### AD-012
- **Decision**: A superfície Tailwind do pacote é **v4-only**. `peerDependencies.tailwindcss` passa de `>=3 <4` para **`>=4`** (seguindo opcional), e `@still-void/ui/tailwind-preset` é **removido** — junto com `src/tailwind-preset.ts`, sua entry em `tsup.config.ts`, o `typesVersions` correspondente e a raiz `tailwind.config.ts`. A rodada 2 publica **`v3.0.0`**.
- **Reason**: Decisão do usuário em 2026-08-24: lib e consumidores ficam sempre em Tailwind v4+. O preset é formato v3 e o v4 **ignora** `corePlugins.preflight` — mantê-lo exportado sob peer v4 seria publicar uma armadilha, porque carregá-lo num app v4 reativa o Preflight e briga com `style.css`. O repo já usa `tailwindcss ^4.3.3` em devDependencies, então o lado da lib só precisa parar de carregar o artefato v3.
- **Trade-off**: Consumidor em Tailwind v3 fica preso na linha `2.x`. Estreitar peer e remover export são as duas formas canônicas de `major` segundo o CONTRIBUTING, então a rodada deixa de ser `patch`+`minor` e vira `v3.0.0`. Efeito colateral: `tests/tailwind-config-contract.test.ts` inteiro e os blocos de preset em `tests/package-contract.test.ts` são apagados — única exceção autorizada à regra de que editar teste existente é regressão de API, porque aqui a remoção da API **é** a decisão.
- **Scope**: Integração com Tailwind, faixa de peers e política de versionamento da rodada 2.
- **Date**: 2026-08-24
- **Status**: active

### AD-013
- **Decision**: A biblioteca de ícones do design system é **`@heroicons/react`** (dependência direta), não o `lucide-react`. O componente `Icon` e o set curado decididos no AD-010 permanecem exatamente como estão — muda só a origem da geometria. Cada ícone é importado nominalmente de `@heroicons/react/24/outline`; a grade `24/outline` é a família única e o tamanho vem sempre do CSS. O indicador de rádio do `DropdownMenu` é um círculo em CSS, porque o set não tem um ponto na grade certa.
- **Reason**: Decisão do usuário em 2026-08-24, depois que o research reprovou o `lucide-react`. Verificado por inspeção do tarball publicado: `lucide-react@1.34.0` marca `dist/esm/Icon.mjs` e `dist/esm/context.mjs` com `'use client'` e todo ícone passa por `createLucideIcon → Icon → useLucideContext`, o que colocaria um boundary client dentro do entry server-safe e contrariaria o AD-002. A última 0.x sem esse problema (`0.577.0`) é de 2026-03-04 e a linha está parada. `@heroicons/react@2.2.0` foi varrida do mesmo jeito: zero `'use client'`, zero hook, `stroke="currentColor"`, `aria-hidden="true"` por padrão, `title`/`titleId` para nome acessível e **sem prop `size`** — o tamanho é obrigatoriamente CSS, que é o que a spec já exigia.
- **Trade-off**: Sai do set default do shadcn, então exemplo de código copiado de fora vai citar ícone que o nosso set não tem — mitigado por `Icon` aceitar substituição via prop `icon` nos pontos de indicador. Em troca: 3,7 MB em vez de 31 MB, e server-safety garantida por inspeção, não por confiança.
- **Scope**: Camada de ícones e qualquer componente que renderize indicador visual.
- **Date**: 2026-08-24
- **Status**: active

### AD-014
- **Decision**: A regra "teste existente que precise de edição é regressão de API, para e reporta" (CLIENT-12) **cede** a CLIENT-01 exatamente quando a asserção do teste antigo verifica o **mecanismo Tailwind em si** (uma string literal de utilitária ou de sintaxe arbitrária) em vez do **comportamento** que ele produzia. Nesse caso, e só nesse caso, a asserção é **reescrita** para checar o marcador `sv-*` equivalente — nunca apagada, nunca enfraquecida — e a substituição é documentada explicitamente no corpo do commit.
- **Reason**: Confirmado duas vezes na rodada 2 — `tests/ui-select.test.tsx` afirmava `toContain('data-[side=bottom]:translate-y-1')` e `toContain('h-[var(--radix-select-trigger-height)]')`; `tests/ui-dropdown-menu.test.tsx` afirmava `toHaveClass('pl-8')`. Nos dois casos nenhuma implementação correta satisfaz CLIENT-01 (zero utilitária Tailwind emitida, o objetivo central da rodada) e a leitura literal de CLIENT-12 ao mesmo tempo — a string que o teste procura é exatamente a que a migração existe para eliminar. Decisão do usuário em 2026-08-25 para o primeiro caso (Select); o segundo (DropdownMenu) foi resolvido pelo mesmo critério, sem reperguntar, por ser estruturalmente idêntico.
- **Trade-off**: Abre uma exceção nomeada a uma regra que a rodada 1 tratou como absoluta. Mitigado por três amarras: (1) só vale quando o comportamento real é **preservado** em CSS (o nudge de 4px e o casamento de largura viraram `.sv-pop--popper[data-side]`; o recuo do `inset` virou `.sv-menu-item--inset`) — nunca é desculpa para remover funcionalidade; (2) a asserção nova prova o **mesmo fato** que a antiga provava, só que pelo nome novo; (3) toda ocorrência é citada no commit, nunca silenciosa.
- **Scope**: Migração da família client para CSS `sv-*`; precedente para qualquer teste futuro que pine sintaxe Tailwind como mecanismo de verificação.
- **Date**: 2026-08-25
- **Status**: active

### AD-015
- **Decision**: `Card` **não** importa `@radix-ui/react-slot` nem `@radix-ui/react-compose-refs`. `asChild` é servido por um `Slot` **vendorizado** em `src/components/ui/slot.tsx`, portando só a lógica de merge de ref/className/style/handlers do Slot real — sem `Slottable`, sem suporte a componente lazy — porque `Card` só compõe um único filho de verdade. O ref combinado usa a função pura `composeRefs`, reimplementada localmente, chamada direto como callback ref, nunca memoizada por `useCallback`.
- **Reason**: Decisão do usuário em 2026-08-25, depois de um achado que invalida a premissa técnica do AD-006. Verificado por leitura direta de `node_modules/@radix-ui/react-slot/dist` e `node_modules/@radix-ui/react-compose-refs/dist`: `Slot` chama `useComposedRefs`, que chama `React.useCallback` — hook de verdade, `'use client'` ou não. Um hook sem dispatcher lança em Server Component real; importar o pacote teria quebrado exatamente a propriedade que `tests/server-safety.test.ts` existe para proteger, do mesmo jeito que quase aconteceu com o `lucide-react` (AD-013). Um import nomeado só de `composeRefs` (a metade sem hook) ainda falha o walker do `server-safety` — ele varre o **conteúdo** do módulo resolvido, não qual export foi de fato chamado, e não tem como provar que o hook não utilizado é inalcançável. Vendorizar torna a propriedade de segurança mecanicamente verdadeira, não argumentada.
- **Trade-off**: `Card` não acompanha automaticamente correções futuras do `Slot` real do Radix (ex.; suporte a `Slottable` para composição aninhada) — se um caso de uso genuíno precisar disso, é um novo componente a portar, não um bump de dependência. Sem memoização do ref composto, o callback tem identidade nova a cada render (custo real, mas pequeno: um `<a>`/`<button>` sendo re-anexado ao invés de reaproveitado — irrelevante no padrão de uso de `Card`).
- **Scope**: `Card`; precedente para qualquer futuro `asChild` no catálogo server-safe.
- **Date**: 2026-08-25
- **Status**: active

### AD-016
- **Decision**: `@radix-ui/react-toast@^1.2.23` entra como **dependência direta** para implementação da família `ToastProvider`/`useToast`, não como implementação própria. O pacote é **client-only** (`'use client'` no dist) e inalcançável a partir do entry server-safe (`src/react/index.ts`), conforme verificado por inspeção do tarball publicado.
- **Reason**: Decisão confirmada pelo usuário em 2026-08-29. Verificado por `npm pack`: (1) todas as 12 dependências transitivas já estão instaladas na versão exata exigida; (2) `dist/index.mjs` marca `'use client'` e não pode ser alcançado pelo walker de `server-safety.test.ts`; (3) entrega completa de a11y (região, hotkey F8, pausa em hover, swipe-to-dismiss); (4) emite `data-state` para fade com tokens existentes. Sob threshold de 100% de coverage, implementação própria custaria mais teste.
- **Trade-off**: Adiciona ~340 KB (comprimido, com transitivas) ao install. A alternativa (implementação à mão) quebraria a restrição de cobertura 100%.
- **Scope**: Família Toast (client-only, exportada de `@still-void/ui/react/client`).
- **Date**: 2026-08-29
- **Status**: active

### AD-017
- **Decision**: Sidebar de aplicação responsiva é uma **família nova e distinta** da `Sidebar` existente, nomeada: `SidebarProvider`, `SidebarPanel`, `SidebarTrigger`, `SidebarInset`, `useSidebar`, todas em `@still-void/ui/react/client`. Nenhum export server-safe muda (A-01, especificado em spec.md).
- **Reason**: Decisão confirmada pelo usuário em 2026-08-29. Estender a `Sidebar` existente (server-safe) para incluir estado quebra AD-002 e força `'use client'` para todos consumidores, remoção de export = `major`. Coexistência é precedente literal do AD-003 (NativeSelect × Select). Os nomes escolhidos não colidem com a lista pinada em `tests/react-barrel.test.ts`.
- **Trade-off**: Dois componentes com nome parecido no catálogo, mitigado por documentação explícita de propósitos e entry points.
- **Scope**: Família de app shell (Fase 3, independente de Fase 4).
- **Date**: 2026-08-29
- **Status**: active

### AD-018
- **Decision**: O build ESM passa a gerar **um entry esbuild por módulo de primeira parte** (descobertos via metafile a partir de `src/react/index.ts` e `src/react/client/index.ts`) com `splitting: true`; os stubs ficam em `dist/react/**/_modules/` e os chunks em `dist/react/**/chunk-*.js`, fora do mapa `exports`. O CJS continua em arquivo único por entry. `'use client'` vai em toda saída ESM do entry client. `scripts/check-treeshake.mjs` roda no CI depois do build.
- **Reason**: Com `splitting: false` e entrada única, o esbuild do consumidor não consegue eliminar nada dentro do arquivo (chamadas `forwardRef(...)` e atribuições `displayName` contam como efeito colateral): importar só `ThemeToggle` custava ~169 KB min / ~53 KB gzip. Medido com esbuild resolvendo o pacote via `node_modules`: `ThemeToggle` cai para 613 B, `Dialog` para ~79 KB.
- **Trade-off**: `dist/` tem ~130 arquivos JS em vez de 4; nomes de chunk têm hash. `.d.ts`/`.d.cts` continuam idênticos byte a byte.
- **Scope**: `tsup.config.ts`, `scripts/clean-dist.mjs`, `scripts/check-treeshake.mjs`, CI.
- **Date**: 2026-12-02
- **Status**: active

### AD-019
- **Decision**: `SidebarProvider` renderiza **CSS-first** antes da hidratação: servidor e render de hidratação emitem o `<aside>` em fluxo, sem `data-mobile`, `isMobile = false`; uma media query em `style.css` (1024px) — ou um `<style>` inline com `data-breakpoint` para breakpoint customizado — esconde o `<aside>` abaixo do breakpoint até o JS montar a gaveta. Depois da hidratação, `matchMedia` decide como antes.
- **Reason**: O snapshot de servidor do `useMediaQuery` dizia "celular", então todo desktop pintava sem a sidebar e o conteúdo saltava 224 px após hidratar (estomasystech `sidebar-space`, CLS ~0,18, #544).
- **Trade-off**: Em celular, até hidratar, a página não tem o painel (igual a antes) e o `<aside>` existe no DOM escondido por CSS; breakpoint customizado depende de um `<style>` inline efêmero.
- **Scope**: `SidebarProvider`, `SidebarPanel`, `.sv-app-shell`.
- **Date**: 2026-12-02
- **Status**: active

### AD-020
- **Decision**: `cn` passa a ser só `clsx`; `tailwind-merge` sai das dependências.
- **Reason**: Pelo AD-001/AD-011 os componentes só usam classes `sv-*`, que o `tailwind-merge` não reconhece; ele nunca resolvia conflito e pesava ~26 KB min em todo import com `cn` (`Button`: 27.900 B → 1.681 B min).
- **Trade-off**: Utilitários Tailwind conflitantes passados em `className` não são mais deduplicados.
- **Scope**: `src/lib/utils.ts`, `package.json`.
- **Date**: 2026-12-02
- **Status**: active

### AD-021
- **Decision**: `style.css` continua sendo a fonte única; `scripts/css-layers.mjs` corta-o em fatias contíguas por cabeçalho de seção e o build publica `dist/css/<camada>.css` (`base`, `content`, `forms`, `controls`, `overlays`, `data`, `app-shell`, `toast`, `motion`). `tests/css-layers.test.ts` garante que a concatenação é idêntica a `style.css`.
- **Reason**: Permitir importar menos CSS sem duplicar regras nem mudar a cascata.
- **Trade-off**: Fatias são por posição no arquivo, não por componente; mover uma seção em `style.css` muda a camada onde ela cai. Regras de alvo de toque ficam em `controls`.
- **Scope**: `scripts/css-layers.mjs`, `scripts/copy-css.mjs`, `package.json#exports`.
- **Date**: 2026-12-02
- **Status**: active

### AD-022
- **Decision**: Cascata por `@layer` em vez de `!important`. `shadcn-overrides.css` declara `@layer theme, base, components, utilities, sv-overrides;` e põe as regras em `sv-overrides`; `.sv-gradient-border` (theme.css) vai para `@layer components`, com a mesma declaração de ordem do Tailwind v4 antes.
- **Reason**: A primeira declaração de `@layer` fixa a ordem, então a ordem fica certa qualquer que seja a ordem de import. `sv-overrides` vence `shadow-*` sem `!important`; `.sv-gradient-border` deixa `rounded-*`/`bg-*` do consumidor vencerem (o blog mantinha uma cópia local por isso). Verificado no Chrome headless nas duas ordens de import.
- **Trade-off**: CSS não-layered do app e utilitários com `!` passam a vencer essas regras — é a intenção explícita do consumidor.
- **Scope**: `src/css/shadcn-overrides.css`, `.sv-gradient-border` em `src/css/theme.css`.
- **Date**: 2026-12-02
- **Status**: active

### AD-023
- **Decision**: `safeHref` (server-safe) troca por `"#"` hrefs `javascript:`/`vbscript:`/`data:` em todo componente que renderiza link, inclusive via `linkAs`/`asChild`.
- **Reason**: O React 19 neutraliza `javascript:` só em `<a>` nativo; `data:`/`vbscript:` e componentes de link customizados (`next/link`) não passam por isso, e `href` costuma vir de CMS/markdown.
- **Trade-off**: Um `data:` legítimo em link (download inline) deixa de funcionar nesses componentes; use um `<a>` próprio.
- **Scope**: `src/lib/safe-href.ts`, Shell, Content, `TextLink`, `PaginationLink`.
- **Date**: 2026-12-02
- **Status**: active

## Handoff

- **Rodadas 1–3** (`form-and-data-primitives`, `still-void-gaps-round-2`, `still-void-gaps-round-3`): ✅ todas concluídas, mergeadas em `main` (PR #10, #12, #13) e **publicadas no npm** (`3.0.0` → `3.0.1` via PRs de `chore: version packages`, última delas PR #14, já mergeada). Sem trabalho pendente dessas rodadas.
- **`/impeccable critique` + fixes (branch `claude/design-system-critique-9143fb`)**: ✅ **concluída, revisada, mergeada.** Critique dual-agent sobre `src/react` + Storybook, score 30/40 (Good), relatório em `.impeccable/critique/2026-08-25T17-23-10Z__src-react-stories.md`. Fechou 1 P0 (env, sem código), 2 P1 (field error state, Alert icons), 2 P2 (Header nav mobile via `<details>`, Button/Input stories), 3 minors (DESIGN.md self-contradições, cx/cn docs), e uma mini-feature `storybook-token-cleanup` via tlc-spec-driven (Verifier independente PASS) fechando os 5 achados residuais do detector. CodeRabbit revisou a PR e achou 4 problemas reais, todos corrigidos: um funcional (nav desktop podia sumir em browsers com `::details-content`, o Merge Risk que o bot marcou) e 3 doc/test menores. **PR #15 mergeada em `main`** (`3cbac41`, 2026-08-25T19:12Z). `release.yml` rodou verde e abriu **PR #16 `chore: version packages`** → `@still-void/ui@3.1.0` (minor, por `fieldMessage` e `headerClasses.navToggle`/`navSummary`).
- **Próximo passo**: usuário decide quando mergear PR #16 — nesse merge o `release.yml` publica `3.1.0` no npm.
- **Blockers**: nenhum.
