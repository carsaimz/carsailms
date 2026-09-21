# 🤝 Contributing — Carsai LMS

🌐 English · [🇵🇹 Português](CONTRIBUTING.pt.md)

> [!IMPORTANT]
> **Carsai Mozambique, Carsai LMS, CarsaiDev** are **not companies** — they are independent projects, part of the main project **Carsai Mozambique** (also not a registered company).

Thanks for contributing to the Carsai Mozambique learning platform! 🇲🇿

## How to contribute

1. **Open an issue** before large changes — describe the problem or idea;
2. **Fork** the repository (or work on a branch inside the project, if you have access);
3. Create a descriptive branch: `feat/my-feature` or `fix/my-bug`;
4. Make your changes following the existing code style;
5. Open a **Pull Request** using the template.

## Project rules

- **Languages:** any new interface text needs translation into all **8 languages** (`src/lib/i18n/`); documentation is split into **two files per language** — English `*.md` + Portuguese `*.pt.md`;
- **Mobile:** the UI runs inside the Android APK (Cordova) and the Windows app — always test at small widths;
- **Security:** never commit secrets/keys; all data operations go through `/api/data` with role policies;
- **Style:** Tailwind + shadcn/ui components; use existing components before creating new ones;
- **Commits:** use conventional commits — `feat:`, `fix:`, `docs:`, `ci:`, `chore:`, `refactor:`, `perf:`;
- **Lint:** `npm run lint` must pass without errors before the PR.

## What CarsaiBot does for you

- 🤖 On every PR, **CarsaiBot** analyses the code (security, quality, a11y) and comments a report;
- 🏷️ The PR gets automatic area and size labels;
- 📧 If anything fails, maintainers get an email;
- 🔄 **Dependabot** updates dependencies every Monday.

## Reporting bugs

Use the **🐛 Bug / Erro** issue template with clear reproduction steps, affected area and platform.
