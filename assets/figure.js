/* Shared helpers for the iris clustering figures.
 * Expects window.IRIS_DATA (from assets/iris-data.js) and Plotly to be loaded.
 *
 * Everything here renders the data WITHOUT the species label: the point of the
 * unsupervised-clustering figures is that the classification is unknown, so all
 * points share one neutral colour and the viewer has to find structure by eye.
 */
(function (global) {
  "use strict";

  const IRIS = global.IRIS_DATA;
  if (!IRIS) {
    throw new Error("iris-data.js must be loaded before figure.js");
  }

  // Pretty axis labels, e.g. sepal_length -> "Sepal length (cm)".
  function featureLabel(key) {
    const words = key.replace(/_/g, " ");
    const cap = words.charAt(0).toUpperCase() + words.slice(1);
    return `${cap} (cm)`;
  }

  // Extract one feature column as an array of numbers.
  function column(key) {
    return IRIS.data.map((row) => row[key]);
  }

  // Neutral marker: identical colour for every point => clusters must be
  // discovered, not read off a legend.
  const NEUTRAL = "#6ea8fe";

  // Colours used only when the "colour by species" toggle is on — i.e. to
  // reveal the ground-truth labels after students have guessed the clusters.
  // Colour-blind-friendly and high-contrast on the dark background.
  const SPECIES_COLORS = {
    setosa: "#4e79a7",
    versicolor: "#f28e2b",
    virginica: "#59a14f",
  };

  function speciesColor(species) {
    return SPECIES_COLORS[species] || NEUTRAL;
  }

  /**
   * Build Plotly traces for a 1D/2D/3D scatter, optionally split by species.
   *
   * opts:
   *   type            "scatter" | "scatter3d"
   *   coords          { x:[], y:[], z?:[] } parallel arrays, one per flower
   *   markerSize      number
   *   opacity         number
   *   colorBySpecies  boolean — true => one trace per species with a legend;
   *                   false => a single neutral trace (clusters unknown).
   *   hover           coordinate part of the hovertemplate, e.g.
   *                   "<br>Petal length (cm): %{x}"
   */
  function buildTraces(opts) {
    const { type, coords, markerSize, opacity, colorBySpecies, hover } = opts;
    const is3d = !!coords.z;
    const labels = IRIS.data.map((_, i) => `flower #${i + 1}`);

    function makeTrace(indices, name, color) {
      const trace = {
        type,
        mode: "markers",
        x: indices.map((i) => coords.x[i]),
        y: indices.map((i) => coords.y[i]),
        marker: { size: markerSize, color, opacity, line: { width: 0 } },
        text: indices.map((i) =>
          name ? `${labels[i]}<br>species: ${IRIS.data[i].species}` : labels[i]
        ),
        hovertemplate: `%{text}${hover}<extra></extra>`,
        name: name || "flowers",
        showlegend: Boolean(name),
      };
      if (is3d) trace.z = indices.map((i) => coords.z[i]);
      return trace;
    }

    if (!colorBySpecies) {
      const all = coords.x.map((_, i) => i);
      return [makeTrace(all, null, NEUTRAL)];
    }

    // Group indices by species, preserving first-seen order.
    const order = [];
    const groups = {};
    IRIS.data.forEach((row, i) => {
      if (!groups[row.species]) {
        groups[row.species] = [];
        order.push(row.species);
      }
      groups[row.species].push(i);
    });
    return order.map((sp) => makeTrace(groups[sp], sp, speciesColor(sp)));
  }

  const FONT = {
    family:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    color: "#e6e8ee",
  };

  // Dark layout matching figure.css. Pass overrides to merge in (shallow).
  function darkLayout(extra) {
    const base = {
      paper_bgcolor: "rgba(0,0,0,0)",
      plot_bgcolor: "rgba(0,0,0,0)",
      font: FONT,
      margin: { l: 60, r: 20, t: 20, b: 55 },
      showlegend: false,
      hoverlabel: { bgcolor: "#171a23", bordercolor: "#262b38" },
    };
    return Object.assign(base, extra || {});
  }

  const AXIS = {
    gridcolor: "#262b38",
    zerolinecolor: "#3a4153",
    linecolor: "#3a4153",
    tickcolor: "#3a4153",
    color: "#9aa3b2",
  };

  // Plotly mode-bar / responsiveness config shared by every figure.
  const CONFIG = {
    responsive: true,
    displaylogo: false,
    modeBarButtonsToRemove: ["lasso2d", "select2d"],
    toImageButtonOptions: { format: "png", scale: 2 },
  };

  global.FigureLib = {
    IRIS,
    featureLabel,
    column,
    darkLayout,
    axis: () => Object.assign({}, AXIS),
    NEUTRAL,
    SPECIES_COLORS,
    speciesColor,
    buildTraces,
    CONFIG,
    // Populate a <select> with the feature options and select a default.
    fillFeatureSelect(select, selectedKey) {
      IRIS.features.forEach((key) => {
        const opt = document.createElement("option");
        opt.value = key;
        opt.textContent = featureLabel(key);
        if (key === selectedKey) opt.selected = true;
        select.appendChild(opt);
      });
    },
  };
})(window);
