# Frontend UI Components & Layout Architecture

## 1. Layout Hierarchy
The application uses a nested layout strategy to handle different contexts (Marketing vs. Application Workspace) cleanly.

### 1.1 Marketing / Public Layout (`components/Layout.tsx`)
- **Purpose**: Serves public-facing pages (Home, Products, Developers).
- **Structure**:
  - `Header`: Contains the main navigation and user session actions.
  - `Main Content`: The page specific content.
  - `Footer`: A comprehensive marketing footer with links to legal, product, and developer resources.
- **Routing**: This layout is applied to `/`, `/products`, `/developers`, etc.

### 1.2 Application Workspace Layout (`components/ConsoleLayout.tsx`)
- **Purpose**: Serves the core B2B Console and Admin portal.
- **Structure**:
  - `Sidebar`: Context-aware navigation (Workspace, Developers, Settings).
  - `Header`: Minimal top bar containing Organization switcher, Notifications, and `UserMenu`.
  - **No Global Footer**: To maximize vertical space for data tables and logs, and maintain an immersive "app" feel.

### 1.3 Personal Settings Layout (`pages/account/Layout.tsx`)
- **Purpose**: Serves the user's personal settings context (Profile, Security, Preferences).
- **Structure**:
  - `Header`: Extremely minimal, containing a "Back to Console" button and breadcrumbs.
  - `Sidebar`: Settings-specific navigation.
  - **No Global Footer**: Similar to the Console Layout, personal settings do not include the marketing footer to avoid distraction.
- **Routing Independence**: Crucially, this layout is completely decoupled from `ConsoleLayout`. It sits at `/account/*` (not `/console/account/*`). This ensures that users who do not belong to any organization (Zero-Org state) can still access their personal settings without triggering the Console's organization-requirement interceptors.

### 1.4 Onboarding Layout (`pages/Onboarding.tsx`)
- **Purpose**: A dedicated "Zero-Org" trap. If a user logs in but has no organizations (or deleted their last one), the global routing (`App.tsx`) forces them here.
- **Capabilities**: They cannot navigate to `/console/*`. They can only create an organization, or navigate to `/account/*` to modify their profile or log out.

---

## 2. Component Decoupling Strategy

### 2.1 The `UserMenu` Component
Previously, user dropdown menus were duplicated across `Layout.tsx` and `ConsoleLayout.tsx`. 
- **Refactoring**: Extracted to `components/UserMenu.tsx`.
- **Benefit**: Ensures a Single Source of Truth (SSOT) for user actions (Profile, Admin Portal, Theme Toggle, Logout). Any changes to the user menu structure automatically propagate to all application shells.
- **Zero-Org Awareness**: The component conditionally hides links that require organization context (like "Dashboard") if the user is in a Zero-Org state.

### 2.2 The `Avatar` Component (Dynamic Fallbacks)
- **Refactoring**: Enhanced `components/UI.tsx` -> `Avatar`.
- **Benefit**: If a user lacks a profile picture (e.g., failed to fetch from OAuth provider), the component falls back to their initials. To improve the SaaS visual quality, a stable, dynamic gradient background is generated using a string hashing algorithm on the user's name or email. This ensures visual consistency across sessions without requiring stored avatar images.

### 2.3 The `Footer` Component
Previously embedded directly within `Layout.tsx`.
- **Refactoring**: Extracted to `components/Footer.tsx`.
- **Benefit**: Allows specific marketing pages to include the footer without forcing the layout wrapper to conditionally render it. It explicitly keeps the Application Workspaces (Console/Account) clean.

---

## 3. Active Sessions Management (Security UI)
The application implements a real-time "Active Sessions" device manager in `pages/account/Security.tsx`.

### 3.1 Data Flow
- **Fetch**: Queries `GET /api/v1/console/users/me/sessions` to retrieve a list of active JWT tokens associated with the user across all devices.
- **Revoke**: Sends `DELETE /api/v1/console/users/me/sessions/:id` to explicitly blocklist a specific JWT.

### 3.2 UI Representation
- **Device Recognition**: Uses visual icons (`Laptop`, `Smartphone`, `Monitor`) based on the parsed `User-Agent` string.
- **Current Device Tagging**: Identifies the session matching the currently used JWT to prevent self-revocation.
- **Responsive Design**: The "Revoke" button shifts from inline to full-width on mobile viewports to prevent horizontal overflow.

---

## 4. Internationalization (i18n) Enforcement
- **Principle**: No hardcoded strings in Account or Settings UI.
- **Implementation**: The `locales/en.ts` and `locales/zh.ts` dictionaries include dedicated namespaces (e.g., `settings`, `profile`, `security`) covering every UI label, button text, and placeholder.
- **Theme Coupling**: Language switching is handled alongside Theme switching in `Preferences.tsx`, leveraging the global `ThemeContext`.

---

## 5. Large Page Decomposition

### 5.1 Admin Console Split
- **Previous Shape**: `pages/Admin.tsx` contained dashboard, monitor, users, plans, organizations, and audit views in one oversized route file.
- **Current Structure**:
  - `pages/Admin.tsx`: Route shell only
  - `pages/admin/*.tsx`: Independent page modules for each admin sub-area
  - `pages/admin/components/*`: Shared table helpers like pagination and sortable headers
- **Benefit**: Route ownership is separated from page implementation, making each admin screen independently maintainable and easier to test.

### 5.2 Attendance Punch Split
- **Previous Shape**: `pages/attendance/Punch.tsx` mixed identity lookup, location bootstrap, active liveness orchestration, fallback photo flow, records rendering, and success/error states in a single file.
- **Current Structure**:
  - `pages/attendance/Punch.tsx`: Page shell and state routing
  - `pages/attendance/punch/views/*`: State-specific presentation components
  - `pages/attendance/punch/hooks/*`: Page-level hooks for bootstrap, clock, toast, location, headless liveness, and submission flow
- **Benefit**: The punch page now follows a clearer orchestration model where UI rendering, environment setup, and submission/liveness logic evolve independently without pushing the main page back over the line-limit guardrail.

### 5.3 Attendance Site Center Capture
- **Admin Console Role**: `pages/console/attendance/components/SitesPanel.tsx` now supports map-based site creation, radius preview, fine-grained north/south/east/west micro-adjustments, and calibration-link generation for field operators.
- **Group-to-Site Role**: `pages/console/attendance/components/GroupSiteBindingsPanel.tsx` lets one attendance group bind multiple punch sites while keeping one primary site for fallback resolution.
- **Field Calibration Role**: `pages/attendance/SiteCenter.tsx` serves a mobile H5 calibration flow where store operators collect on-site GPS samples, adjust the center point on a map, and submit the candidate center for admin review.
- **Review Role**: `pages/console/attendance/components/SiteCenterSubmissionsPanel.tsx` keeps site-center submissions in a review queue so console administrators approve before overwriting the active site coordinates.
