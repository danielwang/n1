# AGENTS.md

## Project purpose

`n1 prototype` is a frontend-only SaaS prototype for idea validation and product demonstrations. Build the actual product interface, not a marketing landing page. Prioritize polished, believable interactions over production backend functionality.

The assumed product journey is: capture an idea, review its audience and validation signal, run or draft an experiment, and use the resulting evidence to decide what to build next. If a product requirement is incomplete, state the assumption in the relevant documentation or final handoff.


## Product knowledge and design standards

- Read `PRODUCT.md` before designing, implementing or modifying any product feature.
- Use `PRODUCT.md` to understand the product domain, personas, terminology, feature relationships and business context.
- Do not invent product features, business rules, permissions or technical capabilities.
- If product documentation conflicts with the existing implementation, identify the conflict before making changes.


## UI Design
 
Read `DESIGN.repository.md` before making UI changes. Which design to follow depends on the story:
 
- If the task has a Figma design, Figma decides what to build: layout, content and which components to use. `DESIGN.repository.md` is supporting guidance for anything Figma doesn't cover.
- If the task has no Figma design, `design.md` is the main design reference.
- Follow its design principles, component selection and interaction patterns.
- Reuse existing components and supported variants.
- Treat the application theme and component library as the source of truth for implementation. Where Figma's values differ from the theme, use the theme and report the difference.
- Do not override component styling or introduce unnecessary hardcoded values.
- Report design system discrepancies rather than silently correcting them.
- Do not modify shared components or theme tokens unless explicitly requested.

## Figma account

- Use the Figma MCP connected as `dwang@gocloudforce.com` for this project. The reference file is [Master – N1 Mockups](https://www.figma.com/design/Xli3DdUg0KWKd32wLXNt4a/Master---N1--Mockups).
- Before Figma work, call `whoami` and confirm the email is `dwang@gocloudforce.com`. Do not switch to or use another Figma account for this project.
- If that account is unavailable, stop Figma work and ask the user to reconnect it. Do not use another account as a fallback.

## Technology

- Use Vite, React, and TypeScript.
- Use shadcn/ui as the primary component system when adding or extending UI. Customize components to follow `design.md`.
- Use `@iconify/react` with Solar `-linear` icons for UI controls. Existing offline Solar data imports are equivalent to `solar:*` names and keep icons available without a network request. Size icons explicitly and mark decorative icons `aria-hidden`; give icon-only controls an accessible name.
- The shadcn CLI does not support Solar as a generated icon library and may still emit `lucide-react` imports when `components.json` says `solar`. Replace those imports and usages with Solar equivalents immediately after adding a component, then run `npm run check:icons`. Never add Lucide as a dependency.
- Use Tailwind CSS where appropriate.
- Keep dependencies minimal; do not add a library when an existing primitive or small reusable component is sufficient.
- Prefer reusable, typed, maintainable components and realistic interface copy.

## Static application constraints

- The application must remain a completely static website deployable to GitHub Pages under a repository subpath.
- Preserve Vite’s configured relative base path (`base: './'`) unless a documented deployment decision requires changing it.
- Keep asset references base-aware and relative where possible.
- If client-side routing becomes necessary, use hash-based routing. Do not introduce features that require server-side URL rewrites.
- Do not add SSR, server components, API routes, middleware, databases, backend services, or authentication providers.

## Mock functionality

- Keep realistic, typed local mock data in local source files.
- Use client-side state for interactions. Use `localStorage` only when persistence improves the demonstration.
- Simulate relevant loading, empty, validation, success, and error states locally when they are part of the demonstrated flow.
- Controls must work convincingly and must not be decorative.
- Keep prototype-only explanations, demo labels, and notes about simulated behavior out of the product UI. Describe simulation limits in documentation or the final handoff. Use realistic user-facing copy for actions, feedback, and errors.

## Design and responsiveness

- Design desktop-first, then verify tablet and mobile layouts.
- Use shadcn/ui components when suitable, with styling aligned to `design.md`.
- Maintain accessible labels, semantic structure, keyboard navigation, visible focus states, and suitable contrast.
- Preserve minimum touch targets and prevent clipped text, overlap, broken layouts, and horizontal page overflow.
- Respect reduced-motion preferences and use motion only when it improves feedback or orientation.
- Use concise, realistic product copy; never use lorem ipsum.

## Working practices

- Inspect relevant files before editing.
- Whenever you create a new UI component in code, document it on the UI Library page in the same change. Use the actual component in a working example and show its relevant variants and interaction states.
- Keep changes focused on the requested task.
- Do not rewrite unrelated code or remove existing behavior without a clear reason.
- Do not add unnecessary abstractions or dependencies.
- Do not change `README.md` unless explicitly told to do so.
- Do not modify application code for documentation-only tasks unless required to validate documented commands.

## Verification

Do not run `npm run lint` or `npm run build` unless explicitly told to do so.

When told to verify an implementation change:

1. Run `npm run lint`.
2. Run `npm run build` (this includes the TypeScript project check and creates `dist/`).
3. Test the affected interactions in the built application, not only the development server.
4. For UI changes, check representative desktop, tablet, and mobile viewport sizes.
5. Verify that assets and any navigation remain compatible with a non-root GitHub Pages path.
6. Report which checks were completed and disclose any checks that could not be run.

Current project commands:

```bash
npm install
npm run dev
npm run lint
npm run build
npm run preview
```
