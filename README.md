# exelyn-research.github.io

Static organization site for Exelyn Research: systems languages, autonomous agents, and the Excode developer environment.

## Local preview

```sh
python3 -m http.server 8080
```

Open `http://127.0.0.1:8080`.

## Languages

The header segmented language pill supports English, Bahasa Indonesia, Español,
and 日本語. The selection is stored in `localStorage`; on a first visit the site
uses the browser language when one of the four locales matches.

## Deployment

The site deploys through GitHub Pages on every push to `main` using
`.github/workflows/pages.yml`. No build step is required; `index.html`,
`styles.css`, `i18n.js`, `app.js`, and `assets/` are served as-is.

## Structure

```text
index.html                  Organization site
styles.css                  Monochrome obsidian design system
i18n.js                     English, Indonesian, Spanish, and Japanese copy
app.js                      Navigation, language pill, ecosystem matrix, lab, filters
assets/exelyn-logo.svg      Exelyn Research organization mark
assets/lyn-logo.svg         Lyn language mark
assets/excode-logo.png      Authentic Excode mark from EXELYN404/excode
.github/workflows/pages.yml GitHub Pages deployment
```
