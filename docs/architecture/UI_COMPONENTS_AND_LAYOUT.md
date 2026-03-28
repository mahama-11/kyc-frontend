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

---

## 2. Component Decoupling Strategy

### 2.1 The `UserMenu` Component
Previously, user dropdown menus were duplicated across `Layout.tsx` and `ConsoleLayout.tsx`. 
- **Refactoring**: Extracted to `components/UserMenu.tsx`.
- **Benefit**: Ensures a Single Source of Truth (SSOT) for user actions (Profile, Admin Portal, Theme Toggle, Logout). Any changes to the user menu structure automatically propagate to all application shells.

### 2.2 The `Footer` Component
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
