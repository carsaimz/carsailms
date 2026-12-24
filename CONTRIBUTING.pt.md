# 🤝 Contribuir — Carsai Academy

🇵🇹 Português · [🌐 English](CONTRIBUTING.md)

> [!IMPORTANT]
> **Carsai Mozambique, Carsai Academy, CarsaiDev** **não são empresas** — são projectos independentes, que fazem parte do projecto principal **Carsai Mozambique** (também não registado como empresa).

Obrigado por contribuir para a plataforma de formação da Carsai Mozambique! 🇲🇿

## Como contribuir

1. **Abra uma issue** antes de mudanças grandes — descreva o problema ou a ideia;
2. **Fork** o repositório (ou trabalhe num branch dentro do projecto, se tiver acesso);
3. Crie um branch descritivo: `feat/minha-funcionalidade` ou `fix/meu-bug`;
4. Faça as alterações seguindo o estilo do código existente;
5. Abra um **Pull Request** usando o template.

## Regras do projecto

- **Idiomas:** qualquer novo texto de interface precisa de tradução nos **8 idiomas** (`src/lib/i18n/`); a documentação é separada em **dois ficheiros por idioma** — inglês `*.md` + português `*.pt.md`;
- **Mobile:** a UI é usada dentro do APK Android (Cordova) e da app Windows — teste sempre em larguras pequenas;
- **Segurança:** nunca commite segredos/keys; todas as operações de dados passam por `/api/data` com políticas por papel;
- **Estilo:** Tailwind + componentes shadcn/ui; use os componentes existentes antes de criar novos;
- **Commits:** use conventional commits — `feat:`, `fix:`, `docs:`, `ci:`, `chore:`, `refactor:`, `perf:`;
- **Lint:** `npm run lint` tem de passar sem erros antes do PR.

## O que o CarsaiBot faz por si

- 🤖 Em cada PR, o **CarsaiBot** analisa o código (segurança, qualidade, a11y) e comenta um relatório;
- 🏷️ O PR recebe etiquetas automáticas de área e tamanho;
- 📧 Se algo falhar, os mantenedores recebem email;
- 🔄 O **Dependabot** actualiza dependências todas as segundas-feiras.

## Reportar bugs

Use o template de issue **🐛 Bug / Erro** com passos claros para reproduzir, área afectada e plataforma.
