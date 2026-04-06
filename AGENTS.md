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
| **Entry**   | `index.tsx`          | App initialization and root render            |
| Routing     | `App.tsx`            | Routes definition, providers, `ProtectedRoute` |
| **Pages**   | `pages/`             | `Playground.tsx`, `ActionLiveness/index.tsx`  |
| **UI Lib**  | `components/`        | Shared layout, UI, shell, and interaction components |
| **Logic**   | `services/`          | API calls and product service wrappers        |
| **Locales** | `locales/`           | `en.ts`, `zh.ts`, `th.ts`, `id.ts`            |
| **Config**  | `constants.ts`       | Country capabilities, feature flags, translations |
| **DevOps**  | `deploy/`            | Nginx, Docker, promotion scripts, environment configs |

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

- **Pattern**: Prefer `const { t, lang, setLang } = useI18n();` for i18n and `const { theme, toggleTheme } = useThemeMode();` for theme. `useTheme()` remains only as a compatibility layer.
- **Source**: `locales/registry.ts` is the single translation registry. Locale files live in `locales/*.ts`, and larger domain dictionaries can be split under `locales/modules/`.
- **Check**: Run `npm run check:i18n` after locale changes to ensure the maintained locales (`en/zh/th/id`) stay key-aligned with `en`.
- **Rule**: No hardcoded strings in JSX. Update EN, ZH, TH, and ID.

### Playground & Demo Gallery

- **Logic**: `PlaygroundInput` handles the "Try Examples" gallery.
- **Assets**: Static examples must be in `public/res/example/` to be served by the build.
- **Caching**: Analysis results are cached by input URL to minimize redundant API calls.

### Frontend Contract Discipline

- **Service Layer First**: Route components should depend on `services/` or `lib/api.ts` contracts instead of hand-rolling request payloads repeatedly.
- **Typed Contract Sync**: If backend response shape changes, update frontend types and UI assumptions in the same change.
- **Do Not Drift**: Playground, H5, Console, and Embed modes may present different UI, but they should share the same source-of-truth contract wherever possible.

### Release Safety

- **Progressive Productization**: Pilot pages or internal demos should be explicitly marked in docs until auth, empty states, monitoring, and support expectations are ready.
- **Fallback Behavior**: Camera denial, network failure, upload retry, and timeout states are product behavior, not edge cases. Document them and keep them testable.
- **Privacy Boundary**: Do not expand use of `localStorage` / `sessionStorage` for sensitive employee or auth data without documenting the reason, scope, and cleanup behavior.

## 4. Development Constraints

1.  **No `any`**: Use strict TypeScript interfaces (`types.ts`).
2.  **No Hardware Mocks**: Use real camera APIs (`navigator.mediaDevices`). Handle `NotAllowedError`.
3.  **Mobile First**: Action Liveness must work on mobile browsers (check `h-full`, `flex-col`).
4.  **SSOT**: Use `.env` and `constants.ts` for all configuration. NEVER hardcode API URLs in services.
5.  **Single Request Pattern**: Prefer the existing API client abstractions. Avoid mixing `fetch`, raw `axios`, and custom wrappers for the same product path without a deliberate reason.
6.  **Route Truthfulness**: Keep route docs and folder references aligned with the actual project structure. Do not leave historical `src/...` paths after moves.
7.  **Compatibility Awareness**: If a page depends on backend pilot behavior or temporary endpoints, state that clearly in docs rather than implying GA-ready behavior.

## 5. Quick Commands

- **Run**: `npm run dev`
- **Build**: `npm run build`
- **Typecheck**: `npm run typecheck` (CRITICAL before commit)
- **Smoke**: `npm run test:smoke`

---

## 6. Golden Rules

1.  **Verify (DoD)**:
    - UI-only small changes: run `npm run typecheck` and verify the affected page flow.
    - Route/auth/service/recording/upload changes: run `npm run typecheck` plus the relevant smoke/E2E coverage.
    - Backend contract-related changes: update frontend types and validate the affected mode or page.
    - Provide a short validation report (what ran, what didn’t, risks).
2.  **Sync**: Update `types.ts` if backend API changes.
3.  **Style**: Mimic existing React/Tailwind patterns.
4.  **Gardening**: Update this file and `docs/` after adding new features or changing folder structure.
5.  **Deps**: No new npm packages without strong justification.
6.  **Contracts**: UI assumptions about auth, status codes, and payload shape must be traceable to a documented backend contract.
7.  **User-State Safety**: Persist only the minimum client-side state necessary for the experience, and document anything identity- or auth-related.

_End of Context_
