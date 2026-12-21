# Exelyn Research Website

The institutional site for Exelyn Research: systems research, formal verification, autonomous agents, and the Excode developer environment.

## Local preview

Serve the repository root with a static HTTP server:

```sh
python3 -m http.server 8080
```

The site is available at `http://127.0.0.1:8080`.

## Language support

The header contains an English and Bahasa Indonesia language selector. The selection persists in `localStorage`. On a first visit, the site uses the browser language when it is Indonesian.

## Deployment

GitHub Pages deploys the site from `main` through `.github/workflows/pages.yml`. No build step is required; `index.html`, `styles.css`, `i18n.js`, `app.js`, and `assets/` are served as static files.

## Repository policy

`AGENTS.md` and the repository microagent policy define the mandatory Git identity, reference restrictions, documentation standard, and browser verification requirements for this repository. They apply to every contribution.

## Structure

```text
index.html                  Institutional organization site
styles.css                  Monochrome obsidian glass design system
i18n.js                     English and Indonesian copy
app.js                      Navigation, language selector, showcase, and dialogs
SPEC.md                     Website behavior and content specification
assets/exelyn-logo.svg      Exelyn Research organization mark
assets/lyn-logo.svg         Lyn language mark
assets/excode-logo.png      Excode mark from EXELYN404/excode
.github/workflows/pages.yml GitHub Pages deployment
AGENTS.md                   Repository rules
```

