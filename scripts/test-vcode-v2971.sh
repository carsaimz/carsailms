#!/usr/bin/env bash
# Teste local v2.97.1 — a lógica das Variáveis do android-build.yml nunca pode
# produzir versionCode 0, seja qual for o trigger (tag / dispatch / workflow_run).
set -u
GITHUB_EVENT_NAME="${GITHUB_EVENT_NAME:-}"; GITHUB_REF="${GITHUB_REF:-}"; GITHUB_REF_NAME="${GITHUB_REF_NAME:-}"
pass=0; fail=0

check() { # check <desc> <esperado> <obtido>
  if [ "$2" = "$3" ]; then echo "✅ $1 → $3"; pass=$((pass+1)); else echo "❌ $1 → esperado $2, obtido $3"; fail=$((fail+1)); fi
}

run_vars() { # simula o passo 'Variáveis' com GITHUB_EVENT_NAME e GITHUB_REF injetados
  local PKG_VERSION="2.97.1" DESC_RESULT="$2"
  # replicação EXACTA da lógica nova do workflow (PKG fixo p/ teste)
  if [ "$GITHUB_EVENT_NAME" = "workflow_run" ]; then
    VERSION=$( { [ "$DESC_RESULT" = "__FAIL__" ] && echo "$PKG_VERSION" || echo "$DESC_RESULT"; } )
  elif [[ $GITHUB_REF == refs/tags/v* ]]; then
    VERSION="${GITHUB_REF_NAME#v}"
  else
    VERSION="$PKG_VERSION"
  fi
  echo "$VERSION" | grep -Eq '^[0-9]+\.[0-9]+\.[0-9]+$' || VERSION="$PKG_VERSION"
  if [ "$VERSION" = "0.0.0" ]; then VERSION="$PKG_VERSION"; fi
  echo "$VERSION" | grep -Eq '^[0-9]+\.[0-9]+\.[0-9]+$' || VERSION="1.0.0"
  VCODE=$(node -e "const [a,b,c]='$VERSION'.split('.').map(Number); console.log(a*10000+b*100+c)")
  [ "$VCODE" -ge 1 ] 2>/dev/null || VCODE=10000
  echo "$VERSION|$VCODE"
}

# Cenário 1: workflow_dispatch em branch «main» (o que partiu — awk fazia «main»→0)
out=$(GITHUB_EVENT_NAME=workflow_dispatch GITHUB_REF=refs/heads/main run_vars x "2.97.0")
check "dispatch em branch main" "2.97.1|29701" "$out"

# Cenário 2: workflow_run com git describe a falhar (antes: 0.0.0 → vcode 0;
# agora o || echo "$PKG_VERSION" do próprio workflow produz a versão do package)
out=$(GITHUB_EVENT_NAME=workflow_run GITHUB_REF=refs/heads/main run_vars x "__FAIL__")
check "workflow_run describe falha" "2.97.1|29701" "$out"

# Cenário 2b: defesa extra — mesmo que algo devolva 0.0.0, é rejeitado
out=$(GITHUB_EVENT_NAME=workflow_run GITHUB_REF=refs/heads/main run_vars x "0.0.0")
check "workflow_run 0.0.0 rejeitado" "2.97.1|29701" "$out"

# Cenário 3: workflow_run com describe OK (tag recente)
out=$(GITHUB_EVENT_NAME=workflow_run GITHUB_REF=refs/heads/main run_vars x "2.97.0")
check "workflow_run tag 2.97.0" "2.97.0|29700" "$out"

# Cenário 4: push de tag v2.97.1 (caminho normal)
out=$(GITHUB_EVENT_NAME=push GITHUB_REF=refs/tags/v2.97.1 run_vars x "2.97.0")
check "push tag v2.97.1" "2.97.1|29701" "$out"

# Cenário 5: branch com nome estranho vazio
out=$(GITHUB_EVENT_NAME=workflow_dispatch GITHUB_REF= run_vars x "2.97.0")
check "ref vazia (defesa)" "2.97.1|29701" "$out"

echo "---"; echo "pass=$pass fail=$fail"
[ "$fail" = "0" ]
