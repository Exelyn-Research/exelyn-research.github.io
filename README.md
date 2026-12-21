# exelyn-research.github.io

Static institutional site for Exelyn Research: systems research, formal verification, autonomous agents, and the Excode developer environment.

## Local preview

```sh
python3 -m http.server 8080
```

Open `http://127.0.0.1:8080`.

## Languages

The header segmented language pill supports English and Bahasa Indonesia.
The selection is stored in `localStorage`; on a first visit the site uses the
browser language when it is Indonesian.

## Deployment

The site deploys through GitHub Pages on every push to `main` using
`.github/workflows/pages.yml`. No build step is required; `index.html`,
`styles.css`, `i18n.js`, `app.js`, and `assets/` are served as-is.

## Structure

```text
index.html                  Institutional organization site
styles.css                  Monochrome obsidian glass design system
i18n.js                     English and Indonesian copy
app.js                      Navigation, language pill, and mobile menu
assets/exelyn-logo.svg      Exelyn Research organization mark
assets/lyn-logo.svg         Lyn language mark
assets/excode-logo.png      Authentic Excode mark from EXELYN404/excode
.github/workflows/pages.yml GitHub Pages deployment
```
