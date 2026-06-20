/* Shared helpers for the clustering figures.
 *
 * FigureLib.create(DATA) returns a small helper bound to one dataset, so the
 * same figure code works for any dataset that follows the payload shape emitted
 * by the scripts/generate_*.py scripts:
 *
 *   {
 *     features:    ["age", "systolic_bp", ...],
 *     labels:      { age: "Age (years)", ... },   // optional display labels
 *     label_field: "subgroup",                    // property holding the class
 *     label_name:  "subgroup",                    // word used in UI / hover
 *     classes:     ["Low risk", ...],             // class order (optional)
 *     palette:     { "Low risk": "#4e79a7", ... },// class colours (optional)
 *     data:        [ { age: 35, ..., subgroup: "Low risk" }, ... ]
 *   }
 *
 * By default every point is drawn in one neutral colour: the point of the
 * unsupervised-clustering figures is that the class is unknown, so clusters
 * must be found by eye. The "colour by ..." toggle reveals the true classes.
 */
(function (global) {
  "use strict";

  // Neutral marker: identical colour for every point => clusters must be
  // discovered, not read off a legend.
  const NEUTRAL = "#6ea8fe";

  // Fallback palette (colour-blind-friendly) when a dataset has no palette.
  const DEFAULT_PALETTE = [
    "#4e79a7",
    "#f28e2b",
    "#59a14f",
    "#e15759",
    "#76b7b2",
    "#edc948",
    "#b07aa1",
  ];

  const FONT = {
    family:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    color: "#e6e8ee",
  };

  const AXIS = {
    gridcolor: "#262b38",
    zerolinecolor: "#3a4153",
    linecolor: "#3a4153",
    tickcolor: "#3a4153",
    color: "#9aa3b2",
  };

  const CONFIG = {
    responsive: true,
    displaylogo: false,
    modeBarButtonsToRemove: ["lasso2d", "select2d"],
    toImageButtonOptions: { format: "png", scale: 2 },
  };

  function prettify(key) {
    const words = key.replace(/_/g, " ");
    return words.charAt(0).toUpperCase() + words.slice(1);
  }

  function create(DATA) {
    if (!DATA) throw new Error("FigureLib.create needs a dataset object");

    const labelField = DATA.label_field || "species";
    const labelName = DATA.label_name || labelField;
    const palette = DATA.palette || {};

    // Class order: explicit, else first-seen in the data.
    let classes = DATA.classes;
    if (!classes) {
      classes = [];
      DATA.data.forEach((row) => {
        const c = row[labelField];
        if (c != null && !classes.includes(c)) classes.push(c);
      });
    }

    function featureLabel(key) {
      return (DATA.labels && DATA.labels[key]) || prettify(key);
    }

    function column(key) {
      return DATA.data.map((row) => row[key]);
    }

    function classColor(cls) {
      if (palette[cls]) return palette[cls];
      const i = classes.indexOf(cls);
      return DEFAULT_PALETTE[(i < 0 ? 0 : i) % DEFAULT_PALETTE.length];
    }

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

    /**
     * Build Plotly traces for a 1D/2D/3D scatter, optionally split by class.
     *   type            "scatter" | "scatter3d"
     *   coords          { x:[], y:[], z?:[] } parallel arrays
     *   markerSize, opacity
     *   colorByClass    true => one trace per class + legend; false => neutral
     *   hover           coordinate part of the hovertemplate
     */
    function buildTraces(opts) {
      const { type, coords, markerSize, opacity, colorByClass, hover } = opts;
      const is3d = !!coords.z;
      const ids = DATA.data.map((_, i) => `#${i + 1}`);

      function makeTrace(indices, name, color) {
        const trace = {
          type,
          mode: "markers",
          x: indices.map((i) => coords.x[i]),
          y: indices.map((i) => coords.y[i]),
          marker: { size: markerSize, color, opacity, line: { width: 0 } },
          text: indices.map((i) =>
            name
              ? `${ids[i]}<br>${labelName}: ${DATA.data[i][labelField]}`
              : ids[i]
          ),
          hovertemplate: `%{text}${hover}<extra></extra>`,
          name: name || "samples",
          showlegend: Boolean(name),
        };
        if (is3d) trace.z = indices.map((i) => coords.z[i]);
        return trace;
      }

      if (!colorByClass) {
        const all = coords.x.map((_, i) => i);
        return [makeTrace(all, null, NEUTRAL)];
      }

      const groups = {};
      DATA.data.forEach((row, i) => {
        (groups[row[labelField]] ||= []).push(i);
      });
      return classes
        .filter((c) => groups[c])
        .map((c) => makeTrace(groups[c], c, classColor(c)));
    }

    function fillFeatureSelect(select, selectedKey) {
      DATA.features.forEach((key) => {
        const opt = document.createElement("option");
        opt.value = key;
        opt.textContent = featureLabel(key);
        if (key === selectedKey) opt.selected = true;
        select.appendChild(opt);
      });
    }

    return {
      DATA,
      rows: DATA.data,
      features: DATA.features,
      classes,
      labelName,
      featureLabel,
      column,
      classColor,
      darkLayout,
      axis: () => Object.assign({}, AXIS),
      NEUTRAL,
      CONFIG,
      buildTraces,
      fillFeatureSelect,
    };
  }

  global.FigureLib = { create, NEUTRAL, DEFAULT_PALETTE };
})(window);
