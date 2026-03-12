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
- **Auth Passthrough**: Support `embed_token` in URL for scenarios where 3rd-party WebViews cannot share cookies/storage.
