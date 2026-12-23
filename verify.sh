#!/bin/bash
# Hook Stop de Claude Code: corre test.sh y, si falla, devuelve exit 2 para que
# Claude lea los fallos (stderr) y siga corrigiendo. Si el hook ya está activo
# (stop_hook_active=true) devuelve 0 para no entrar en un bucle infinito.
cd "$(dirname "$0")" || exit 0
input=$(cat)
if echo "$input" | grep -q '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then exit 0; fi
out=$(bash ./test.sh 2>&1); rc=$?
if (( rc != 0 )); then echo "$out" >&2; exit 2; fi
echo "$out"; exit 0
