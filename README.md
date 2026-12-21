# exelyn-research.github.io

Static organization site for Exelyn Research.

## Local preview

```sh
python3 -m http.server 8080
```

Open `http://127.0.0.1:8080`.

## Deployment

The site deploys through GitHub Pages on every push to `main` using
`.github/workflows/pages.yml`. No build step is required; `index.html`,
`styles.css`, `app.js`, and `assets/` are served as-is.

## Structure

```text
index.html                  Organization site
styles.css                  Monochrome obsidian design system
app.js                      Navigation, lab, filters, and pointer lighting
assets/exelyn-logo.svg      Exelyn Research organization mark
assets/lyn-logo.svg         Lyn language mark
.github/workflows/pages.yml GitHub Pages deployment
```
