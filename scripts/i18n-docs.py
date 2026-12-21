#!/usr/bin/env python3
"""Add real /docs content keys to dict-pt.ts."""
import re

docs = {
 'docs.start': ('Primeiros passos', [
   ('Criar a tua conta', 'Clica em «Entrar» no topo, escolhe «Criar conta» e preenche nome, e-mail e palavra-passe. Recebes um e-mail de verificação — só depois dela a conta fica activa e o progresso começa a ser guardado.'),
   ('Escolher o primeiro curso', 'Abre «Explorar cursos», filtra por área ou nível e lê a descrição e o programa. Os cursos gratuitos mostram «Grátis» no cartão; os pagos mostram o preço em Meticais antes de confirmares.'),
 ]),
 'docs.courses': ('Cursos', [
   ('Inscrever-te num curso', 'No cartão do curso, clica «Ver curso» e depois «Inscrever-se». A ficha do curso mostra o programa completo, o número de aulas e a duração estimada antes de confirmares.'),
   ('Retomar onde ficaste', 'Em «A minha aprendizagem» aparecem todos os cursos em curso, com a barra de progresso de cada um. Clica «Continuar» para voltar exactamente à aula onde paraste.'),
 ]),
 'docs.lessons': ('Aulas e conteúdo', [
   ('Tipos de aula', 'Cada aula pode ter vídeo, texto, PDF descarregável ou um teste. O leitor marca automaticamente o tempo de estudo e guarda as tuas notas no caderno lateral.'),
   ('Marcar como concluída', 'No fim de cada aula clica «Marcar como concluída» — o progresso do curso actualiza e a aula seguinte fica assinalada como «A seguir».'),
 ]),
 'docs.quizzes': ('Testes e avaliações', [
   ('Responder a um teste', 'Os testes de escolha múltipla mostram o resultado logo no fim. Se o curso tem nota mínima, precisas de a atingir para receber o certificado — podes repetir as vezes que precisares.'),
   ('Trabalhos com ficheiro', 'Alguns cursos pedem trabalhos (PDF, imagem ou texto). Envia pelo botão do trabalho; o formador recebe, corrige e devolve comentário na mesma página.'),
 ]),
 'docs.certs': ('Certificados', [
   ('Emitir o certificado', 'Ao completar 100% do curso, «Os meus certificados» mostra o botão «Descarregar PDF». O certificado tem código de verificação único, nome do curso e carga horária.'),
   ('Verificar um certificado', 'Qualquer pessoa pode validar um certificado em «Verificar certificado», inserindo o código impresso no documento — a página confirma nome, curso e data de emissão.'),
 ]),
 'docs.live': ('Aulas ao vivo', [
   ('Entrar numa sessão', 'As sessões ao vivo agendadas pelo formador aparecem em «Ao vivo» com data, hora e botão de entrada. O aviso aparece também no painel no dia da sessão.'),
   ('Gravações', 'Se o formador gravar, a gravação fica na aula correspondente — quem perdeu a sessão vê-a depois, e o tempo de visualização conta para o progresso.'),
 ]),
 'docs.paths': ('Trilhas de aprendizagem', [
   ('O que é uma trilha', 'Uma trilha agrupa cursos por objectivo («Do zero ao primeiro website», por exemplo). Completar os cursos da trilha em ordem dá a percepção completa do tema.'),
   ('Seguir uma trilha', 'Abre «Trilhas», escolhe uma e clica «Seguir». O painel mostra o passo actual e o que falta — o próximo curso recomendado aparece sempre à vista.'),
 ]),
 'docs.shop': ('Loja e pagamentos', [
   ('Comprar um curso pago', 'No checkout escolhes o método (M-Pesa, e-Mola ou cartão), confirmas o valor e o curso é desbloqueado assim que o pagamento é confirmado — normalmente em segundos.'),
   ('Cupões', 'Se tens um cupão, insere-o no campo do checkout antes de pagar; o desconto aparece no total. Cupões expirados ou já usados são recusados com aviso claro.'),
 ]),
 'docs.materials': ('Materiais', [
   ('Descarregar materiais', 'Cada curso pode ter PDFs, modelos e ficheiros de apoio na secção «Materiais». Tudo é descarregável para estudar offline ou imprimir.'),
   ('Comprar materiais avulsos', 'Alguns materiais são vendidos à parte. Compram-se na loja com o mesmo método do checkout e ficam disponíveis para sempre na tua conta.'),
 ]),
 'docs.mobile': ('Aplicação móvel', [
   ('Instalar a app', 'Em «Obter a aplicação» descarregas o APK Android ou instalas a PWA a partir do navegador. A app tem o mesmo progresso, notificações e funcionamento offline.'),
   ('Notificações', 'A app avisa de novas aulas, respostas do formador e sessões ao vivo. Podes ajustar ou desligar as notificações nas definições da conta.'),
 ]),
 'docs.offline': ('Modo offline', [
   ('Guardar para offline', 'No leitor de aulas, clica «Guardar para offline» — a aula fica disponível sem internet. O ícone offline na barra lateral abre a lista do que está guardado.'),
   ('Sincronizar o progresso', 'Quando a internet volta, o progresso e as notas feitas offline sincronizam automaticamente com a tua conta — nada se perde.'),
 ]),
}

src = open('src/lib/i18n/dict-pt.ts', encoding='utf-8').read()
have = set(re.findall(r"'([a-zA-Z0-9_.]+)'\s*:", src))
block = ['\n  // ═══ conteúdo real da documentação (/docs) — títulos e blocos ═══']
n = 0
for sec, (title, blocks) in docs.items():
    if sec not in have:
        block.append(f"  '{sec}': '{title}',")
        n += 1
    for i, (h, b) in enumerate(blocks, 1):
        for suf, val in ((f'h{i}', h), (f'b{i}', b)):
            k = f'{sec}.{suf}'
            if k not in have:
                v = val.replace('\\', '\\\\').replace("'", "\\'")
                block.append(f"  '{k}': '{v}',")
                n += 1
idx = src.rstrip().rfind('}')
new = src[:idx] + '\n'.join(block) + '\n' + src[idx:]
open('src/lib/i18n/dict-pt.ts', 'w', encoding='utf-8').write(new)
print('docs keys added:', n)
