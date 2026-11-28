# UperTib Mobile Engineering Rules

## Sources of truth

1. `UperTip/UperTib-Docs` owns product behavior, UX contracts, design tokens, component contracts, API contracts, permissions, lifecycle/state machines and implementation plans.
2. This repository owns the Patient React Native implementation.
3. Laravel is authoritative for business truth once live integration is enabled. Never recreate domain decisions in the mobile client.

When code and canonical documentation disagree, reconcile the mismatch instead of inventing a fallback.

## Page-based architecture

- Expo Router files in `src/app` own the complete page implementation: page-local types, constants, local mock fixtures, helpers, hooks, state, components and handlers live in the same .tsx file.
- Each route has a default export; layouts own navigation and state scoped across their child routes.
- Shared components, hooks, state, theme and storage may remain in `src/shared`. Standalone `shared/types` and `shared/utils` directories have been removed. Put type declarations and utility functions directly in each consuming route, component or store, including reused stateless helpers. Do not create replacement sidecar files. Types that describe an actual shared component or store may remain with that owner. Keep mutable shared state single-instance.
- Routes must not import other route modules; intentionally identical routes may share one implementation in `src/shared/components`. Shared modules must not import route modules. Routes may reuse shared modules; do not create circular dependencies or duplicate shared session state.
- `src/features` has been removed. Do not recreate feature folders, API foundations or page-specific sidecar modules.
- Preserve routes, deep links, design, behavior and persisted state during migration. Remove unused code only after checking references.
- Keep page-local code organized within the same file: imports, types, constants and mock fixtures, utilities, hooks, components, default page. Intentional duplication of static fixtures and stateless helpers is permitted for this teaching variant, not a general production recommendation.

## Current mock-first rule

- Patient flows use local mock data, not a live backend.
- No backend API foundation, HTTP client, gateway, server-state query library or backend URL configuration is required. Do not reintroduce these without explicit approval.
- Keep static demo fixtures in their consuming page or component; initial shared state belongs in its owning store. Do not recreate a standalone mock-data directory or duplicate mutable session state. Mock success is not backend truth.
- Native device location and map/reverse-geocoding functionality are separate from backend integration and must be preserved.
- Future backend integration requires a separate approved architecture and contract.

## Mobile correctness
## HeroUI Native components policy — Patient UI redesign

- Every new or redesigned patient screen MUST use the native HeroUI components directly whenever an equivalent exists: Input, TextField, Label, FieldError, InputOTP, Select, Button, Card, Typography, Dialog, BottomSheet, Tabs, Toast, etc. Do not recreate or use legacy custom visual wrappers for equivalent controls.
- Product-specific components without a HeroUI equivalent (interactive tooth diagrams, special dental/booking visuals) can remain custom and compose HeroUI elements.
- React Native View/ScrollView/SafeAreaView remain appropriate layout/platform primitives, not replacements for HeroUI visual controls.
- Preserve existing domain flows, mock behavior, auth returnTo, permissions, accessibility and Arabic/RTL while migrating. Remove legacy components only after all consumers are updated.


- TypeScript strict mode; no `any`.
- Sensitive credentials go through Secure Store when real authentication exists.
- A real mutation timeout means unknown outcome, not failure; reconcile before creating a new command when idempotency applies.
- Never expose internal eligibility/classification mechanics or protected backend identifiers.

## UX and identity

- Arabic-first, RTL-first, WCAG 2.2 AA.
- Use semantic theme roles; do not hardcode design colors in components.
- The Patient app now supports light and dark themes by explicit product direction.
- Light and dark use the exact October 2026 UberTeb identity swatches: primary #00977E, neutral ink #111111, charcoal #2A2A2A and white. The primary swatch must never shift by appearance. See docs/BRAND_THEME_2026.md.
- Neutrals carry surfaces; canonical action primary and logo mark are both `#00977E` in both themes. Never silently substitute a darker action teal.
- Filled primary and destructive actions display white labels and white icons; primary uses solid #00977E and destructive uses red. Note: white normal text on #00977E is below WCAG AA; do not claim that pairing passes contrast or change the brand swatch without explicit approval.
- On neutral surfaces, use semantic text.link for small teal text/icons when contrast is required; that does not change the primary fill. Keep brand artwork and primary fills exactly #00977E.
- No gradients, glassmorphism, decorative dashboards, pill status chips, emoji or shadow on resting cards.
- Status is never color alone; render the complete governed state treatment.
- Use logical start/end semantics rather than physical left/right assumptions.
- Do not manually reverse a row to compensate for RTL; the Arabic root direction owns row flow.
- Phone numbers, OTPs, codes and machine identifiers remain LTR inside the RTL shell.
- IBM Plex Sans Arabic is the UI family; non-zero letter spacing is prohibited for Arabic.
- Controls use the canonical 48px height and at least 44px comfortable target.
- Control radius is 8px and reading surfaces use 12px unless a governed component token says otherwise.

## Completion checklist

Remove debug logs and dead code, verify page ownership and shared boundaries, Arabic/RTL and accessibility, light/dark contrast, loading/empty/error/recovery states, then run `npm run check`.
