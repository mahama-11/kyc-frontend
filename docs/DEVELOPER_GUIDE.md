# Frontend Developer Guide

> **Agent Instruction**: This is the entry point for frontend development standards.
> For architecture and feature specifics, check the `docs/` folder.

## 1. Documentation Map

| Category           | Document                                                                       | Description                                |
| ------------------ | ------------------------------------------------------------------------------ | ------------------------------------------ |
| **Architecture**   | [docs/architecture/PRINCIPLES.md](docs/architecture/PRINCIPLES.md)             | Adaptive Shell, Media Robustness, Security |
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

- **Files**: `locales/en.ts` and `locales/zh.ts`.
- **Usage**: `const { t } = useTheme();`. No hardcoded strings in JSX.

### State Management

- **Local**: `useState` for component-level UI state.
- **Global**: `Context` (AuthContext, ThemeContext) for app-wide state.
- **Async**: `useEffect` with cleanups (especially for MediaStreams).

## 3. Checklist for New Features

- [ ] **Mobile First**: Does it work on portrait mobile screens?
- [ ] **Dark Mode**: Does it look good in dark theme?
- [ ] **i18n**: Are all strings extracted?
- [ ] **Error Handling**: Are API errors displayed user-friendly?
