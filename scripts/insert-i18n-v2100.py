#!/usr/bin/env python3
# v2.100.0 — i18n: 3 chaves novas ×8 idiomas (documentos com identidade):
#   pc.printVerifyQr   — rodapé do certificado (SUBSTITUI as instruções com URL —
#                        o dono: «como tem QR, não precisa colocar instruções com URL»)
#   pc.certDownloaded  — toast: certificado descarregado (PDF directo)
#   pc.certSavedDevice — toast: certificado guardado no dispositivo (app nativa)
# LIÇÕES das versões anteriores respeitadas:
#   • âncora ÚNICA por idioma (par chave+valor; o valor de pc.downloadPdf difere
#     nas 8 línguas) — nunca âncora genérica;
#   • idempotência por BLOCO COMPLETO (chave já presente no idioma ⇒ SKIP);
#   • contagem de ocorrências da âncora == 1, senão ABORTA sem escrever.
import sys

BASE = '/home/z/my-project/src/lib/i18n'

# (ficheiro, valor da âncora pc.downloadPdf, texto printVerifyQr, certDownloaded, certSavedDevice)
LANGS = [
    ('dicts-1.ts', 'Descarregar PDF',
     'Aponte a câmara para o código QR para verificar a autenticidade deste documento',
     'Certificado descarregado', 'Certificado guardado no dispositivo'),
    ('dicts-1.ts', 'Download PDF',
     'Point your camera at the QR code to verify the authenticity of this document',
     'Certificate downloaded', 'Certificate saved to device'),
    ('dicts-1.ts', 'Descargar PDF',
     'Apunta la cámara al código QR para verificar la autenticidad de este documento',
     'Certificado descargado', 'Certificado guardado en el dispositivo'),
    ('dicts-2.ts', 'Télécharger le PDF',
     "Pointez la caméra sur le code QR pour vérifier l\\'authenticité de ce document",
     'Certificat téléchargé', "Certificat enregistré sur l\\'appareil"),
    ('dicts-2.ts', 'PDF herunterladen',
     'Richten Sie die Kamera auf den QR-Code, um die Echtheit dieses Dokuments zu prüfen',
     'Zertifikat heruntergeladen', 'Zertifikat auf dem Gerät gespeichert'),
    ('dicts-2.ts', 'تنزيل PDF',
     'وجّه الكاميرا نحو رمز QR للتحقق من صحة هذا المستند',
     'تم تنزيل الشهادة', 'تم حفظ الشهادة على الجهاز'),
    ('dicts-3.ts', 'Pakua PDF',
     'Elekeza kamera kwenye kode ya QR kuthibitisha uhalali wa hati hii',
     'Cheti kimepakuliwa', 'Cheti kimehifadhiwa kwenye kifaa'),
    ('dicts-3.ts', '下载 PDF',
     '用相机扫描二维码，即可验证本文件的真伪',
     '证书已下载', '证书已保存到设备'),
]

fails = 0
for fname, anchor_val, qr, dl, sv in LANGS:
    path = f'{BASE}/{fname}'
    with open(path, encoding='utf-8') as f:
        src = f.read()
    anchor = f"'pc.downloadPdf': '{anchor_val}'"
    # idempotência por IDIOMA (par chave+valor completo — os textos diferem por língua)
    if f"'pc.printVerifyQr': '{qr}'" in src:
        print(f'SKIP {fname} [{anchor_val[:18]}…] — chaves já presentes neste idioma')
        continue
    n = src.count(anchor)
    if n != 1:
        print(f'❌ {fname}: âncora {anchor!r} aparece {n}× (esperado 1) — ABORTA')
        fails += 1
        continue
    repl = (
        f"'pc.printVerifyQr': '{qr}', 'pc.certDownloaded': '{dl}', "
        f"'pc.certSavedDevice': '{sv}', 'pc.downloadPdf': '{anchor_val}'"
    )
    src = src.replace(anchor, repl, 1)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(src)
    print(f'✅ {fname} [{anchor_val[:18]}…] — 3 chaves inseridas')

sys.exit(1 if fails else 0)
