#!/bin/bash
# Freio de mão para comandos destrutivos ou que publicam (PreToolUse do Claude Code).
#
# Complementa as regras deny de .claude/settings.json, que casam pelo prefixo do
# comando: este hook olha o comando inteiro, então pega também formas como
# `git -C pasta push --force` ou `cd x && npm publish`.
#
# É casamento de texto, não um parser de shell: formas ofuscadas podem escapar.
# Não é fronteira de segurança contra quem quer burlar; é um freio contra o
# agente rodar algo destrutivo ou publicar o pacote por acidente.

INPUT=$(cat)
COMMAND=$(printf '%s' "$INPUT" | python3 -c 'import json,sys; d=json.load(sys.stdin); print(d.get("tool_input",{}).get("command","") or "")' 2>/dev/null)
if [[ $? -ne 0 ]]; then
  echo "BLOQUEADO: não consegui ler o comando do hook (JSON malformado)." >&2
  exit 2
fi
# Um comando por linha (`a && b; c | d` vira três linhas), separando só nos operadores fora de
# aspas: o `$` dos padrões casa no fim de cada comando, então `push origin main; echo ok` é barrado,
# e `--title "a; b" --label bug,canary` continua um comando só. Quebra de linha dentro de aspas vira
# espaço e `\` seguido de quebra de linha some, como no shell, para um `--body` de várias linhas ou
# um comando continuado na linha de baixo não separarem o comando da label. Depois tira as aspas, que não mudam
# o que o shell executa (`"HEAD:main"` é `HEAD:main`); fica mais estrito com texto entre aspas que
# cita um padrão (`-m "push to main"`).
SEGMENTOS=$(printf '%s' "$COMMAND" | python3 -c '
import sys
texto, saida, aspa, i = sys.stdin.read(), [], None, 0
while i < len(texto):
    c = texto[i]
    if aspa:
        if c == aspa:
            aspa = None
        elif c == "\\" and aspa == "\"" and i + 1 < len(texto):
            i += 1
            if texto[i] != "\n":
                saida.append(texto[i])
        elif c == "\n":
            saida.append(" ")
        else:
            saida.append(c)
    elif c in "\"\x27":
        aspa = c
    elif c == "\\" and i + 1 < len(texto):
        i += 1
        if texto[i] != "\n":
            saida.append(texto[i])
    elif c in ";&|\n":
        saida.append("\n")
    else:
        saida.append(c)
    i += 1
print("".join(saida))
' 2>/dev/null)
if [[ $? -ne 0 ]]; then
  echo "BLOQUEADO: não consegui separar o comando em partes." >&2
  exit 2
fi

PADROES=(
  # git destrutivo ou na main
  "push([[:space:]].*)?[[:space:]](--force(-with-lease|-if-includes)?|-f)([[:space:]=]|$)"
  "push([[:space:]].*)?[[:space:]]\+[^[:space:]]"
  # destino main com qualquer origem: `main`, `HEAD:main`, `feature:main`, `x:refs/heads/main`
  "push([[:space:]].*)?[[:space:]]([^[:space:]]*:)?(refs/heads/)?main([[:space:]]|$)"
  "push([[:space:]].*)?[[:space:]](--delete|-d)[[:space:]]"
  "push([[:space:]].*)?[[:space:]]--(follow-)?tags"
  # tag de versão (v1.2.3, refs/tags/v3.6); branches como `vendor-fix` e `v2-fix` passam
  "push([[:space:]].*)?[[:space:]]([^[:space:]]*:)?(refs/tags/)?v[0-9]+\\.[0-9]"
  "reset[[:space:]]+(.*[[:space:]])?--hard"
  "clean[[:space:]]+(.*[[:space:]])?-[a-zA-Z]*f"
  "branch[[:space:]]+(.*[[:space:]])?-D"
  "checkout[[:space:]]+(--[[:space:]]+)?\.([[:space:]]|$)"
  "restore[[:space:]]+(--[[:space:]]+)?\.([[:space:]]|$)"
  "--no-verify"
  "--no-gpg-sign"
  "rm[[:space:]]+-[a-zA-Z]*r[a-zA-Z]*f|rm[[:space:]]+-[a-zA-Z]*f[a-zA-Z]*r"
  # publicação no npm: só o release.yml e o snapshot.yml publicam
  "npm[[:space:]]+(publish|unpublish|deprecate|dist-tag)"
  "changeset[[:space:]]+(publish|version|tag)"
  "npm[[:space:]]+run[[:space:]]+(release|version-packages)"
  "gh[[:space:]]+workflow[[:space:]]+run"
  # label canary em qualquer posição de uma lista (`bug,canary`), só no `pr edit` e no `pr create`;
  # `gh pr list --label canary` só filtra e passa
  "gh[[:space:]](.*[[:space:]])?pr[[:space:]]+(edit|create)[[:space:]](.*[[:space:]])?(--add-label|--label|-l)[[:space:]=]+([^[:space:]]*,)?canary(,|[[:space:]]|$)"
)

bloquear() {
  echo "BLOQUEADO: $1. Isso é do dono (Kalléo): peça o sim dele e deixe que ele rode." >&2
  exit 2
}

# gh api: método e rota em qualquer ordem, com -X ou --method. Cada invocação é checada
# sozinha, para o `-X GET` de uma não liberar a escrita de outra no mesmo comando.
checar_gh_api() {
  local trecho=$1
  printf '%s' "$trecho" | grep -qE 'gh[[:space:]]+api([[:space:]]|$)' || return 0
  if printf '%s' "$trecho" | grep -qiE '(-X|--method)[[:space:]=]*delete'; then
    bloquear "DELETE pela API do GitHub"
  fi
  # proteção de branch e rulesets: só leitura explícita (-X GET, sem campos nem --input) passa
  if printf '%s' "$trecho" | grep -qE '(/protection|rulesets)'; then
    if ! printf '%s' "$trecho" | grep -qiE '(-X|--method)[[:space:]=]*get([[:space:]]|$)' \
      || printf '%s' "$trecho" | grep -qE '[[:space:]](-f|-F|--field|--raw-field|--input)([[:space:]=]|$)'; then
      bloquear "mudança na proteção de branch ou nos rulesets"
    fi
  fi
}

while IFS= read -r trecho; do
  checar_gh_api "$trecho"
done <<< "$SEGMENTOS"

for padrao in "${PADROES[@]}"; do
  if printf '%s\n' "$SEGMENTOS" | grep -qE -- "$padrao"; then
    echo "BLOQUEADO: o comando casa com '$padrao'. Isso é do dono (Kalléo): peça o sim dele e deixe que ele rode." >&2
    exit 2
  fi
done

exit 0
