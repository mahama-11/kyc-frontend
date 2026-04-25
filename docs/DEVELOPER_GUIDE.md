# Frontend Developer Guide

> **Agent Instruction**: This is the entry point for frontend development standards.
> For architecture and feature specifics, check the `docs/` folder.

## 1. Documentation Map

| Category           | Document                                                                       | Description                                |
| ------------------ | ------------------------------------------------------------------------------ | ------------------------------------------ |
| **Architecture**   | [docs/architecture/PRINCIPLES.md](docs/architecture/PRINCIPLES.md)             | Adaptive Shell, Media Robustness, Security |
|                    | [docs/architecture/UI_COMPONENTS_AND_LAYOUT.md](docs/architecture/UI_COMPONENTS_AND_LAYOUT.md) | Layout Hierarchy and Component Decoupling |
|                    | [docs/architecture/STS_ARCHITECTURE.md](docs/architecture/STS_ARCHITECTURE.md) | Security Token Service flow                |
| **Guides**         | [docs/guides/H5_INTEGRATION.md](docs/guides/H5_INTEGRATION.md)                 | How to embed liveness in 3rd party apps    |
|                    | [docs/guides/PLAYGROUND_DESIGN.md](docs/guides/PLAYGROUND_DESIGN.md)           | Console playground internals               |
| **Knowledge Base** | [docs/kb/SNIPPETS.md](docs/kb/SNIPPETS.md)                                     | Common code snippets and solutions         |

## 2. Coding Standards

### UI & Styling

- **Tailwind**: Use semantic colors (`bg-primary-500`) over raw values.
- **Dark Mode**: `dark:` prefix is mandatory for all color properties.
- **Icons**: Use `lucide-react`.

### Internationalization (i18n)

- **Files**: `locales/registry.ts` is the single translation registry. Locale entry files remain in `locales/*.ts`, and larger domain dictionaries can be split into `locales/modules/`.
- **Usage**: Prefer `const { t, lang, setLang } = useI18n();` for i18n and `const { theme, toggleTheme } = useThemeMode();` for theme. `useTheme()` is compatibility-only. No hardcoded strings in JSX.
- **Validation**: Run `npm run check:i18n` to compare the maintained locales (`en/zh/th/id`) against `en` before merging.
- **Rule**: Always update all four language files when adding new keys.

### DevOps & Deployment

- **Directory**: `deploy/` contains Dockerfiles and Nginx configurations.
- **Environment**: Use `nginx.dev.conf` for dev image serving and `nginx.conf` for production image serving.
- **Scope**: These `deploy/nginx*.conf` files are app-local static site configs only. Public TLS, domain routing, and multi-project reverse proxy now belong in `infra/nginx/`.
- **Promotion**: Use `scripts/promote_remote.sh` to deploy validated images.

## 3. Checklist for New Features

- [ ] **Mobile First**: Does it work on portrait mobile screens?
- [ ] **Dark Mode**: Does it look good in dark theme?
- [ ] **i18n**: Are all strings extracted?
- [ ] **Error Handling**: Are API errors displayed user-friendly?
