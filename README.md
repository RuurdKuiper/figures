# Figures

A web-native **figure library** for scientific/explanatory figures made with
code. Each figure is a self-contained, interactive [Plotly.js](https://plotly.com/javascript/)
page you can open in a browser, share, or embed in an `<iframe>`. The whole repo
is published as a static site with **GitHub Pages**.

Python is available too (see [`scripts/`](scripts/)) for data processing and
generating datasets — the front end stays JavaScript so figures render natively
in the browser.

## Layout

Figures are organised by subject. Each subject gets its own folder (with
subfolders as needed), using web-safe `kebab-case` names:

```
index.html                         gallery (auto-generated list of all figures)
manifest.json / manifest.js        generated index of figures
assets/                            shared CSS, JS helpers, generated data
data/                              source datasets (iris.csv, iris.json)
scripts/                           build + data-processing scripts
figures/
  ml/
    unsupervised-learning/
      clustering/
        iris-1d.html               iris in 1D (strip plot)
        iris-2d.html               iris in 2D (scatter)
        iris-3d.html               iris in 3D (rotatable scatter)
```

### Current figures

**ML / Unsupervised learning / Clustering** — the iris dataset shown in 1D, 2D
and 3D *without* species labels. All points share one colour, so the clusters
have to be found by eye (or by an algorithm) — the point of unsupervised
clustering. Each figure has a **"Colour by species"** toggle to reveal the
ground-truth labels once students have made their guess.

## Viewing locally

Figures load their data via a `<script>` tag, so most pages open fine straight
from disk (double-click the `.html`). To view the **gallery** and browse like
the live site, serve the folder over HTTP:

```bash
npm run serve      # opens http://localhost:8080
```

## Adding a figure

1. Create an HTML file in the right subject folder under `figures/`.
   Copy an existing figure as a starting point.
2. Give it these `<meta>` tags in the `<head>` — the gallery is built from them:

   ```html
   <meta name="figure-title" content="My figure" />
   <meta name="figure-description" content="One-line summary." />
   <meta name="figure-subject" content="ML / Unsupervised learning / Clustering" />
   ```

3. Regenerate the gallery index:

   ```bash
   npm run build      # node scripts/build_manifest.mjs
   ```

Relative asset paths assume the convention above (figures live four levels deep,
e.g. `figures/ml/unsupervised-learning/clustering/`). Reference shared files as
`../../../../assets/...`.

## Data

`data/iris.csv` is the source. Regenerate the JSON / browser data file with:

```bash
npm run data       # python3 scripts/generate_iris_data.py
```

This writes `data/iris.json` (canonical) and `assets/iris-data.js`
(`window.IRIS_DATA`, loaded by the figures). The species label is kept in the
data but hidden by the clustering figures, so the same data can be reused for
supervised lessons later.

## Publishing (GitHub Pages)

A workflow at [`.github/workflows/pages.yml`](.github/workflows/pages.yml)
rebuilds the manifest and deploys the whole repo on every push to `main`.

One-time setup: in the GitHub repo, go to **Settings → Pages → Build and
deployment** and set **Source = GitHub Actions**. The site then publishes to
`https://<user>.github.io/figures/`.
