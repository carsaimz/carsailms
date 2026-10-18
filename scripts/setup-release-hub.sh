#!/usr/bin/env bash
# Carsai LMS — Task 148: configurar carsaimz/carsailms-app como HUB de releases
# (dono: «Vamos escolher repo carsailms-app para assets de builds e CHANGELOG de
# cada versão (releases), assim qualquer um iria baixar no GitHub ou site»)
# 1. branch legacy/v1.1.1 = backup do conteúdo antigo (protótipo nativo)
# 2. apagar releases debug antigas + tags
# 3. main novo: README + CHANGELOG + .github/workflows/release-hub.yml
# 4. secret APP_GH_TOKEN (sealed box libsodium) — valor = PAT do remote origin
set -euo pipefail
HUB=carsaimz/carsailms-app
SRC=/home/z/my-project/scripts/hub-release
TMPSECRET=/home/z/my-project/scripts/tmp-secret
TOKEN=$(cd /home/z/my-project && git remote get-url origin | grep -oP '(?<=://)[^@]+(?=@)' | cut -d: -f2)
AUTH="Authorization: token $TOKEN"
API=https://api.github.com

echo "── 1) branch legacy/v1.1.1 (backup) ──"
MAINSHA=$(curl -fsSL -H "$AUTH" $API/repos/$HUB/git/ref/heads/main | python3 -c "import json,sys;print(json.load(sys.stdin)['object']['sha'])")
CODE=$(curl -s -o /dev/null -w "%{http_code}" -H "$AUTH" $API/repos/$HUB/git/ref/heads/legacy/v1.1.1 || true)
if [ "$CODE" != "200" ]; then
  curl -fsSL -X POST -H "$AUTH" $API/repos/$HUB/git/refs \
    -d "{\"ref\":\"refs/heads/legacy/v1.1.1\",\"sha\":\"$MAINSHA\"}" >/dev/null
  echo "branch legacy/v1.1.1 criada em $MAINSHA"
else
  echo "branch legacy/v1.1.1 já existe (OK)"
fi

echo "── 2) apagar releases debug antigas ──"
curl -s -H "$AUTH" "$API/repos/$HUB/releases?per_page=50" | python3 -c "
import json,sys
for r in json.load(sys.stdin):
    if r['tag_name'].startswith('debug-'):
        print(r['id'], r['tag_name'])" | while read -r ID TAG; do
  echo "apagar release $TAG ($ID)"
  curl -s -X DELETE -H "$AUTH" "$API/repos/$HUB/releases/$ID" -o /dev/null
  curl -s -X DELETE -H "$AUTH" "$API/repos/$HUB/git/refs/tags/$TAG" -o /dev/null || true
done
echo "releases restantes: $(curl -s -H "$AUTH" "$API/repos/$HUB/releases?per_page=10" | python3 -c 'import json,sys;print(len(json.load(sys.stdin)))')"

echo "── 3) main novo (README/CHANGELOG/workflow) ──"
WORK=/home/z/my-project/scripts/hub-work
rm -rf "$WORK"
git clone --depth 1 "https://x-access-token:${TOKEN}@github.com/${HUB}.git" "$WORK" >/dev/null 2>&1
cd "$WORK"
find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -r "$SRC"/.github "$SRC"/.gitignore "$SRC"/README.md "$SRC"/CHANGELOG.md .
git add -A
git -c user.name="carsaimz" -c user.email="carsaimz@users.noreply.github.com" \
  commit -q -m "release-hub: repo limpo para HUB de releases das apps — assets + CHANGELOG por versão; workflow release-hub constrói do repo privado (público = minutos ilimitados, resolve quota de 13-10) e publica release vX.Y.Z com changelog + metas na plataforma" || echo "nada a commitar"
git push -f origin main >/dev/null 2>&1 && echo "main novo publicado ($(git rev-parse --short HEAD))"

echo "── 4) secret APP_GH_TOKEN no hub ──"
cd "$TMPSECRET"
APP_TOKEN="$TOKEN" node -e "
const sodium = require('libsodium-wrappers');
(async () => {
  await sodium.ready;
  const token = process.env.APP_TOKEN;
  const H = { Authorization: 'token ' + token, 'User-Agent': 'carsai-setup', Accept: 'application/vnd.github+json' };
  const res = await fetch('https://api.github.com/repos/carsaimz/carsailms-app/actions/secrets/public-key', { headers: H });
  if (!res.ok) { console.error('public-key:', res.status); process.exit(1); }
  const { key_id, key } = await res.json();
  const sealed = sodium.crypto_box_seal(
    Buffer.from(token, 'utf8'),
    sodium.from_base64(key, sodium.base64_variants.ORIGINAL));
  const b64 = sodium.to_base64(sealed, sodium.base64_variants.ORIGINAL);
  const put = await fetch('https://api.github.com/repos/carsaimz/carsailms-app/actions/secrets/APP_GH_TOKEN', {
    method: 'PUT', headers: { ...H, 'Content-Type': 'application/json' },
    body: JSON.stringify({ encrypted_value: b64, key_id }) });
  console.log('secret APP_GH_TOKEN →', put.status === 201 ? 'criado (201)' : put.status === 204 ? 'actualizado (204)' : put.status);
  if (!put.ok) process.exit(1);
})();
"
echo "── HUB configurado ──"
