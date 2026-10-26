#!/usr/bin/env bash
# Bloqueia comandos perigosos. Exit 2 = bloqueia e avisa o Claude.
cmd=$(jq -r '.tool_input.command // ""')

patterns=(
  'rm -rf /'
  'rm -rf ~'
  'git push --force'
  'git push -f'
  'git reset --hard origin'
  'DROP TABLE'
  'DROP DATABASE'
  '> /dev/sda'
  'chmod -R 777'
)

for p in "${patterns[@]}"; do
  if [[ "$cmd" == *"$p"* ]]; then
    echo "Bloqueado pelo hook: comando contém '$p'. Peça confirmação ao usuário." >&2
    exit 2
  fi
done
exit 0
