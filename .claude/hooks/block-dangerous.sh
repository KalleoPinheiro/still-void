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
  "push([[:space:]].*)?[[:space:]](--force|-f)([[:space:]=]|$)"
  "push([[:space:]].*)?[[:space:]]\+[^[:space:]]"
  "push([[:space:]].*)?[[:space:]](origin[[:space:]]+)?(HEAD:)?(refs/heads/)?main([[:space:]]|$)"
  "push([[:space:]].*)?[[:space:]](--delete|-d)[[:space:]]"
  "push([[:space:]].*)?[[:space:]]--tags"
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
  "--add-label[[:space:]=]+[\"']?canary"
)

for padrao in "${PADROES[@]}"; do
  if printf '%s' "$COMMAND" | grep -qE -- "$padrao"; then
    echo "BLOQUEADO: o comando casa com '$padrao'. Isso é do dono (Kalléo): peça o sim dele e deixe que ele rode." >&2
    exit 2
  fi
done

exit 0
