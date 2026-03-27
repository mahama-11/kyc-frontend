# Frontend Architecture Principles

> **Summary**: Core principles guiding the frontend architecture, extracted from Action Liveness implementation.

## 1. Adaptive Shell Pattern
**"Unified Core, Adaptive Shell"**
- **Core Idea**: Business components (e.g., Liveness Recorder) must be environment-agnostic.
- **Implementation**:
  - **Console Mode**: Full layout with Sidebar/Header.
  - **Embed Mode**: Triggered via `?embed=true`. Strips all chrome, leaving only the business flow.
- **Benefit**: 100% code reuse between B2B Console and B2C H5 integration.

## 2. Robustness First (Media)
**"Never Assume Browser Capabilities"**
- **Media Negotiation**: Always use `getSupportedMimeType()` to detect codec support (VP9 -> VP8 -> MP4).
  - *Crucial for iOS Safari vs Android fragmentation.*
- **Wake Lock**: Mandatory for any flow > 5 seconds involving camera interaction.
- **Forced FPS**: Explicitly request `{ frameRate: { min: 15 } }` to prevent AI degradation in low light.

## 3. Visual Feedback
**"Eliminate Black-Box Anxiety"**
- **Mirroring**: Preview must be mirrored (`scaleX(-1)`) for user intuition, but the uploaded stream should match backend requirements.
- **State Transparency**: Async processes (Upload -> Queue -> Verify) must have granular UI states, not just a generic spinner.

## 4. Secure Embed Protocol
**"Trust No One"**
- **Origin Check**: `postMessage` listeners must validate `event.origin` against `VITE_EMBED_TARGET_ORIGIN`.
- **Auth Passthrough**: Support `token` (STS) in URL for scenarios where 3rd-party WebViews cannot share cookies/storage.

## 5. i18n by Default
**"Language is a Configuration, Not a Hardcoded String"**
- **No JSX Strings**: All text must use the `t` object from `useTheme()`.
- **Atomic Locales**: When adding a key to `en.ts`, it MUST be synchronized to `zh.ts`, `th.ts`, and `id.ts`.
- **Dynamic Context**: Support placeholders (e.g., `{count}`) for plurals and dynamic data.

## 6. Mobile First
**"Desktop is an Extended Viewport"**
- **Responsive Layouts**: Use `flex-col` and `h-full` to ensure components occupy the full mobile screen.
- **Touch-Friendly Targets**: Minimum 44x44px for buttons and interactive elements.
- **Paging vs Scrolling**: Prefer Paging (step-by-step) for complex flows on mobile.

## 7. SSOT Configuration
**"One Source of Truth for Logic and Style"**
- **Constants**: Centralize feature configurations, limits, and demo paths in `constants.ts`.
- **Environment**: Use `VITE_` variables for environment-specific URLs and flags.
- **Theme**: Stick to Tailwind semantic tokens (`primary-500`, `slate-900`) to ensure consistent Dark Mode support.
