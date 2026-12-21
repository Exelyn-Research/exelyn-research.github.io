# Exelyn Research Website Specification

## Purpose

The site presents Exelyn Research as an independent systems research laboratory. It covers contract-verified systems software, deterministic agent infrastructure, and the Excode developer environment. The primary audience is engineers evaluating the technical basis of the organization.

## Runtime

The site is a static document delivered through GitHub Pages. No build step, package installation, or client-side framework is required at runtime.

- `index.html` defines the document structure and content.
- `styles.css` defines the monochrome obsidian glass system and responsive behavior.
- `i18n.js` contains the English and Indonesian message catalog.
- `app.js` provides navigation, localization, showcase tabs, verifier state, replay, and publication dialogs.

## Editorial standard

Copy is written in a formal, understated institutional voice. Each statement should describe a capability, a constraint, or a verified outcome. Promotional claims, competitive attacks, and unverified assertions are excluded.

## Information architecture

The document contains the following regions, in order:

1. Fixed header with brand, primary navigation, language selector, repository link, and mobile menu control.
2. Hero with the institutional statement, supporting lead, and primary calls to action.
3. Ecosystem showcase with three tab panels: Excode Workspace, EXELYN AGENT Kernel, and Lyn Verifier.
4. About section with the laboratory statement and operating facts.
5. Research section with three research directions.
6. Principles section with four engineering and security commitments.
7. Products section with Excode, EXELYN AGENT, and Lyn.
8. Benchmark summary with measured values and counts.
9. Publications index with three entries and abstract dialogs.
10. Community section and institutional footer.

## Localization

English is the default language. The header exposes English and Bahasa Indonesia. The selected language is stored under the `exelyn-language` key in `localStorage`. On first visit, Indonesian is selected when the browser language is Indonesian.

All navigation labels, section headings, body copy, product metadata, publication metadata, dialog copy, verifier output, and accessibility labels must resolve in both languages. Product names, source code, and shell commands remain unchanged.

## Interaction contracts

- Showcase tabs update `aria-selected`, panel visibility, and focus order. Keyboard navigation supports Left, Right, Home, and End.
- The agent replay control restarts the mission trace in sequence. Each line returns to its visible state within one second.
- The Lyn verifier switches between a valid proof and an `E2003` contract violation. The diagnostic panel, obligation highlight, state pill, verdict, and structured JSON output update together.
- Publication cards open an abstract dialog without navigating away. The dialog supports Escape, backdrop dismissal, close control, and focus restoration.
- Glass surfaces track pointer position through `--mx` and `--my` custom properties. Touch input is excluded.

## Accessibility

The document provides a skip link, semantic landmarks, visible focus states, tab roles, dialog labelling, and reduced-motion handling. Decorative product previews and terminal chrome are hidden from assistive technology.

## Verification

Browser-facing changes require verification at `1440×900` and `390×844`:

- no horizontal overflow;
- no console or page errors;
- all showcase panels reachable and visible when selected;
- verifier and replay state changes reflected in the DOM;
- publication dialog opens, closes, and restores focus;
- English and Indonesian copy resolve across every section.

## Repository policy

Git identity, reference restrictions, documentation standards, and verification requirements are defined in `AGENTS.md`. They apply to every contribution.
