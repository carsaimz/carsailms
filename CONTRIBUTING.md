# 🤝 Contribuir / Contributing — Carsai LMS

> 🇵🇹 [Português](#-português-português) · 🇬🇧 [English](#-english-english)

---

## 🇵🇹 Português

Obrigado por contribuir para a plataforma de formação da Carsai Mozambique! 🇲🇿

### Como contribuir

1. **Abra uma issue** antes de mudanças grandes — descreva o problema ou a ideia;
2. **Fork** o repositório (ou trabalhe num branch dentro do projecto, se tiver acesso);
3. Crie um branch descritivo: `feat/minha-funcionalidade` ou `fix/meu-bug`;
4. Faça as alterações seguindo o estilo do código existente;
5. Abra um **Pull Request** usando o template.

### Regras do projecto

- **Idiomas:** qualquer novo texto de interface precisa de tradução nos **8 idiomas** (`src/lib/i18n/`); documentação deve ser **bilingue (PT + EN)**;
- **Mobile:** a UI é usada dentro do APK — teste sempre em largura pequena;
- **Segurança:** nunca commite segredos/keys; todas as operações de dados passam por `/api/data` com políticas por role;
- **Estilo:** Tailwind + componentes shadcn/ui; use os componentes existentes antes de criar novos;
- **Commits:** use conventional commits — `feat:`, `fix:`, `docs:`, `ci:`, `chore:`, `refactor:`, `perf:`;
- **Lint:** `npm run lint` tem de passar sem erros antes do PR.

### O que o CarsaiBot faz por si

- 🤖 Em cada PR, o **CarsaiBot** analisa o código (segurança, qualidade, a11y) e comenta um relatório;
- 🏷️ O PR recebe etiquetas automáticas de área e tamanho;
- 📧 Se algo falhar, os mantenedores recebem email;
- 🔄 O **Dependabot** actualiza dependências todas as segundas-feiras.

### Reportar bugs

Use o template de issue **🐛 Bug / Erro** com passos claros para reproduzir, área afectada e plataforma.

---

## 🇬🇧 English

Thanks for contributing to the Carsai Mozambique learning platform! 🇲🇿

### How to contribute

1. **Open an issue** before large changes — describe the problem or idea;
2. **Fork** the repository (or work on a branch inside the project, if you have access);
3. Create a descriptive branch: `feat/my-feature` or `fix/my-bug`;
4. Make your changes following the existing code style;
5. Open a **Pull Request** using the template.

### Project rules

- **Languages:** any new interface text needs translation into all **8 languages** (`src/lib/i18n/`); documentation must be **bilingual (PT + EN)**;
- **Mobile:** the UI runs inside the APK — always test at small widths;
- **Security:** never commit secrets/keys; all data operations go through `/api/data` with role policies;
- **Style:** Tailwind + shadcn/ui components; use existing components before creating new ones;
- **Commits:** use conventional commits — `feat:`, `fix:`, `docs:`, `ci:`, `chore:`, `refactor:`, `perf:`;
- **Lint:** `npm run lint` must pass without errors before the PR.

### What CarsaiBot does for you

- 🤖 On every PR, **CarsaiBot** analyses the code (security, quality, a11y) and comments a report;
- 🏷️ The PR gets automatic area and size labels;
- 📧 If anything fails, maintainers get an email;
- 🔄 **Dependabot** updates dependencies every Monday.

### Reporting bugs

Use the **🐛 Bug / Erro** issue template with clear reproduction steps, affected area and platform.
