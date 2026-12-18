#!/usr/bin/env node
// @ts-check
/**
 * `npm run verify` — prova que uma entrega do design system terminou.
 *
 * Três provas, cada uma ligada por uma opção (veja `.claude/skills/verify/SKILL.md`):
 *
 * 1. Gates do CI (sempre): lint, typecheck, testes, build, lint:package e check:treeshake.
 * 2. Prints do Storybook (`--stories`): cada story escolhida em 360 e 1280 px, nos modos
 *    dark e light, a partir do Storybook buildado e servido localmente.
 * 3. Consumidores (`--consumidores`): o pacote do branch (`npm pack`, nunca publicado)
 *    instalado no blog e no EstomaSysTech, com o typecheck e os testes de cada um.
 *
 * A evidência fica em `verify-evidencia/<branch>/` (ignorada pelo git), com `RESUMO.md`
 * e `resultado.json`. O comando sai com código 0 só quando o veredito é APROVADO.
 *
 * Nada aqui publica no npm, aplica a label `canary` ou dispara workflow: a publicação
 * de canary é decisão do dono.
 */
import { spawn, spawnSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { homedir, tmpdir } from 'node:os';
import { delimiter, extname, join, relative, resolve, sep } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');

/** Gates na mesma ordem do `ci.yml`. `npm audit` fica de fora: depende da rede e não da entrega. */
const GATES = [
  ['lint', ['run', 'lint']],
  ['typecheck', ['run', 'typecheck']],
  ['testes', ['test']],
  ['build', ['run', 'build']],
  ['lint:package', ['run', 'lint:package']],
  ['check:treeshake', ['run', 'check:treeshake']],
];

/** Larguras e modos de cada print. */
const LARGURAS = [
  { largura: 360, altura: 1400 },
  { largura: 1280, altura: 900 },
];
const MODOS = ['dark', 'light'];

/**
 * Consumidores conhecidos. Repositórios públicos; só leitura (clone raso, nada é enviado).
 * `comandos` roda depois de instalar o tarball do branch.
 */
const CONSUMIDORES = {
  blog: {
    repo: 'https://github.com/KalleoPinheiro/blog.kalleopinheiro.dev.git',
    comandos: [
      ['typecheck', ['run', 'typecheck']],
      ['testes', ['test']],
    ],
  },
  estomasystech: {
    repo: 'https://github.com/KalleoPinheiro/estomasystech.git',
    comandos: [
      ['typecheck', ['run', 'typecheck']],
      ['testes', ['test']],
    ],
  },
};

/** @param {string[]} argv */
export function parseArgs(argv) {
  /** @type {{ stories: string[], consumidores: string[], semGates: boolean, saida: string | null, chrome: string | null, ajuda: boolean }} */
  const opcoes = { stories: [], consumidores: [], semGates: false, saida: null, chrome: null, ajuda: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const valor = () => {
      const v = argv[++i];
      if (v === undefined || v.startsWith('--')) throw new Error(`${arg} precisa de um valor`);
      return v;
    };
    if (arg === '--stories') opcoes.stories = lista(valor());
    else if (arg === '--consumidores') {
      const proximo = argv[i + 1];
      opcoes.consumidores = proximo && !proximo.startsWith('--') ? lista(valor()) : Object.keys(CONSUMIDORES);
    } else if (arg === '--sem-gates') opcoes.semGates = true;
    else if (arg === '--saida') opcoes.saida = valor();
    else if (arg === '--chrome') opcoes.chrome = valor();
    else if (arg === '--ajuda' || arg === '--help' || arg === '-h') opcoes.ajuda = true;
    else throw new Error(`opção desconhecida: ${arg}`);
  }
  for (const nome of opcoes.consumidores) {
    if (!(nome in CONSUMIDORES)) {
      throw new Error(`consumidor desconhecido: ${nome} (conhecidos: ${Object.keys(CONSUMIDORES).join(', ')})`);
    }
  }
  return opcoes;
}

/** @param {string} texto */
function lista(texto) {
  return texto
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Escolhe as stories do `index.json` do Storybook buildado. Cada filtro casa com o id
 * inteiro (`components-button--primary`) ou com o prefixo do componente (`components-button`).
 * @param {Record<string, { id: string, type?: string }>} entradas
 * @param {string[]} filtros
 */
export function selecionarStories(entradas, filtros) {
  const stories = Object.values(entradas).filter((e) => (e.type ?? 'story') === 'story');
  const escolhidas = new Set();
  const semCasamento = [];
  for (const filtro of filtros) {
    const f = filtro.toLowerCase();
    const casadas = stories.filter((s) => s.id === f || s.id.startsWith(`${f}--`) || s.id.split('--')[0].endsWith(`-${f}`));
    if (casadas.length === 0) semCasamento.push(filtro);
    for (const s of casadas) escolhidas.add(s.id);
  }
  return { ids: [...escolhidas].sort(), semCasamento };
}

/**
 * @param {string} rotulo
 * @param {string} cmd
 * @param {string[]} args
 * @param {{ cwd: string, log: string, env?: NodeJS.ProcessEnv }} opts
 * @returns {Promise<{ rotulo: string, ok: boolean, codigo: number | null, segundos: number, log: string }>}
 */
function rodar(rotulo, cmd, args, { cwd, log, env }) {
  const inicio = Date.now();
  process.stdout.write(`  ${rotulo}… `);
  return new Promise((resolver) => {
    const filho = spawn(cmd, args, { cwd, env: { ...process.env, ...env, CI: '1', FORCE_COLOR: '0' } });
    /** @type {Buffer[]} */
    const partes = [];
    filho.stdout.on('data', (d) => partes.push(d));
    filho.stderr.on('data', (d) => partes.push(d));
    const fim = (/** @type {number | null} */ codigo) => {
      writeFileSync(log, Buffer.concat(partes));
      const segundos = Math.round((Date.now() - inicio) / 100) / 10;
      const ok = codigo === 0;
      process.stdout.write(`${ok ? 'ok' : 'FALHOU'} (${segundos}s)\n`);
      resolver({ rotulo, ok, codigo, segundos, log });
    };
    filho.on('error', (erro) => {
      partes.push(Buffer.from(String(erro)));
      fim(null);
    });
    filho.on('close', fim);
  });
}

function branchAtual() {
  const r = spawnSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: ROOT, encoding: 'utf-8' });
  return (r.stdout || 'sem-branch').trim().replace(/[^\w.-]+/g, '-');
}

/**
 * Chrome ou Chromium: `--chrome`, `CHROME`, o Chromium do Playwright ou um do sistema.
 * Procura só com o sistema de arquivos, sem shell, para que nenhum caminho vire comando.
 */
export function acharChrome(/** @type {string | null} */ explicito) {
  const candidatos = [explicito, process.env.CHROME];
  const playwright = process.env.PLAYWRIGHT_BROWSERS_PATH || join(homedir(), '.cache', 'ms-playwright');
  if (existsSync(playwright)) {
    const versoes = readdirSync(playwright)
      .filter((d) => d.startsWith('chromium-'))
      .sort()
      .reverse();
    for (const versao of versoes) {
      for (const plataforma of ['chrome-linux', 'chrome-linux64']) candidatos.push(join(playwright, versao, plataforma, 'chrome'));
    }
  }
  const nomes = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'];
  for (const pasta of (process.env.PATH || '').split(delimiter).filter(Boolean)) {
    for (const nome of nomes) candidatos.push(join(pasta, nome));
  }
  candidatos.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
  return candidatos.find((c) => c && existsSync(c) && statSync(c).isFile()) ?? null;
}

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

/** Servidor estático mínimo para o `storybook-static` (módulos ES não carregam por file://). */
function servir(/** @type {string} */ pasta) {
  const raiz = resolve(pasta);
  const servidor = createServer((req, res) => {
    const caminho = decodeURIComponent(new URL(req.url || '/', 'http://x').pathname);
    let arquivo = resolve(raiz, `.${caminho}`);
    if (arquivo !== raiz && !arquivo.startsWith(raiz + sep)) {
      res.writeHead(403).end();
      return;
    }
    if (existsSync(arquivo) && statSync(arquivo).isDirectory()) arquivo = join(arquivo, 'index.html');
    if (!existsSync(arquivo)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'content-type': TIPOS[/** @type {keyof typeof TIPOS} */ (extname(arquivo))] ?? 'application/octet-stream' });
    createReadStream(arquivo).pipe(res);
  });
  return new Promise((resolver) => {
    servidor.listen(0, '127.0.0.1', () => {
      const endereco = servidor.address();
      const porta = typeof endereco === 'object' && endereco ? endereco.port : 0;
      resolver({ url: `http://127.0.0.1:${porta}`, fechar: () => servidor.close() });
    });
  });
}

async function provarStories(/** @type {ReturnType<typeof parseArgs>} */ opcoes, /** @type {string} */ saida) {
  const resultado = { ok: false, prints: /** @type {{ story: string, modo: string, largura: number, arquivo: string }[]} */ ([]), erro: '' };
  const logs = join(saida, 'testes');
  const build = await rodar('build-storybook', 'npm', ['run', 'build-storybook'], { cwd: ROOT, log: join(logs, 'build-storybook.log') });
  if (!build.ok) {
    resultado.erro = `build-storybook falhou (log em ${relative(saida, build.log)})`;
    return resultado;
  }
  const estatico = join(ROOT, 'storybook-static');
  const indice = JSON.parse(readFileSync(join(estatico, 'index.json'), 'utf-8'));
  const { ids, semCasamento } = selecionarStories(indice.entries ?? {}, opcoes.stories);
  if (semCasamento.length > 0) {
    resultado.erro = `nenhuma story casou com: ${semCasamento.join(', ')}`;
    return resultado;
  }
  const chrome = acharChrome(opcoes.chrome);
  if (!chrome) {
    resultado.erro = 'Chrome não encontrado: passe --chrome <caminho>, defina CHROME ou rode `npx playwright install chromium`';
    return resultado;
  }
  const { url, fechar } = await servir(estatico);
  const pastaPrints = join(saida, 'prints');
  mkdirSync(pastaPrints, { recursive: true });
  try {
    for (const id of ids) {
      for (const modo of MODOS) {
        for (const { largura, altura } of LARGURAS) {
          const arquivo = join(pastaPrints, `${id}__${modo}__${largura}.png`);
          const alvo = `${url}/iframe.html?id=${encodeURIComponent(id)}&viewMode=story&globals=mode:${modo}`;
          const r = spawnSync(
            chrome,
            [
              '--headless=new',
              '--no-sandbox',
              '--disable-gpu',
              '--hide-scrollbars',
              '--force-device-scale-factor=1',
              `--window-size=${largura},${altura}`,
              '--virtual-time-budget=8000',
              `--screenshot=${arquivo}`,
              alvo,
            ],
            { encoding: 'utf-8', timeout: 60_000 },
          );
          if (!existsSync(arquivo)) {
            resultado.erro = `print falhou em ${id} (${modo}, ${largura}px): ${(r.stderr || '').trim().split('\n').slice(-3).join(' ')}`;
            return resultado;
          }
          resultado.prints.push({ story: id, modo, largura, arquivo: relative(saida, arquivo) });
          process.stdout.write(`  print ${id} ${modo} ${largura}px ok\n`);
        }
      }
    }
  } finally {
    fechar();
  }
  resultado.ok = true;
  return resultado;
}

async function provarConsumidores(/** @type {string[]} */ nomes, /** @type {string} */ saida) {
  const logs = join(saida, 'testes');
  const trabalho = join(tmpdir(), `still-void-verify-${process.pid}`);
  mkdirSync(trabalho, { recursive: true });
  const resultados = [];
  try {
    const pack = spawnSync('npm', ['pack', '--json', '--pack-destination', trabalho], { cwd: ROOT, encoding: 'utf-8' });
    if (pack.status !== 0) {
      writeFileSync(join(logs, 'npm-pack.log'), `${pack.stdout}\n${pack.stderr}`);
      return [{ consumidor: 'npm pack', ok: false, etapas: [], erro: 'npm pack falhou (log em testes/npm-pack.log)' }];
    }
    const tarball = join(trabalho, JSON.parse(pack.stdout)[0].filename);
    for (const nome of nomes) {
      const consumidor = CONSUMIDORES[/** @type {keyof typeof CONSUMIDORES} */ (nome)];
      const pasta = join(trabalho, nome);
      const etapas = [];
      const log = (/** @type {string} */ etapa) => join(logs, `${nome}-${etapa}.log`);
      etapas.push(await rodar(`${nome}: clone`, 'git', ['clone', '--depth', '1', consumidor.repo, pasta], { cwd: trabalho, log: log('clone') }));
      if (etapas.at(-1)?.ok) {
        const manifesto = JSON.parse(readFileSync(join(pasta, 'package.json'), 'utf-8'));
        const gerenciador = String(manifesto.packageManager || 'npm@').split('@');
        const pm = gerenciador[0] === 'pnpm' ? ['npx', ['--yes', `pnpm@${gerenciador[1] || 'latest'}`]] : ['npm', []];
        const instalar = pm[0] === 'npx' ? ['install', '--frozen-lockfile'] : ['ci'];
        const adicionar = pm[0] === 'npx' ? ['add', tarball] : ['install', '--no-save', tarball];
        const comandos = [['instalar', instalar], ['tarball', adicionar], ...consumidor.comandos];
        for (const [etapa, args] of comandos) {
          const r = await rodar(`${nome}: ${etapa}`, /** @type {string} */ (pm[0]), [.../** @type {string[]} */ (pm[1]), .../** @type {string[]} */ (args)], {
            cwd: pasta,
            log: log(String(etapa)),
          });
          etapas.push(r);
          if (!r.ok) break;
        }
      }
      const ok = etapas.every((e) => e.ok);
      resultados.push({ consumidor: nome, ok, etapas: etapas.map((e) => ({ ...e, log: relative(saida, e.log) })), erro: ok ? '' : 'veja os logs' });
    }
  } finally {
    rmSync(trabalho, { recursive: true, force: true });
  }
  return resultados;
}

/** @param {object} r */
export function resumo(r) {
  const { veredito, branch, gates, stories, consumidores, data } = /** @type {any} */ (r);
  const linhas = [`# verify — ${branch}`, '', `**Veredito: ${veredito}** (${data})`, ''];
  if (gates.length > 0) {
    linhas.push('## Gates do CI', '', '| Gate | Resultado | Tempo | Log |', '| --- | --- | --- | --- |');
    for (const g of gates) linhas.push(`| ${g.rotulo} | ${g.ok ? 'ok' : 'FALHOU'} | ${g.segundos}s | ${g.log} |`);
    linhas.push('');
  }
  if (stories) {
    linhas.push('## Storybook', '');
    if (stories.erro) linhas.push(`Falhou: ${stories.erro}`, '');
    for (const p of stories.prints) linhas.push(`### ${p.story} · ${p.modo} · ${p.largura}px`, '', `![${p.story} ${p.modo} ${p.largura}](${p.arquivo})`, '');
  }
  if (consumidores) {
    linhas.push('## Consumidores (tarball do branch, sem publicar)', '', '| Consumidor | Etapa | Resultado | Log |', '| --- | --- | --- | --- |');
    for (const c of consumidores) {
      if (c.etapas.length === 0) linhas.push(`| ${c.consumidor} | — | FALHOU: ${c.erro} | — |`);
      for (const e of c.etapas) linhas.push(`| ${c.consumidor} | ${e.rotulo.split(': ')[1] ?? e.rotulo} | ${e.ok ? 'ok' : 'FALHOU'} | ${e.log} |`);
    }
    linhas.push('');
  }
  return linhas.join('\n');
}

const AJUDA = `Uso: npm run verify -- [opções]

  --stories <ids>          prints das stories (id ou componente, separados por vírgula) em 360/1280, dark/light
  --consumidores [nomes]   instala o pacote do branch (npm pack) no blog e no estomasystech e roda typecheck e testes
  --sem-gates              pula os gates do CI (só enquanto ajusta prints ou consumidores)
  --saida <pasta>          pasta da evidência (padrão verify-evidencia/<branch>)
  --chrome <caminho>       Chrome/Chromium para os prints (ou a variável CHROME)
`;

async function main() {
  const opcoes = parseArgs(process.argv.slice(2));
  if (opcoes.ajuda) {
    process.stdout.write(AJUDA);
    return 0;
  }
  const branch = branchAtual();
  const saida = resolve(ROOT, opcoes.saida ?? join('verify-evidencia', branch));
  rmSync(saida, { recursive: true, force: true });
  mkdirSync(join(saida, 'testes'), { recursive: true });
  console.log(`verify em ${relative(ROOT, saida)}`);

  const gates = [];
  if (!opcoes.semGates) {
    for (const [rotulo, args] of GATES) {
      const r = await rodar(String(rotulo), 'npm', /** @type {string[]} */ (args), { cwd: ROOT, log: join(saida, 'testes', `${rotulo}.log`) });
      gates.push({ ...r, log: relative(saida, r.log) });
    }
  }
  const stories = opcoes.stories.length > 0 ? await provarStories(opcoes, saida) : null;
  const consumidores = opcoes.consumidores.length > 0 ? await provarConsumidores(opcoes.consumidores, saida) : null;

  const aprovado = gates.every((g) => g.ok) && (stories?.ok ?? true) && (consumidores?.every((c) => c.ok) ?? true) && !(opcoes.semGates && !stories && !consumidores);
  const resultado = {
    veredito: aprovado ? 'APROVADO' : 'REPROVADO',
    branch,
    data: new Date().toISOString(),
    parcial: opcoes.semGates,
    gates,
    stories,
    consumidores,
  };
  writeFileSync(join(saida, 'resultado.json'), `${JSON.stringify(resultado, null, 2)}\n`);
  writeFileSync(join(saida, 'RESUMO.md'), `${resumo(resultado)}\n`);
  console.log(`\nVeredito: ${resultado.veredito}${opcoes.semGates ? ' (parcial: gates pulados)' : ''}. Resumo em ${relative(ROOT, join(saida, 'RESUMO.md'))}`);
  return aprovado && !opcoes.semGates ? 0 : 1;
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  main().then(
    (codigo) => process.exit(codigo),
    (erro) => {
      console.error(`verify: ${erro instanceof Error ? erro.message : erro}`);
      process.exit(2);
    },
  );
}
