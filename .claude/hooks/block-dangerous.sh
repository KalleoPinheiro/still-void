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

PADROES=(
  # git destrutivo ou na main
  "push([[:space:]].*)?[[:space:]](--force(-with-lease|-if-includes)?|-f)([[:space:]=]|$)"
  "push([[:space:]].*)?[[:space:]]\+[^[:space:]]"
  # destino main com qualquer origem: `main`, `HEAD:main`, `feature:main`, `x:refs/heads/main`
  "push([[:space:]].*)?[[:space:]]([^[:space:]]*:)?(refs/heads/)?main([[:space:]]|$)"
  "push([[:space:]].*)?[[:space:]](--delete|-d)[[:space:]]"
  "push([[:space:]].*)?[[:space:]]--(follow-)?tags"
  # tag de versão (v1.2.3); `vendor-fix` passa
  "push([[:space:]].*)?[[:space:]](refs/tags/)?v[0-9]"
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
  # label canary em qualquer posição de uma lista (`bug,canary`), no edit e no create
  "gh[[:space:]].*(--add-label|--label|-l)[[:space:]=]+[\"']?([^[:space:]\"']*,)?canary([,\"'[:space:]]|$)"
)

bloquear() {
  echo "BLOQUEADO: $1. Isso é do dono (Kalléo): peça o sim dele e deixe que ele rode." >&2
  exit 2
}

# gh api: método e rota em qualquer ordem, com -X ou --method.
if printf '%s' "$COMMAND" | grep -qE 'gh[[:space:]]+api([[:space:]]|$)'; then
  if printf '%s' "$COMMAND" | grep -qiE '(-X|--method)[[:space:]=]*["'"'"']?delete'; then
    bloquear "DELETE pela API do GitHub"
  fi
  # proteção de branch e rulesets: só leitura explícita (-X GET, sem campos nem --input) passa
  if printf '%s' "$COMMAND" | grep -qE '(/protection|rulesets)'; then
    if ! printf '%s' "$COMMAND" | grep -qiE '(-X|--method)[[:space:]=]*["'"'"']?get([[:space:]"'"'"']|$)' \
      || printf '%s' "$COMMAND" | grep -qE '[[:space:]](-f|-F|--field|--raw-field|--input)([[:space:]=]|$)'; then
      bloquear "mudança na proteção de branch ou nos rulesets"
    fi
  fi
fi

for padrao in "${PADROES[@]}"; do
  if printf '%s' "$COMMAND" | grep -qE -- "$padrao"; then
    echo "BLOQUEADO: o comando casa com '$padrao'. Isso é do dono (Kalléo): peça o sim dele e deixe que ele rode." >&2
    exit 2
  fi
done

exit 0
