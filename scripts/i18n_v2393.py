#!/usr/bin/env python3
"""v2.39.3 — chaves MFA novas (mfa.notEnabled / mfa.network / mfa.sessionOld) ×8 idiomas.
Insere depois da linha 'mfa.badCode' de cada bloco de língua."""
import re

BASE = "/home/z/my-project/src/lib/i18n"
# ordem dos blocos por ficheiro (confirmada pelos valores de mfa.badCode)
FILES = {
    "dicts-1.ts": ["pt", "en", "es"],
    "dicts-2.ts": ["fr", "de", "ar"],
    "dicts-3.ts": ["sw", "zh"],
}

T = {
 "pt": {
  "mfa.notEnabled": "O 2FA não está activado no teu projecto Supabase — vai a Authentication → Factors e activa o TOTP.",
  "mfa.network": "Não foi possível contactar o servidor de autenticação — verifica a ligação e tenta novamente.",
  "mfa.sessionOld": "Sessão expirada — volta a entrar e tenta de novo.",
 },
 "en": {
  "mfa.notEnabled": "2FA is not enabled in your Supabase project — go to Authentication → Factors and enable TOTP.",
  "mfa.network": "Could not reach the authentication server — check your connection and try again.",
  "mfa.sessionOld": "Session expired — sign in again and try once more.",
 },
 "es": {
  "mfa.notEnabled": "El 2FA no está activado en tu proyecto de Supabase — ve a Authentication → Factors y activa el TOTP.",
  "mfa.network": "No se pudo contactar el servidor de autenticación — comprueba tu conexión e inténtalo de nuevo.",
  "mfa.sessionOld": "Sesión caducada — vuelve a entrar e inténtalo otra vez.",
 },
 "fr": {
  "mfa.notEnabled": "Le 2FA n\\'est pas activé dans ton projet Supabase — va dans Authentication → Factors et active le TOTP.",
  "mfa.network": "Impossible de contacter le serveur d\\'authentification — vérifie ta connexion et réessaie.",
  "mfa.sessionOld": "Session expirée — reconnecte-toi et réessaie.",
 },
 "de": {
  "mfa.notEnabled": "2FA ist in deinem Supabase-Projekt nicht aktiviert — gehe zu Authentication → Factors und aktiviere TOTP.",
  "mfa.network": "Der Authentifizierungsserver konnte nicht erreicht werden — prüfe deine Verbindung und versuche es erneut.",
  "mfa.sessionOld": "Sitzung abgelaufen — melde dich erneut an und versuche es wieder.",
 },
 "ar": {
  "mfa.notEnabled": "المصادقة الثنائية غير مفعلة في مشروع Supabase — اذهب إلى Authentication → Factors وفعّل TOTP.",
  "mfa.network": "تعذر الوصول إلى خادم المصادقة — تحقق من اتصالك وحاول مرة أخرى.",
  "mfa.sessionOld": "انتهت الجلسة — سجّل الدخول مجددًا وحاول مرة أخرى.",
 },
 "sw": {
  "mfa.notEnabled": "2FA haijawashwa katika mradi wako wa Supabase — nenda kwenye Authentication → Factors na uwashe TOTP.",
  "mfa.network": "Imeshindikana kufikia seva ya uthibitishaji — angalia muunganisho wako na ujaribu tena.",
  "mfa.sessionOld": "Kipindi kimeisha — ingia tena na ujaribu mara mwingine.",
 },
 "zh": {
  "mfa.notEnabled": "2FA 尚未在你的 Supabase 项目中启用——请前往 Authentication → Factors 启用 TOTP。",
  "mfa.network": "无法连接认证服务器——请检查网络连接后重试。",
  "mfa.sessionOld": "会话已过期——请重新登录后重试。",
 },
}

def esc(s: str) -> str:
    return s  # apóstrofos já escapados como \\' no dict acima (python -> \\')

total = 0
for fname, langs in FILES.items():
    path = f"{BASE}/{fname}"
    src = open(path, encoding="utf-8").read()
    blocks = [m.start() for m in re.finditer(r"'mfa\.badCode':", src)]
    if len(blocks) != len(langs):
        print(f"AVISO {fname}: {len(blocks)} blocos mfa.badCode != {len(langs)} línguas")
    # inserir de trás para frente para não deslocar offsets
    for idx in range(len(blocks) - 1, -1, -1):
        lang = langs[idx]
        pos = blocks[idx]
        line_end = src.find("\n", pos)
        insert = "".join(
            f"\n  '{k}': '{esc(T[lang][k])}'," for k in T[lang]
        )
        src = src[:line_end] + insert + src[line_end:]
        total += len(T[lang])
    open(path, "w", encoding="utf-8").write(src)
    print(f"{fname}: +{len(langs)*3} chaves")

print(f"TOTAL: {total} inserções")
