# KYC Frontend - Agent Context

> **CRITICAL INSTRUCTION**: This is the source of truth for frontend architecture and constraints.
>
> 1. **Check `docs/DEVELOPER_GUIDE.md`** for coding standards (Tailwind, i18n, Components).
> 2. **Check `locales/*.ts`** before hardcoding any text.
> 3. **DO NOT** use raw `fetch`; use `ApiClient`.
> 4. **Update Docs**: If you create a new doc, index it here. Prune outdated docs.

## 1. Documentation Index

- **Guide**: [docs/DEVELOPER_GUIDE.md](docs/DEVELOPER_GUIDE.md) (Standards, Checklist)
- **Architecture**:
  - [docs/architecture/PRINCIPLES.md](docs/architecture/PRINCIPLES.md) (Adaptive Shell, Robustness)
  - [docs/architecture/STS_ARCHITECTURE.md](docs/architecture/STS_ARCHITECTURE.md) (Auth Flow)
- **Features**:
  - [docs/guides/H5_INTEGRATION.md](docs/guides/H5_INTEGRATION.md) (Embed Mode)
  - [docs/guides/PLAYGROUND_DESIGN.md](docs/guides/PLAYGROUND_DESIGN.md) (Console)

### Documentation Maintenance (Gardening)

- **Index It or Lose It**: Every new markdown file MUST be indexed here or in `docs/DEVELOPER_GUIDE.md`. Unindexed files are considered "dead code".
- **Prune relentlessly**: After major features or refactors, review existing docs.
  - **Delete** outdated files.
  - **Merge** fragmented notes into Guides.
  - **Clarify** ambiguous sections.
- **Objective Truth**: Docs should reflect the _current_ state of code.

## 2. Code Map (Where things live)

| Component   | Path                 | Description                                  |
| ----------- | -------------------- | -------------------------------------------- |
| **Entry**   | `src/main.tsx`       | App initialization, Providers                |
| Routing     | `src/App.tsx`          | Routes definition, `ProtectedRoute`                      |
| **Pages**   | `src/pages/`           | `Playground.tsx`, `ActionLiveness/index.tsx`             |
| **UI Lib**  | `src/components/UI/`   | **Reusable**: Button, Card, Input, Modal                 |
| **Logic**   | `src/services/`        | API calls (`api.ts`, `keys.ts`)                          |
| **Locales** | `src/locales/`         | `en.ts`, `zh.ts`, `th.ts`, `id.ts`                       |
| **Config**  | `src/constants.ts`     | Country capabilities, Feature flags, Demo configurations |
| **DevOps**  | `deploy/`              | **NEW**: Nginx, Docker, Promotion scripts, Environment configs |

## 3. Architecture Highlights

### DevOps & Deployment (Unified)

- **Directory**: `deploy/` contains all assets for Docker and Nginx.
- **Environment**: `nginx.conf` (Prod), `nginx.dev.conf` (Dev).
- **Promotion**: `promote_remote.sh` allows promoting a validated dev image to production by overriding the config layer.

### Authentication

- **Mechanism**: `AuthContext` (User Session) or `embed_token` (URL Param).
- **Priority**: Props Token > URL Token (STS) > User Session.
- **Embed Mode**: `?embed=true` hides Header/Sidebar.
- **Reference**: [docs/architecture/STS_AND_PLAYGROUND_AUTH.md](../docs/architecture/STS_AND_PLAYGROUND_AUTH.md).

### Styling (Tailwind CSS)

- **Colors**: Semantic only (e.g., `bg-primary-500`, `text-slate-900`).
- **Dark Mode**: `dark:` prefix is MANDATORY for all background/text colors.
- **Icons**: `lucide-react`.

### Internationalization (i18n)

- **Pattern**: `const { t } = useTheme();`
- **Source**: `locales/en.ts`.
- **Rule**: No hardcoded strings in JSX. Update EN, ZH, TH, and ID.

### Playground & Demo Gallery

- **Logic**: `PlaygroundInput` handles the "Try Examples" gallery.
- **Assets**: Static examples must be in `public/res/example/` to be served by the build.
- **Caching**: Analysis results are cached by input URL to minimize redundant API calls.

## 4. Development Constraints

1.  **No `any`**: Use strict TypeScript interfaces (`types.ts`).
2.  **No Hardware Mocks**: Use real camera APIs (`navigator.mediaDevices`). Handle `NotAllowedError`.
3.  **Mobile First**: Action Liveness must work on mobile browsers (check `h-full`, `flex-col`).
4.  **SSOT**: Use `.env` and `constants.ts` for all configuration. NEVER hardcode API URLs in services.

## 5. Quick Commands

- **Run**: `npm run dev`
- **Build**: `npm run build`
- **Lint**: `npm run lint`
- **Typecheck**: `npm run typecheck` (CRITICAL before commit)

---

## 6. Golden Rules

1.  **Verify**: Run `npm run typecheck` before finishing.
2.  **Sync**: Update `types.ts` if backend API changes.
3.  **Style**: Mimic existing React/Tailwind patterns.
4.  **Gardening**: Update this file and `docs/` after adding new features or changing folder structure.
5.  **Deps**: No new npm packages without strong justification.

_End of Context_
