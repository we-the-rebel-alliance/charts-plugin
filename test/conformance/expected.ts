// Independent expected replies, targets and permission traces derived from the synthetic fixture inputs.
// Generated once from an isolated run and committed as the expected reference; tests never regenerate it.
export const EXPECTED_REPLIES = {
  "capabilities": {
    "version": "0.0.15",
    "contract": "1.0.0",
    "namespace": "charts",
    "formats": {
      "svg": true,
      "png": true,
      "gif": true,
      "html": true,
      "spec": true,
      "document": true
    },
    "engines": [
      {
        "id": "vega-lite",
        "draws": [
          "bar",
          "horizontal_bar",
          "grouped_bar",
          "stacked_bar",
          "normalized_bar",
          "diverging_bar",
          "lollipop",
          "dumbbell",
          "dot_plot",
          "bullet",
          "waterfall",
          "line",
          "multi_line",
          "area",
          "stacked_area",
          "streamgraph",
          "step_line",
          "line_band",
          "slope",
          "bump",
          "dual_axis",
          "small_multiples",
          "histogram",
          "density",
          "box_plot",
          "strip",
          "heatmap",
          "binned_heatmap",
          "pie",
          "donut",
          "radial",
          "scatter",
          "bubble",
          "regression",
          "correlation_matrix",
          "connected_scatter",
          "choropleth_world",
          "choropleth_us",
          "point_map",
          "interactive_brush"
        ],
        "note": "Compiled to Vega and rendered in a worker with a wall-clock limit and a heap cap."
      },
      {
        "id": "vega",
        "draws": [
          "treemap",
          "sunburst",
          "network",
          "tree",
          "word_cloud"
        ],
        "note": "Vega's own wordcloud transform needs a canvas; this build ships a deterministic replacement with the same parameters."
      },
      {
        "id": "echarts",
        "draws": [
          "funnel",
          "gauge",
          "parallel",
          "radar",
          "sankey",
          "chord",
          "calendar_heatmap",
          "candlestick",
          "violin",
          "sparkline_matrix",
          "pictorial_bar",
          "theme_river"
        ],
        "note": "Server-side SVG with no DOM. Renders in the calling thread; its layouts are bounded by their inputs; a timeline option becomes one frame per step, a GIF and a story page."
      },
      {
        "id": "plot",
        "draws": [
          "hexbin",
          "contour",
          "beeswarm",
          "bollinger",
          "difference_area",
          "waffle",
          "arrow_change",
          "voronoi",
          "ridgeline",
          "horizon",
          "cartogram_us_hex",
          "cartogram_eu_tile",
          "flow_map"
        ],
        "note": "Observable Plot built server-side with a headless document, inside a seeded random so the same spec and seed give the same bytes."
      },
      {
        "id": "table",
        "draws": [
          "data_table",
          "kpi_table"
        ],
        "note": "One measured SVG sized to its content, plus the same table as an accessible HTML table; no label is clipped by construction."
      },
      {
        "id": "diagram",
        "draws": [
          "flowchart",
          "sequence_diagram",
          "state_diagram",
          "er_diagram",
          "mindmap",
          "org_chart",
          "fishbone"
        ],
        "note": "Mermaid source parsed offline, or a structured recipe laid out here; every drawing also returns a Unicode outline for a terminal."
      }
    ],
    "themes": [
      {
        "name": "light",
        "mode": "light",
        "categorical": {
          "published": 7,
          "available": 20,
          "generated": 13
        },
        "description": "Calm and quiet on white; Paul Tol's colour-blind-safe palette. The default."
      },
      {
        "name": "dark",
        "mode": "dark",
        "categorical": {
          "published": 8,
          "available": 20,
          "generated": 12
        },
        "description": "For dark surfaces; Okabe and Ito palette ordered for contrast on a dark ground."
      },
      {
        "name": "high-contrast",
        "mode": "light",
        "categorical": {
          "published": 8,
          "available": 8,
          "generated": 0
        },
        "description": "Black on white, heavier lines and the Okabe and Ito palette, for low vision and projectors."
      },
      {
        "name": "print",
        "mode": "light",
        "categorical": {
          "published": 5,
          "available": 5,
          "generated": 0
        },
        "description": "For paper and PDF: white, black text, Tol's high-contrast palette that survives greyscale."
      },
      {
        "name": "presentation",
        "mode": "light",
        "categorical": {
          "published": 7,
          "available": 20,
          "generated": 13
        },
        "description": "Large type and thick marks for slides at 16:9."
      },
      {
        "name": "geist",
        "mode": "light",
        "categorical": {
          "published": 6,
          "available": 20,
          "generated": 14
        },
        "description": "Vercel Geist light: white canvas, near-black text, crisp cobalt-first categories."
      },
      {
        "name": "geist-dark",
        "mode": "dark",
        "categorical": {
          "published": 6,
          "available": 20,
          "generated": 14
        },
        "description": "Vercel Geist dark: near-black canvas, luminous categories and a dark-safe blue ramp."
      },
      {
        "name": "editorial-ft",
        "mode": "light",
        "categorical": {
          "published": 6,
          "available": 20,
          "generated": 14
        },
        "description": "Financial Times paper: warm salmon ground, Oxford blue and claret, a warm sequential ramp."
      },
      {
        "name": "editorial-economist",
        "mode": "light",
        "categorical": {
          "published": 6,
          "available": 20,
          "generated": 14
        },
        "description": "The Economist's cool stone: signature blue, cyan and red, restrained type and a blue ramp."
      }
    ],
    "fonts": [
      {
        "family": "Inter",
        "weights": [
          400,
          600
        ],
        "scripts": [
          "Latin",
          "Greek",
          "Cyrillic"
        ],
        "glyphs": 5901
      },
      {
        "family": "JetBrains Mono",
        "weights": [
          400
        ],
        "scripts": [
          "Latin",
          "Greek",
          "Cyrillic"
        ],
        "glyphs": 5901
      },
      {
        "family": "Geist",
        "weights": [
          400,
          600
        ],
        "scripts": [
          "Latin",
          "Greek",
          "Cyrillic"
        ],
        "glyphs": 5901
      },
      {
        "family": "Geist Mono",
        "weights": [
          400
        ],
        "scripts": [
          "Latin",
          "Greek",
          "Cyrillic"
        ],
        "glyphs": 5901
      }
    ],
    "dataFormats": [
      "csv",
      "tsv",
      "json",
      "jsonl",
      "parquet"
    ],
    "limits": {
      "rows": 100000,
      "dataBytes": 33554432,
      "specBytes": 524288,
      "dimension": 4000,
      "pngPixels": 40000000
    },
    "catalogue": {
      "count": 79,
      "byFamily": {
        "comparison": 12,
        "part-to-whole": 7,
        "trend": 18,
        "distribution": 10,
        "hierarchy": 3,
        "relationship": 10,
        "flow": 3,
        "map": 6,
        "text": 1,
        "table": 2,
        "diagram": 7
      },
      "byEngine": {
        "vega-lite": 40,
        "vega": 5,
        "echarts": 12,
        "plot": 13,
        "table": 2,
        "diagram": 7
      }
    },
    "tools": [
      {
        "name": "validate",
        "class": "read",
        "readOnly": true,
        "stability": "stable"
      },
      {
        "name": "recommend",
        "class": "read",
        "readOnly": true,
        "stability": "experimental"
      },
      {
        "name": "capabilities",
        "class": "read",
        "readOnly": true,
        "stability": "stable"
      },
      {
        "name": "catalogue",
        "class": "read",
        "readOnly": true,
        "stability": "stable"
      },
      {
        "name": "themes",
        "class": "read",
        "readOnly": true,
        "stability": "stable"
      },
      {
        "name": "plan_render",
        "class": "read",
        "readOnly": true,
        "stability": "stable"
      },
      {
        "name": "plan_quick",
        "class": "read",
        "readOnly": true,
        "stability": "stable"
      },
      {
        "name": "plan_update",
        "class": "read",
        "readOnly": true,
        "stability": "stable"
      },
      {
        "name": "plan_board",
        "class": "read",
        "readOnly": true,
        "stability": "stable"
      },
      {
        "name": "plan_table",
        "class": "read",
        "readOnly": true,
        "stability": "stable"
      },
      {
        "name": "plan_diagram",
        "class": "read",
        "readOnly": true,
        "stability": "stable"
      },
      {
        "name": "plan_theme_save",
        "class": "read",
        "readOnly": true,
        "stability": "stable"
      },
      {
        "name": "plan_theme_sync",
        "class": "read",
        "readOnly": true,
        "stability": "stable"
      },
      {
        "name": "plan_theme_clear",
        "class": "read",
        "readOnly": true,
        "stability": "stable"
      },
      {
        "name": "render",
        "class": "write",
        "readOnly": false,
        "stability": "stable"
      },
      {
        "name": "quick",
        "class": "write",
        "readOnly": false,
        "stability": "stable"
      },
      {
        "name": "update",
        "class": "write",
        "readOnly": false,
        "stability": "stable"
      },
      {
        "name": "board",
        "class": "write",
        "readOnly": false,
        "stability": "stable"
      },
      {
        "name": "table",
        "class": "write",
        "readOnly": false,
        "stability": "stable"
      },
      {
        "name": "diagram",
        "class": "write",
        "readOnly": false,
        "stability": "stable"
      },
      {
        "name": "theme_save",
        "class": "write",
        "readOnly": false,
        "stability": "stable"
      }
    ],
    "determinism": {
      "exact": [
        "svg",
        "png"
      ],
      "across": "same platform, byte for byte; across platforms, every coordinate equal to 10 significant digits",
      "tolerance": "trigonometry (sunburst arcs, map projections) can differ in the last digits: Math.sin and Math.atan2 are the platform's",
      "sources": [
        "seeded force and word-cloud layouts",
        "every temporal scale and time unit forced to UTC",
        "ids renumbered under a content hash",
        "bundled font bytes, never a system font",
        "no timestamps in output"
      ]
    },
    "knownLimits": [
      "Text beyond Latin, Greek and Cyrillic has no bundled glyphs (CJK, Hangul, Arabic, Hebrew, Devanagari): a theme can add a .ttf or .otf with font.files, and a label using an uncovered code point gets a FONT_GLYPH_MISSING warning.",
      "Interactive HTML lays text out with the browser's metrics, so it can differ from the SVG by a pixel or two.",
      "The word cloud places horizontal and vertical words only. In interactive HTML it is laid out by Vega's own word-cloud transform in the browser, so word positions can differ from the SVG and PNG.",
      "ECharts options cannot use dataZoom, brush, toolbox, timeline, thumbnail: this build's ECharts runtime does not include them, so an option that does is refused (ECHARTS_COMPONENT_UNSUPPORTED).",
      "There is no PDF output and no Plotly input, and no mp4 without ffmpeg installed: the engines are Vega-Lite, Vega, ECharts, Plot, tables and diagrams, and a GIF is built in-process.",
      "A diagram's Mermaid support covers graph/flowchart, sequence, state, class and ER diagrams; other Mermaid kinds (gantt, pie, journey, git graph) are refused with the kinds that work, and the structured recipes cover mindmaps, org charts, fishbones and architecture flows.",
      "A categorical palette distinguishes up to 20 series; past a theme's published colours the rest are generated and are not a tested colour-blind-safe set."
    ],
    "interactions": {
      "html": [
        {
          "engine": "vega-lite",
          "id": "vega-lite-tooltip",
          "what": "Tooltips from a tooltip encoding or mark.tooltip, via vega-tooltip."
        },
        {
          "engine": "vega-lite",
          "id": "vega-lite-interval-selection",
          "what": "Interval selections (params with select: interval) authored in the spec: drag to select, as in interactive_brush."
        },
        {
          "engine": "vega",
          "id": "vega-signals",
          "what": "Signals and event streams authored in a Vega spec, evaluated without code generation."
        },
        {
          "engine": "echarts",
          "id": "echarts-tooltip",
          "what": "Tooltips on hover (an axis tooltip for line and bar series, an item tooltip otherwise), added when the option has none."
        },
        {
          "engine": "echarts",
          "id": "echarts-legend-toggle",
          "what": "Clicking a legend entry shows or hides that series (ECharts' own legend behaviour, when the option has a legend)."
        }
      ],
      "presets": [
        {
          "engine": "vega-lite",
          "id": "recipe-tooltip",
          "what": "tooltip auto: hovering a mark shows the values it draws, titled and formatted like the axes; the same values are in a keyboard-reachable data table."
        },
        {
          "engine": "vega-lite",
          "id": "recipe-legend-highlight",
          "what": "legend highlight: choosing a series in the legend, or with its button, emphasises it; every mark, scale and stacked total stays; Clear highlight restores."
        },
        {
          "engine": "vega-lite",
          "id": "recipe-x-zoom",
          "what": "x zoom (temporal line and area): wheel to zoom and drag to pan the x domain; y keeps its domain; Reset zoom or double-click restores."
        },
        {
          "engine": "vega-lite",
          "id": "recipe-interval-brush",
          "what": "interval brush (scatter and bubble): drag a rectangle to emphasise the marks inside; Clear selection or double-click clears."
        },
        {
          "engine": "vega-lite",
          "id": "recipe-responsive",
          "what": "responsive layout: the live chart re-plans at its container's width with the same planner, keeping its selections; a width no layout fits keeps the last valid view and says so."
        }
      ],
      "unsupported": [
        {
          "engine": "echarts",
          "option": "dataZoom",
          "instead": "Remove dataZoom: the output is a static SVG, so there is no zoom window to drag. Draw the full range, or filter the rows to the period to show."
        },
        {
          "engine": "echarts",
          "option": "brush",
          "instead": "Remove brush: a static SVG has no brush handles to drag. For a brushable chart use Vega-Lite with params: [{\"name\": \"brush\", \"select\": \"interval\"}] (tools.charts.catalogue id interactive_brush)."
        },
        {
          "engine": "echarts",
          "option": "toolbox",
          "instead": "Remove toolbox: its zoom, brush, restore and save tools are not part of a static output; ask for png or svg output to save the chart."
        },
        {
          "engine": "echarts",
          "option": "timeline",
          "instead": "Remove timeline: a static SVG shows one frame of a timeline, so an authored timeline has no scrubber to click. Draw one chart per period, or build a bar chart race or a bubble story, which renders each frame for you."
        },
        {
          "engine": "echarts",
          "option": "thumbnail",
          "instead": "Remove thumbnail: the overview thumbnail is not part of a static output."
        }
      ]
    },
    "documents": {
      "versions": [
        1
      ],
      "artifact": {
        "format": "charts-artifact",
        "version": 1,
        "file": "<name>.chart.json"
      },
      "recipeCompiler": 1,
      "tools": {
        "create": [
          "quick",
          "render"
        ],
        "replay": [
          "render",
          "validate"
        ],
        "update": "update"
      }
    },
    "recipes": [
      {
        "id": "bar",
        "name": "Bar chart",
        "family": "comparison",
        "bindings": [
          {
            "role": "category",
            "required": "always",
            "kind": "category"
          },
          {
            "role": "value",
            "required": "unless-count",
            "kind": "measure"
          }
        ],
        "options": {
          "aggregate": {
            "values": [
              "none",
              "sum",
              "mean",
              "median",
              "min",
              "max",
              "count"
            ],
            "default": "none"
          },
          "sort": {
            "values": [
              "input",
              "category-ascending",
              "category-descending",
              "value-ascending",
              "value-descending"
            ],
            "default": "input"
          },
          "xTitle": {
            "maxLength": 120
          },
          "yTitle": {
            "maxLength": 120
          }
        },
        "groupBy": [
          "category"
        ],
        "colorDomain": null,
        "interactions": {
          "tooltip": [
            "auto",
            "off"
          ],
          "legend": [
            "static"
          ],
          "zoom": [
            "none"
          ],
          "brush": [
            "none"
          ]
        },
        "interactionDefaults": {
          "tooltip": "auto",
          "legend": "static",
          "zoom": "none",
          "brush": "none"
        },
        "layout": {
          "targets": [
            "inline",
            "analysis",
            "report",
            "presentation",
            "paper"
          ],
          "modes": [
            "fixed",
            "responsive"
          ]
        }
      },
      {
        "id": "horizontal_bar",
        "name": "Horizontal bar",
        "family": "comparison",
        "bindings": [
          {
            "role": "category",
            "required": "always",
            "kind": "category"
          },
          {
            "role": "value",
            "required": "unless-count",
            "kind": "measure"
          }
        ],
        "options": {
          "aggregate": {
            "values": [
              "none",
              "sum",
              "mean",
              "median",
              "min",
              "max",
              "count"
            ],
            "default": "none"
          },
          "sort": {
            "values": [
              "input",
              "category-ascending",
              "category-descending",
              "value-ascending",
              "value-descending"
            ],
            "default": "input"
          },
          "xTitle": {
            "maxLength": 120
          },
          "yTitle": {
            "maxLength": 120
          }
        },
        "groupBy": [
          "category"
        ],
        "colorDomain": null,
        "interactions": {
          "tooltip": [
            "auto",
            "off"
          ],
          "legend": [
            "static"
          ],
          "zoom": [
            "none"
          ],
          "brush": [
            "none"
          ]
        },
        "interactionDefaults": {
          "tooltip": "auto",
          "legend": "static",
          "zoom": "none",
          "brush": "none"
        },
        "layout": {
          "targets": [
            "inline",
            "analysis",
            "report",
            "presentation",
            "paper"
          ],
          "modes": [
            "fixed",
            "responsive"
          ]
        }
      },
      {
        "id": "grouped_bar",
        "name": "Grouped bar",
        "family": "comparison",
        "bindings": [
          {
            "role": "category",
            "required": "always",
            "kind": "category"
          },
          {
            "role": "series",
            "required": "always",
            "kind": "series"
          },
          {
            "role": "value",
            "required": "unless-count",
            "kind": "measure"
          }
        ],
        "options": {
          "aggregate": {
            "values": [
              "none",
              "sum",
              "mean",
              "median",
              "min",
              "max",
              "count"
            ],
            "default": "none"
          },
          "sort": {
            "values": [
              "input",
              "category-ascending",
              "category-descending"
            ],
            "default": "input"
          },
          "xTitle": {
            "maxLength": 120
          },
          "yTitle": {
            "maxLength": 120
          }
        },
        "groupBy": [
          "category",
          "series"
        ],
        "colorDomain": "series",
        "interactions": {
          "tooltip": [
            "auto",
            "off"
          ],
          "legend": [
            "static",
            "highlight (needs a series binding)"
          ],
          "zoom": [
            "none"
          ],
          "brush": [
            "none"
          ]
        },
        "interactionDefaults": {
          "tooltip": "auto",
          "legend": "static",
          "zoom": "none",
          "brush": "none"
        },
        "layout": {
          "targets": [
            "inline",
            "analysis",
            "report",
            "presentation",
            "paper"
          ],
          "modes": [
            "fixed",
            "responsive"
          ]
        }
      },
      {
        "id": "stacked_bar",
        "name": "Stacked bar",
        "family": "comparison",
        "bindings": [
          {
            "role": "category",
            "required": "always",
            "kind": "category"
          },
          {
            "role": "series",
            "required": "always",
            "kind": "series"
          },
          {
            "role": "value",
            "required": "unless-count",
            "kind": "measure"
          }
        ],
        "options": {
          "aggregate": {
            "values": [
              "none",
              "sum",
              "mean",
              "median",
              "min",
              "max",
              "count"
            ],
            "default": "none"
          },
          "sort": {
            "values": [
              "input",
              "category-ascending",
              "category-descending"
            ],
            "default": "input"
          },
          "xTitle": {
            "maxLength": 120
          },
          "yTitle": {
            "maxLength": 120
          }
        },
        "groupBy": [
          "category",
          "series"
        ],
        "colorDomain": "series",
        "interactions": {
          "tooltip": [
            "auto",
            "off"
          ],
          "legend": [
            "static",
            "highlight (needs a series binding)"
          ],
          "zoom": [
            "none"
          ],
          "brush": [
            "none"
          ]
        },
        "interactionDefaults": {
          "tooltip": "auto",
          "legend": "static",
          "zoom": "none",
          "brush": "none"
        },
        "layout": {
          "targets": [
            "inline",
            "analysis",
            "report",
            "presentation",
            "paper"
          ],
          "modes": [
            "fixed",
            "responsive"
          ]
        }
      },
      {
        "id": "line",
        "name": "Line chart",
        "family": "trend",
        "bindings": [
          {
            "role": "x",
            "required": "always",
            "kind": "position"
          },
          {
            "role": "y",
            "required": "unless-count",
            "kind": "measure"
          },
          {
            "role": "series",
            "required": "optional",
            "kind": "series"
          }
        ],
        "options": {
          "xType": {
            "values": [
              "temporal",
              "quantitative",
              "ordinal"
            ],
            "required": true
          },
          "aggregate": {
            "values": [
              "none",
              "sum",
              "mean",
              "median",
              "min",
              "max",
              "count"
            ],
            "default": "none"
          },
          "xSort": {
            "values": [
              "input",
              "ascending",
              "descending"
            ],
            "default": "ascending for temporal and quantitative x; input for ordinal x"
          },
          "xTitle": {
            "maxLength": 120
          },
          "yTitle": {
            "maxLength": 120
          }
        },
        "groupBy": [
          "x",
          "series"
        ],
        "colorDomain": "series",
        "interactions": {
          "tooltip": [
            "auto",
            "off"
          ],
          "legend": [
            "static",
            "highlight (needs a series binding)"
          ],
          "zoom": [
            "none",
            "x (temporal x only)"
          ],
          "brush": [
            "none"
          ]
        },
        "interactionDefaults": {
          "tooltip": "auto",
          "legend": "static",
          "zoom": "none",
          "brush": "none"
        },
        "layout": {
          "targets": [
            "inline",
            "analysis",
            "report",
            "presentation",
            "paper"
          ],
          "modes": [
            "fixed",
            "responsive"
          ]
        }
      },
      {
        "id": "area",
        "name": "Area chart",
        "family": "trend",
        "bindings": [
          {
            "role": "x",
            "required": "always",
            "kind": "position"
          },
          {
            "role": "y",
            "required": "unless-count",
            "kind": "measure"
          },
          {
            "role": "series",
            "required": "optional",
            "kind": "series"
          }
        ],
        "options": {
          "xType": {
            "values": [
              "temporal",
              "quantitative",
              "ordinal"
            ],
            "required": true
          },
          "aggregate": {
            "values": [
              "none",
              "sum",
              "mean",
              "median",
              "min",
              "max",
              "count"
            ],
            "default": "none"
          },
          "xSort": {
            "values": [
              "input",
              "ascending",
              "descending"
            ],
            "default": "ascending for temporal and quantitative x; input for ordinal x"
          },
          "xTitle": {
            "maxLength": 120
          },
          "yTitle": {
            "maxLength": 120
          }
        },
        "groupBy": [
          "x",
          "series"
        ],
        "colorDomain": "series",
        "interactions": {
          "tooltip": [
            "auto",
            "off"
          ],
          "legend": [
            "static",
            "highlight (needs a series binding)"
          ],
          "zoom": [
            "none",
            "x (temporal x only)"
          ],
          "brush": [
            "none"
          ]
        },
        "interactionDefaults": {
          "tooltip": "auto",
          "legend": "static",
          "zoom": "none",
          "brush": "none"
        },
        "layout": {
          "targets": [
            "inline",
            "analysis",
            "report",
            "presentation",
            "paper"
          ],
          "modes": [
            "fixed",
            "responsive"
          ]
        }
      },
      {
        "id": "stacked_area",
        "name": "Stacked area",
        "family": "trend",
        "bindings": [
          {
            "role": "x",
            "required": "always",
            "kind": "position"
          },
          {
            "role": "y",
            "required": "unless-count",
            "kind": "measure"
          },
          {
            "role": "series",
            "required": "always",
            "kind": "series"
          }
        ],
        "options": {
          "xType": {
            "values": [
              "temporal",
              "quantitative",
              "ordinal"
            ],
            "required": true
          },
          "aggregate": {
            "values": [
              "none",
              "sum",
              "mean",
              "median",
              "min",
              "max",
              "count"
            ],
            "default": "none"
          },
          "xSort": {
            "values": [
              "input",
              "ascending",
              "descending"
            ],
            "default": "ascending for temporal and quantitative x; input for ordinal x"
          },
          "xTitle": {
            "maxLength": 120
          },
          "yTitle": {
            "maxLength": 120
          }
        },
        "groupBy": [
          "x",
          "series"
        ],
        "colorDomain": "series",
        "interactions": {
          "tooltip": [
            "auto",
            "off"
          ],
          "legend": [
            "static",
            "highlight (needs a series binding)"
          ],
          "zoom": [
            "none"
          ],
          "brush": [
            "none"
          ]
        },
        "interactionDefaults": {
          "tooltip": "auto",
          "legend": "static",
          "zoom": "none",
          "brush": "none"
        },
        "layout": {
          "targets": [
            "inline",
            "analysis",
            "report",
            "presentation",
            "paper"
          ],
          "modes": [
            "fixed",
            "responsive"
          ]
        }
      },
      {
        "id": "scatter",
        "name": "Scatter plot",
        "family": "relationship",
        "bindings": [
          {
            "role": "x",
            "required": "always",
            "kind": "position"
          },
          {
            "role": "y",
            "required": "always",
            "kind": "position"
          },
          {
            "role": "series",
            "required": "optional",
            "kind": "series"
          }
        ],
        "options": {
          "xTitle": {
            "maxLength": 120
          },
          "yTitle": {
            "maxLength": 120
          }
        },
        "groupBy": [],
        "colorDomain": "series",
        "interactions": {
          "tooltip": [
            "auto",
            "off"
          ],
          "legend": [
            "static",
            "highlight (needs a series binding)"
          ],
          "zoom": [
            "none"
          ],
          "brush": [
            "none",
            "interval"
          ]
        },
        "interactionDefaults": {
          "tooltip": "auto",
          "legend": "static",
          "zoom": "none",
          "brush": "none"
        },
        "layout": {
          "targets": [
            "inline",
            "analysis",
            "report",
            "presentation",
            "paper"
          ],
          "modes": [
            "fixed",
            "responsive"
          ]
        }
      },
      {
        "id": "bubble",
        "name": "Bubble chart",
        "family": "relationship",
        "bindings": [
          {
            "role": "x",
            "required": "always",
            "kind": "position"
          },
          {
            "role": "y",
            "required": "always",
            "kind": "position"
          },
          {
            "role": "size",
            "required": "always",
            "kind": "size"
          },
          {
            "role": "series",
            "required": "optional",
            "kind": "series"
          }
        ],
        "options": {
          "xTitle": {
            "maxLength": 120
          },
          "yTitle": {
            "maxLength": 120
          }
        },
        "groupBy": [],
        "colorDomain": "series",
        "interactions": {
          "tooltip": [
            "auto",
            "off"
          ],
          "legend": [
            "static",
            "highlight (needs a series binding)"
          ],
          "zoom": [
            "none"
          ],
          "brush": [
            "none",
            "interval"
          ]
        },
        "interactionDefaults": {
          "tooltip": "auto",
          "legend": "static",
          "zoom": "none",
          "brush": "none"
        },
        "layout": {
          "targets": [
            "inline",
            "analysis",
            "report",
            "presentation",
            "paper"
          ],
          "modes": [
            "fixed",
            "responsive"
          ]
        }
      },
      {
        "id": "pie",
        "name": "Pie chart",
        "family": "part-to-whole",
        "bindings": [
          {
            "role": "category",
            "required": "always",
            "kind": "category"
          },
          {
            "role": "value",
            "required": "unless-count",
            "kind": "measure"
          }
        ],
        "options": {
          "aggregate": {
            "values": [
              "none",
              "sum",
              "count"
            ],
            "default": "none"
          },
          "sort": {
            "values": [
              "input",
              "category-ascending",
              "category-descending",
              "value-ascending",
              "value-descending"
            ],
            "default": "input"
          }
        },
        "groupBy": [
          "category"
        ],
        "colorDomain": "category",
        "interactions": {
          "tooltip": [
            "auto",
            "off"
          ],
          "legend": [
            "static"
          ],
          "zoom": [
            "none"
          ],
          "brush": [
            "none"
          ]
        },
        "interactionDefaults": {
          "tooltip": "auto",
          "legend": "static",
          "zoom": "none",
          "brush": "none"
        },
        "layout": {
          "targets": [
            "inline",
            "analysis",
            "report",
            "presentation",
            "paper"
          ],
          "modes": [
            "fixed",
            "responsive"
          ]
        }
      },
      {
        "id": "donut",
        "name": "Donut chart",
        "family": "part-to-whole",
        "bindings": [
          {
            "role": "category",
            "required": "always",
            "kind": "category"
          },
          {
            "role": "value",
            "required": "unless-count",
            "kind": "measure"
          }
        ],
        "options": {
          "aggregate": {
            "values": [
              "none",
              "sum",
              "count"
            ],
            "default": "none"
          },
          "sort": {
            "values": [
              "input",
              "category-ascending",
              "category-descending",
              "value-ascending",
              "value-descending"
            ],
            "default": "input"
          }
        },
        "groupBy": [
          "category"
        ],
        "colorDomain": "category",
        "interactions": {
          "tooltip": [
            "auto",
            "off"
          ],
          "legend": [
            "static"
          ],
          "zoom": [
            "none"
          ],
          "brush": [
            "none"
          ]
        },
        "interactionDefaults": {
          "tooltip": "auto",
          "legend": "static",
          "zoom": "none",
          "brush": "none"
        },
        "layout": {
          "targets": [
            "inline",
            "analysis",
            "report",
            "presentation",
            "paper"
          ],
          "modes": [
            "fixed",
            "responsive"
          ]
        }
      },
      {
        "id": "histogram",
        "name": "Histogram",
        "family": "distribution",
        "bindings": [
          {
            "role": "value",
            "required": "always",
            "kind": "measure"
          }
        ],
        "options": {
          "bins": {
            "min": 2,
            "max": 200,
            "default": 24
          },
          "xTitle": {
            "maxLength": 120
          },
          "yTitle": {
            "maxLength": 120
          }
        },
        "groupBy": [],
        "colorDomain": null,
        "interactions": {
          "tooltip": [
            "auto",
            "off"
          ],
          "legend": [
            "static"
          ],
          "zoom": [
            "none"
          ],
          "brush": [
            "none"
          ]
        },
        "interactionDefaults": {
          "tooltip": "auto",
          "legend": "static",
          "zoom": "none",
          "brush": "none"
        },
        "layout": {
          "targets": [
            "inline",
            "analysis",
            "report",
            "presentation",
            "paper"
          ],
          "modes": [
            "fixed",
            "responsive"
          ]
        }
      },
      {
        "id": "box_plot",
        "name": "Box plot",
        "family": "distribution",
        "bindings": [
          {
            "role": "category",
            "required": "always",
            "kind": "category"
          },
          {
            "role": "value",
            "required": "always",
            "kind": "measure"
          }
        ],
        "options": {
          "sort": {
            "values": [
              "input",
              "category-ascending",
              "category-descending"
            ],
            "default": "input"
          },
          "xTitle": {
            "maxLength": 120
          },
          "yTitle": {
            "maxLength": 120
          }
        },
        "groupBy": [],
        "colorDomain": null,
        "interactions": {
          "tooltip": [
            "auto",
            "off"
          ],
          "legend": [
            "static"
          ],
          "zoom": [
            "none"
          ],
          "brush": [
            "none"
          ]
        },
        "interactionDefaults": {
          "tooltip": "auto",
          "legend": "static",
          "zoom": "none",
          "brush": "none"
        },
        "layout": {
          "targets": [
            "inline",
            "analysis",
            "report",
            "presentation",
            "paper"
          ],
          "modes": [
            "fixed",
            "responsive"
          ]
        }
      },
      {
        "id": "heatmap",
        "name": "Heatmap",
        "family": "distribution",
        "bindings": [
          {
            "role": "column",
            "required": "always",
            "kind": "category"
          },
          {
            "role": "row",
            "required": "always",
            "kind": "category"
          },
          {
            "role": "value",
            "required": "unless-count",
            "kind": "measure"
          }
        ],
        "options": {
          "aggregate": {
            "values": [
              "none",
              "sum",
              "mean",
              "median",
              "min",
              "max",
              "count"
            ],
            "default": "none"
          },
          "rowSort": {
            "values": [
              "input",
              "ascending",
              "descending"
            ],
            "default": "input"
          },
          "columnSort": {
            "values": [
              "input",
              "ascending",
              "descending"
            ],
            "default": "input"
          },
          "xTitle": {
            "maxLength": 120
          },
          "yTitle": {
            "maxLength": 120
          }
        },
        "groupBy": [
          "column",
          "row"
        ],
        "colorDomain": null,
        "interactions": {
          "tooltip": [
            "auto",
            "off"
          ],
          "legend": [
            "static"
          ],
          "zoom": [
            "none"
          ],
          "brush": [
            "none"
          ]
        },
        "interactionDefaults": {
          "tooltip": "auto",
          "legend": "static",
          "zoom": "none",
          "brush": "none"
        },
        "layout": {
          "targets": [
            "inline",
            "analysis",
            "report",
            "presentation",
            "paper"
          ],
          "modes": [
            "fixed",
            "responsive"
          ]
        }
      }
    ],
    "layouts": {
      "version": 1,
      "defaultTarget": "inline",
      "profiles": [
        {
          "target": "inline",
          "mode": "responsive",
          "width": 720,
          "height": 420,
          "minLabelSize": 11
        },
        {
          "target": "analysis",
          "mode": "fixed",
          "width": 900,
          "height": 540,
          "minLabelSize": 11
        },
        {
          "target": "report",
          "mode": "fixed",
          "width": 900,
          "height": 540,
          "minLabelSize": 11
        },
        {
          "target": "presentation",
          "mode": "fixed",
          "width": 1280,
          "height": 720,
          "minLabelSize": 18
        },
        {
          "target": "paper",
          "mode": "fixed",
          "width": 1000,
          "height": 650,
          "minLabelSize": 11
        }
      ],
      "engineDocuments": [
        "native"
      ]
    },
    "scriptable": true,
    "savedThemes": [],
    "locales": 59,
    "atlases": [
      {
        "name": "world-110m",
        "about": "World countries, 1:110m (Natural Earth via world-atlas)."
      },
      {
        "name": "world-land-110m",
        "about": "World land outline, 1:110m."
      },
      {
        "name": "us-states-10m",
        "about": "US states, 1:10m (Census via us-atlas); project with albersUsa."
      }
    ],
    "trust": "untrusted"
  },
  "capabilities_snapshot": {
    "data": {
      "title": "Charts capabilities",
      "fields": [
        {
          "label": "Version",
          "value": "0.0.15"
        },
        {
          "label": "Contract",
          "value": "1.0.0"
        },
        {
          "label": "Chart types",
          "value": "79"
        },
        {
          "label": "Engines",
          "value": "vega-lite (40), vega (5), echarts (12), plot (13), table (2), diagram (7)"
        },
        {
          "label": "Output formats",
          "value": "svg, png, gif, html, spec, document"
        },
        {
          "label": "Themes",
          "value": "light/light, dark/dark, high-contrast/light, print/light, presentation/light, geist/light, geist-dark/dark, editorial-ft/light, editorial-economist/light"
        },
        {
          "label": "Fonts",
          "value": "Inter 400/600; JetBrains Mono 400; Geist 400/600; Geist Mono 400"
        },
        {
          "label": "Scripts",
          "value": "Latin, Greek, Cyrillic"
        },
        {
          "label": "Data formats",
          "value": "csv, tsv, json, jsonl, parquet"
        },
        {
          "label": "Limits",
          "value": "rows 100000; data 33554432 bytes; spec 524288 bytes; dimension 4000px; png 40000000px"
        },
        {
          "label": "Locales",
          "value": "59"
        },
        {
          "label": "Atlases",
          "value": "world-110m, world-land-110m, us-states-10m"
        },
        {
          "label": "Tools",
          "value": "21"
        },
        {
          "label": "Documents",
          "value": "versions 1; artifact <name>.chart.json (charts-artifact v1); update update"
        },
        {
          "label": "Recipes",
          "value": "14 typed recipes"
        },
        {
          "label": "Layouts",
          "value": "inline, analysis, report, presentation, paper; default inline"
        },
        {
          "label": "Interactive HTML",
          "value": "vega-lite-tooltip, vega-lite-interval-selection, vega-signals, echarts-tooltip, echarts-legend-toggle"
        },
        {
          "label": "Determinism",
          "value": "svg and png"
        },
        {
          "label": "Known limits",
          "value": "Text beyond Latin, Greek and Cyrillic has no bundled glyphs (CJK, Hangul, Arabic, Hebrew, Devanagari): a theme can add a .ttf or .otf with font.files, and a label using an uncovered code point gets a FONT_GLYPH_MISSING warning. Interactive HTML lays text out with the browser's metrics, so it can differ from the SVG by a pixel or two. The word cloud places horizontal and vertical words only. In int"
        },
        {
          "label": "Scriptable",
          "value": "yes"
        }
      ]
    },
    "asOf": "<asOf>",
    "trust": "untrusted"
  },
  "catalogue": {
    "id": "bar",
    "name": "Bar chart",
    "engine": "vega-lite",
    "family": "comparison",
    "when": "Compare a value across a few categories.",
    "avoid": "Over ~15 categories: use horizontal_bar.",
    "example": {
      "spec": {
        "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
        "mark": "bar",
        "encoding": {
          "x": {
            "field": "product",
            "type": "nominal",
            "sort": "-y"
          },
          "y": {
            "field": "revenue_eur",
            "type": "quantitative"
          }
        }
      },
      "data": {
        "rows": [
          {
            "product": "Lattes",
            "revenue_eur": 182400
          },
          {
            "product": "Pastries",
            "revenue_eur": 96300
          },
          {
            "product": "Beans",
            "revenue_eur": 141900
          },
          {
            "product": "Tea",
            "revenue_eur": 54200
          },
          {
            "product": "Merch",
            "revenue_eur": 23800
          }
        ]
      },
      "title": "Revenue by product, 2024",
      "currency": "EUR"
    },
    "recipe": {
      "id": "bar",
      "name": "Bar chart",
      "family": "comparison",
      "summary": "Compare one value across categories.",
      "bindings": [
        {
          "role": "category",
          "required": "always",
          "kind": "category",
          "description": "Category field, one bar each."
        },
        {
          "role": "value",
          "required": "unless-count",
          "kind": "measure",
          "description": "Numeric value field."
        }
      ],
      "options": {
        "aggregate": {
          "values": [
            "none",
            "sum",
            "mean",
            "median",
            "min",
            "max",
            "count"
          ],
          "default": "none"
        },
        "sort": {
          "values": [
            "input",
            "category-ascending",
            "category-descending",
            "value-ascending",
            "value-descending"
          ],
          "default": "input"
        },
        "xTitle": {
          "maxLength": 120
        },
        "yTitle": {
          "maxLength": 120
        }
      },
      "groupBy": [
        "category"
      ],
      "colorDomain": null,
      "dataRequirements": "One row per category, or set options.aggregate to combine repeated categories. The value is a number.",
      "interactions": {
        "tooltip": [
          "auto",
          "off"
        ],
        "legend": [
          "static"
        ],
        "zoom": [
          "none"
        ],
        "brush": [
          "none"
        ]
      },
      "layout": {
        "targets": [
          "inline",
          "analysis",
          "report",
          "presentation",
          "paper"
        ],
        "modes": [
          "fixed",
          "responsive"
        ]
      },
      "examples": [
        {
          "name": "bar",
          "description": "Revenue per product, largest first.",
          "call": {
            "tool": "quick",
            "input": {
              "document": {
                "version": 1,
                "chart": {
                  "kind": "recipe",
                  "recipe": "bar",
                  "data": {
                    "rows": [
                      {
                        "product": "Lattes",
                        "revenue_eur": 182400
                      },
                      {
                        "product": "Pastries",
                        "revenue_eur": 96300
                      },
                      {
                        "product": "Beans",
                        "revenue_eur": 141900
                      },
                      {
                        "product": "Tea",
                        "revenue_eur": 54200
                      },
                      {
                        "product": "Merch",
                        "revenue_eur": 23800
                      }
                    ]
                  },
                  "bindings": {
                    "category": "product",
                    "value": "revenue_eur"
                  },
                  "options": {
                    "sort": "value-descending",
                    "yTitle": "Revenue (\u20ac)"
                  }
                },
                "title": "Revenue by product, 2024",
                "currency": "EUR"
              },
              "name": "bar"
            }
          }
        },
        {
          "name": "bar-count",
          "description": "Rows counted per channel: count needs no value binding.",
          "call": {
            "tool": "quick",
            "input": {
              "document": {
                "version": 1,
                "chart": {
                  "kind": "recipe",
                  "recipe": "bar",
                  "data": {
                    "rows": [
                      {
                        "spend_k": 5,
                        "conversions": 0,
                        "channel": "Search",
                        "customers": 50
                      },
                      {
                        "spend_k": 42,
                        "conversions": 91,
                        "channel": "Social",
                        "customers": 79
                      },
                      {
                        "spend_k": 79,
                        "conversions": 181,
                        "channel": "Email",
                        "customers": 108
                      },
                      {
                        "spend_k": 21,
                        "conversions": 73,
                        "channel": "Search",
                        "customers": 137
                      },
                      {
                        "spend_k": 58,
                        "conversions": 123,
                        "channel": "Social",
                        "customers": 166
                      },
                      {
                        "spend_k": 95,
                        "conversions": 214,
                        "channel": "Email",
                        "customers": 195
                      },
                      {
                        "spend_k": 37,
                        "conversions": 105,
                        "channel": "Search",
                        "customers": 224
                      },
                      {
                        "spend_k": 74,
                        "conversions": 156,
                        "channel": "Social",
                        "customers": 253
                      },
                      {
                        "spend_k": 16,
                        "conversions": 47,
                        "channel": "Email",
                        "customers": 282
                      },
                      {
                        "spend_k": 53,
                        "conversions": 138,
                        "channel": "Search",
                        "customers": 311
                      },
                      {
                        "spend_k": 90,
                        "conversions": 189,
                        "channel": "Social",
                        "customers": 340
                      },
                      {
                        "spend_k": 32,
                        "conversions": 80,
                        "channel": "Email",
                        "customers": 369
                      },
                      {
                        "spend_k": 69,
                        "conversions": 170,
                        "channel": "Search",
                        "customers": 398
                      },
                      {
                        "spend_k": 11,
                        "conversions": 22,
                        "channel": "Social",
                        "customers": 427
                      },
                      {
                        "spend_k": 48,
                        "conversions": 112,
                        "channel": "Email",
                        "customers": 56
                      },
                      {
                        "spend_k": 85,
                        "conversions": 203,
                        "channel": "Search",
                        "customers": 85
                      },
                      {
                        "spend_k": 27,
                        "conversions": 54,
                        "channel": "Social",
                        "customers": 114
                      },
                      {
                        "spend_k": 64,
                        "conversions": 145,
                        "channel": "Email",
                        "customers": 143
                      },
                      {
                        "spend_k": 6,
                        "conversions": 36,
                        "channel": "Search",
                        "customers": 172
                      },
                      {
                        "spend_k": 43,
                        "conversions": 87,
                        "channel": "Social",
                        "customers": 201
                      },
                      {
                        "spend_k": 80,
                        "conversions": 178,
                        "channel": "Email",
                        "customers": 230
                      },
                      {
                        "spend_k": 22,
                        "conversions": 69,
                        "channel": "Search",
                        "customers": 259
                      },
                      {
                        "spend_k": 59,
                        "conversions": 119,
                        "channel": "Social",
                        "customers": 288
                      },
                      {
                        "spend_k": 96,
                        "conversions": 210,
                        "channel": "Email",
                        "customers": 317
                      },
                      {
                        "spend_k": 38,
                        "conversions": 101,
                        "channel": "Search",
                        "customers": 346
                      },
                      {
                        "spend_k": 75,
                        "conversions": 152,
                        "channel": "Social",
                        "customers": 375
                      },
                      {
                        "spend_k": 17,
                        "conversions": 43,
                        "channel": "Email",
                        "customers": 404
                      },
                      {
                        "spend_k": 54,
                        "conversions": 134,
                        "channel": "Search",
                        "customers": 433
                      },
                      {
                        "spend_k": 91,
                        "conversions": 185,
                        "channel": "Social",
                        "customers": 62
                      },
                      {
                        "spend_k": 33,
                        "conversions": 76,
                        "channel": "Email",
                        "customers": 91
                      },
                      {
                        "spend_k": 70,
                        "conversions": 167,
                        "channel": "Search",
                        "customers": 120
                      },
                      {
                        "spend_k": 12,
                        "conversions": 18,
                        "channel": "Social",
                        "customers": 149
                      },
                      {
                        "spend_k": 49,
                        "conversions": 108,
                        "channel": "Email",
                        "customers": 178
                      },
                      {
                        "spend_k": 86,
                        "conversions": 199,
                        "channel": "Search",
                        "customers": 207
                      },
                      {
                        "spend_k": 28,
                        "conversions": 50,
                        "channel": "Social",
                        "customers": 236
                      },
                      {
                        "spend_k": 65,
                        "conversions": 141,
                        "channel": "Email",
                        "customers": 265
                      },
                      {
                        "spend_k": 7,
                        "conversions": 32,
                        "channel": "Search",
                        "customers": 294
                      },
                      {
                        "spend_k": 44,
                        "conversions": 83,
                        "channel": "Social",
                        "customers": 323
                      },
                      {
                        "spend_k": 81,
                        "conversions": 174,
                        "channel": "Email",
                        "customers": 352
                      },
                      {
                        "spend_k": 23,
                        "conversions": 65,
                        "channel": "Search",
                        "customers": 381
                      },
                      {
                        "spend_k": 60,
                        "conversions": 116,
                        "channel": "Social",
                        "customers": 410
                      },
                      {
                        "spend_k": 97,
                        "conversions": 206,
                        "channel": "Email",
                        "customers": 439
                      },
                      {
                        "spend_k": 39,
                        "conversions": 97,
                        "channel": "Search",
                        "customers": 68
                      },
                      {
                        "spend_k": 76,
                        "conversions": 188,
                        "channel": "Social",
                        "customers": 97
                      },
                      {
                        "spend_k": 18,
                        "conversions": 39,
                        "channel": "Email",
                        "customers": 126
                      },
                      {
                        "spend_k": 55,
                        "conversions": 130,
                        "channel": "Search",
                        "customers": 155
                      },
                      {
                        "spend_k": 92,
                        "conversions": 221,
                        "channel": "Social",
                        "customers": 184
                      },
                      {
                        "spend_k": 34,
                        "conversions": 72,
                        "channel": "Email",
                        "customers": 213
                      },
                      {
                        "spend_k": 71,
                        "conversions": 163,
                        "channel": "Search",
                        "customers": 242
                      },
                      {
                        "spend_k": 13,
                        "conversions": 54,
                        "channel": "Social",
                        "customers": 271
                      },
                      {
                        "spend_k": 50,
                        "conversions": 105,
                        "channel": "Email",
                        "customers": 300
                      },
                      {
                        "spend_k": 87,
                        "conversions": 195,
                        "channel": "Search",
                        "customers": 329
                      },
                      {
                        "spend_k": 29,
                        "conversions": 86,
                        "channel": "Social",
                        "customers": 358
                      },
                      {
                        "spend_k": 66,
                        "conversions": 137,
                        "channel": "Email",
                        "customers": 387
                      },
                      {
                        "spend_k": 8,
                        "conversions": 28,
                        "channel": "Search",
                        "customers": 416
                      },
                      {
                        "spend_k": 45,
                        "conversions": 119,
                        "channel": "Social",
                        "customers": 445
                      },
                      {
                        "spend_k": 82,
                        "conversions": 170,
                        "channel": "Email",
                        "customers": 74
                      },
                      {
                        "spend_k": 24,
                        "conversions": 61,
                        "channel": "Search",
                        "customers": 103
                      },
                      {
                        "spend_k": 61,
                        "conversions": 152,
                        "channel": "Social",
                        "customers": 132
                      },
                      {
                        "spend_k": 98,
                        "conversions": 202,
                        "channel": "Email",
                        "customers": 161
                      }
                    ]
                  },
                  "bindings": {
                    "category": "channel"
                  },
                  "options": {
                    "aggregate": "count",
                    "yTitle": "Campaigns"
                  }
                },
                "title": "Campaigns per channel"
              },
              "name": "bar-count"
            }
          }
        }
      ]
    },
    "trust": "untrusted"
  },
  "catalogue_snapshot": {
    "data": {
      "columns": [
        {
          "key": "id",
          "label": "Id"
        },
        {
          "key": "title",
          "label": "Name"
        },
        {
          "key": "family",
          "label": "Family"
        },
        {
          "key": "engine",
          "label": "Engine"
        },
        {
          "key": "recipe",
          "label": "Recipe"
        },
        {
          "key": "when",
          "label": "When to use"
        },
        {
          "key": "avoid",
          "label": "Avoid"
        }
      ],
      "rows": [
        {
          "id": "bar",
          "title": "Bar chart",
          "family": "comparison",
          "engine": "vega-lite",
          "recipe": true,
          "when": "Compare a value across a few categories.",
          "avoid": "Over ~15 categories: use horizontal_bar."
        },
        {
          "id": "horizontal_bar",
          "title": "Horizontal bar (ranked)",
          "family": "comparison",
          "engine": "vega-lite",
          "recipe": true,
          "when": "Rank many categories, or long category names.",
          "avoid": null
        },
        {
          "id": "grouped_bar",
          "title": "Grouped bar",
          "family": "comparison",
          "engine": "vega-lite",
          "recipe": true,
          "when": "Compare sub-groups side by side within each category (xOffset).",
          "avoid": "More than ~4 sub-groups: use small multiples."
        },
        {
          "id": "stacked_bar",
          "title": "Stacked bar",
          "family": "comparison",
          "engine": "vega-lite",
          "recipe": true,
          "when": "Show totals and their make-up across categories or time.",
          "avoid": null
        },
        {
          "id": "normalized_bar",
          "title": "100% stacked bar",
          "family": "part-to-whole",
          "engine": "vega-lite",
          "recipe": false,
          "when": "Compare shares (not totals) across categories.",
          "avoid": null
        },
        {
          "id": "diverging_bar",
          "title": "Diverging bar",
          "family": "comparison",
          "engine": "vega-lite",
          "recipe": false,
          "when": "Gains and losses around zero.",
          "avoid": null
        },
        {
          "id": "lollipop",
          "title": "Lollipop",
          "family": "comparison",
          "engine": "vega-lite",
          "recipe": false,
          "when": "A lighter bar chart for many categories.",
          "avoid": null
        },
        {
          "id": "dumbbell",
          "title": "Dumbbell",
          "family": "comparison",
          "engine": "vega-lite",
          "recipe": false,
          "when": "Before/after or two values per category.",
          "avoid": null
        },
        {
          "id": "dot_plot",
          "title": "Dot plot (Cleveland)",
          "family": "comparison",
          "engine": "vega-lite",
          "recipe": false,
          "when": "Precise comparison when bars would be heavy; non-zero baselines are fine.",
          "avoid": null
        },
        {
          "id": "bullet",
          "title": "Bullet chart",
          "family": "comparison",
          "engine": "vega-lite",
          "recipe": false,
          "when": "Actual against target with qualitative bands (KPIs).",
          "avoid": null
        },
        {
          "id": "waterfall",
          "title": "Waterfall",
          "family": "comparison",
          "engine": "vega-lite",
          "recipe": false,
          "when": "How increases and decreases build from a start to an end total.",
          "avoid": null
        },
        {
          "id": "line",
          "title": "Line chart",
          "family": "trend",
          "engine": "vega-lite",
          "recipe": true,
          "when": "A value over time.",
          "avoid": null
        },
        {
          "id": "multi_line",
          "title": "Multi-series line",
          "family": "trend",
          "engine": "vega-lite",
          "recipe": false,
          "when": "Compare a few series over time (\u2264 7).",
          "avoid": "More than ~7 series: highlight one or use small multiples."
        },
        {
          "id": "area",
          "title": "Area chart",
          "family": "trend",
          "engine": "vega-lite",
          "recipe": true,
          "when": "A single volume over time.",
          "avoid": null
        },
        {
          "id": "stacked_area",
          "title": "Stacked area",
          "family": "trend",
          "engine": "vega-lite",
          "recipe": true,
          "when": "Totals over time and how parts contribute.",
          "avoid": null
        },
        {
          "id": "streamgraph",
          "title": "Streamgraph",
          "family": "trend",
          "engine": "vega-lite",
          "recipe": false,
          "when": "Changing composition where the overall shape matters more than exact values.",
          "avoid": null
        },
        {
          "id": "step_line",
          "title": "Step line",
          "family": "trend",
          "engine": "vega-lite",
          "recipe": false,
          "when": "Values that change at discrete moments (prices, rates, plans).",
          "avoid": null
        },
        {
          "id": "line_band",
          "title": "Line with confidence band",
          "family": "trend",
          "engine": "vega-lite",
          "recipe": false,
          "when": "An estimate with its uncertainty.",
          "avoid": null
        },
        {
          "id": "slope",
          "title": "Slope chart",
          "family": "trend",
          "engine": "vega-lite",
          "recipe": false,
          "when": "Change between two moments for several items.",
          "avoid": null
        },
        {
          "id": "bump",
          "title": "Bump chart",
          "family": "trend",
          "engine": "vega-lite",
          "recipe": false,
          "when": "Rank changes over time.",
          "avoid": null
        },
        {
          "id": "dual_axis",
          "title": "Dual axis (bar + line)",
          "family": "trend",
          "engine": "vega-lite",
          "recipe": false,
          "when": "Two measures with different units that share time; label both axes.",
          "avoid": "Readers compare heights across axes; prefer two aligned charts."
        },
        {
          "id": "small_multiples",
          "title": "Small multiples (facet)",
          "family": "trend",
          "engine": "vega-lite",
          "recipe": false,
          "when": "Many series: one small chart each, same scales.",
          "avoid": null
        },
        {
          "id": "histogram",
          "title": "Histogram",
          "family": "distribution",
          "engine": "vega-lite",
          "recipe": true,
          "when": "The shape of one numeric variable.",
          "avoid": null
        },
        {
          "id": "density",
          "title": "Density plot",
          "family": "distribution",
          "engine": "vega-lite",
          "recipe": false,
          "when": "Compare smooth distributions of a few groups.",
          "avoid": null
        },
        {
          "id": "box_plot",
          "title": "Box plot",
          "family": "distribution",
          "engine": "vega-lite",
          "recipe": true,
          "when": "Medians, spread and outliers across groups.",
          "avoid": null
        },
        {
          "id": "strip",
          "title": "Strip plot",
          "family": "distribution",
          "engine": "vega-lite",
          "recipe": false,
          "when": "Every observation, for small samples.",
          "avoid": null
        },
        {
          "id": "heatmap",
          "title": "Heatmap",
          "family": "distribution",
          "engine": "vega-lite",
          "recipe": true,
          "when": "A value across two categorical dimensions (day \u00d7 hour).",
          "avoid": null
        },
        {
          "id": "binned_heatmap",
          "title": "2-D histogram",
          "family": "distribution",
          "engine": "vega-lite",
          "recipe": false,
          "when": "Where many points concentrate (instead of an overplotted scatter).",
          "avoid": null
        },
        {
          "id": "pie",
          "title": "Pie chart",
          "family": "part-to-whole",
          "engine": "vega-lite",
          "recipe": true,
          "when": "Parts of one whole, 2 to 5 slices.",
          "avoid": "More than 5 to 7 slices, or comparing pies: use bars."
        },
        {
          "id": "donut",
          "title": "Donut chart",
          "family": "part-to-whole",
          "engine": "vega-lite",
          "recipe": true,
          "when": "A pie with room for a total in the middle.",
          "avoid": null
        },
        {
          "id": "radial",
          "title": "Radial (rose) chart",
          "family": "part-to-whole",
          "engine": "vega-lite",
          "recipe": false,
          "when": "Cyclical categories such as months or directions.",
          "avoid": null
        },
        {
          "id": "treemap",
          "title": "Treemap",
          "family": "hierarchy",
          "engine": "vega",
          "recipe": false,
          "when": "Sizes within a hierarchy (budget, disk use).",
          "avoid": null
        },
        {
          "id": "sunburst",
          "title": "Sunburst",
          "family": "hierarchy",
          "engine": "vega",
          "recipe": false,
          "when": "A hierarchy as nested rings.",
          "avoid": null
        },
        {
          "id": "funnel",
          "title": "Funnel",
          "family": "part-to-whole",
          "engine": "echarts",
          "recipe": false,
          "when": "Drop-off through ordered stages.",
          "avoid": null
        },
        {
          "id": "gauge",
          "title": "Gauge",
          "family": "part-to-whole",
          "engine": "echarts",
          "recipe": false,
          "when": "One KPI against its range, for dashboards.",
          "avoid": "Several KPIs: use bullet charts."
        },
        {
          "id": "scatter",
          "title": "Scatter plot",
          "family": "relationship",
          "engine": "vega-lite",
          "recipe": true,
          "when": "Relationship between two numbers.",
          "avoid": null
        },
        {
          "id": "bubble",
          "title": "Bubble chart",
          "family": "relationship",
          "engine": "vega-lite",
          "recipe": true,
          "when": "A scatter with a third measure as area.",
          "avoid": null
        },
        {
          "id": "regression",
          "title": "Scatter with trend line",
          "family": "relationship",
          "engine": "vega-lite",
          "recipe": false,
          "when": "Show the overall trend through points.",
          "avoid": null
        },
        {
          "id": "correlation_matrix",
          "title": "Correlation matrix",
          "family": "relationship",
          "engine": "vega-lite",
          "recipe": false,
          "when": "Pairwise correlations between several measures.",
          "avoid": null
        },
        {
          "id": "connected_scatter",
          "title": "Connected scatter",
          "family": "relationship",
          "engine": "vega-lite",
          "recipe": false,
          "when": "How two measures moved together over time.",
          "avoid": null
        },
        {
          "id": "parallel",
          "title": "Parallel coordinates",
          "family": "relationship",
          "engine": "echarts",
          "recipe": false,
          "when": "Many measures per item; spot clusters and trade-offs.",
          "avoid": null
        },
        {
          "id": "radar",
          "title": "Radar chart",
          "family": "relationship",
          "engine": "echarts",
          "recipe": false,
          "when": "A profile across 4 to 8 comparable scores, for 1 to 3 items.",
          "avoid": "Precise comparison: use grouped bars."
        },
        {
          "id": "sankey",
          "title": "Sankey diagram",
          "family": "flow",
          "engine": "echarts",
          "recipe": false,
          "when": "Volumes flowing between stages or categories.",
          "avoid": "Cycles: a Sankey flows one way."
        },
        {
          "id": "chord",
          "title": "Chord diagram",
          "family": "flow",
          "engine": "echarts",
          "recipe": false,
          "when": "Two-way flows between a few groups.",
          "avoid": null
        },
        {
          "id": "network",
          "title": "Force-directed network",
          "family": "flow",
          "engine": "vega",
          "recipe": false,
          "when": "Who is connected to whom.",
          "avoid": null
        },
        {
          "id": "tree",
          "title": "Tree (dendrogram)",
          "family": "hierarchy",
          "engine": "vega",
          "recipe": false,
          "when": "Structure of a hierarchy (org chart, taxonomy).",
          "avoid": null
        },
        {
          "id": "calendar_heatmap",
          "title": "Calendar heatmap",
          "family": "trend",
          "engine": "echarts",
          "recipe": false,
          "when": "Daily values over a year, where weekday patterns matter.",
          "avoid": null
        },
        {
          "id": "candlestick",
          "title": "Candlestick",
          "family": "trend",
          "engine": "echarts",
          "recipe": false,
          "when": "Open, high, low and close per period.",
          "avoid": null
        },
        {
          "id": "choropleth_world",
          "title": "World choropleth",
          "family": "map",
          "engine": "vega-lite",
          "recipe": false,
          "when": "A rate by country. Join on iso_a3, iso_a2 or name from the bundled world-110m atlas.",
          "avoid": "Totals (bigger countries dominate): map rates, or use a bubble map."
        },
        {
          "id": "choropleth_us",
          "title": "US states choropleth",
          "family": "map",
          "engine": "vega-lite",
          "recipe": false,
          "when": "A rate by US state (join on postal, name or FIPS id).",
          "avoid": null
        },
        {
          "id": "point_map",
          "title": "Point / bubble map",
          "family": "map",
          "engine": "vega-lite",
          "recipe": false,
          "when": "Values at places (cities, stores) on a world base map.",
          "avoid": null
        },
        {
          "id": "word_cloud",
          "title": "Word cloud",
          "family": "text",
          "engine": "vega",
          "recipe": false,
          "when": "A light overview of frequent terms; never for precise comparison.",
          "avoid": null
        },
        {
          "id": "interactive_brush",
          "title": "Brushable scatter",
          "family": "relationship",
          "engine": "vega-lite",
          "recipe": false,
          "when": "Interactive HTML: drag to highlight a region.",
          "avoid": null
        },
        {
          "id": "hexbin",
          "title": "Hexbin scatter",
          "family": "relationship",
          "engine": "plot",
          "recipe": false,
          "when": "Two numbers with hundreds of rows: bin them into hexagons and shade each by how many rows land in it.",
          "avoid": "Fewer than ~200 rows, or an exact value: a scatter plot keeps every point."
        },
        {
          "id": "contour",
          "title": "Density contours",
          "family": "distribution",
          "engine": "plot",
          "recipe": false,
          "when": "Where two measures pile up, as filled contour bands rather than individual points.",
          "avoid": "Few rows, where every value matters: use scatter."
        },
        {
          "id": "beeswarm",
          "title": "Beeswarm",
          "family": "distribution",
          "engine": "plot",
          "recipe": false,
          "when": "Every observation as one dot, dodged sideways where values collide, so a small sample reads exactly.",
          "avoid": "Thousands of rows, where the swarm becomes a block: use a box plot."
        },
        {
          "id": "bollinger",
          "title": "Bollinger band",
          "family": "trend",
          "engine": "plot",
          "recipe": false,
          "when": "A time series with a moving average and a volatility band around it, so a run above or below normal shows.",
          "avoid": "A short series: the band needs a window of points to mean anything."
        },
        {
          "id": "difference_area",
          "title": "Difference area",
          "family": "trend",
          "engine": "plot",
          "recipe": false,
          "when": "Two series shaded by which one is ahead: plan against actual, forecast against outcome.",
          "avoid": "Series that cross many times: the bands become noise; plot both lines."
        },
        {
          "id": "waffle",
          "title": "Waffle",
          "family": "part-to-whole",
          "engine": "plot",
          "recipe": false,
          "when": "A part-to-whole composition as a grid of unit squares: counts readers can point at.",
          "avoid": "More than ~6 parts, or precise comparison: use a bar chart."
        },
        {
          "id": "arrow_change",
          "title": "Arrow change",
          "family": "comparison",
          "engine": "plot",
          "recipe": false,
          "when": "Two measures before and after, one arrow per item: where each moved, and how far.",
          "avoid": "Many items, where the arrows cross: use a slope chart or a dumbbell."
        },
        {
          "id": "voronoi",
          "title": "Voronoi tessellation",
          "family": "relationship",
          "engine": "plot",
          "recipe": false,
          "when": "Split the plane into the region nearest each point, so local density and gaps read at once.",
          "avoid": "Reading exact positions: the cells hide the points' own values."
        },
        {
          "id": "ridgeline",
          "title": "Ridgeline",
          "family": "distribution",
          "engine": "plot",
          "recipe": false,
          "when": "A density curve per group, stacked so several distributions compare by shape.",
          "avoid": "More than ~8 groups: the curves overlap into a texture."
        },
        {
          "id": "horizon",
          "title": "Horizon chart",
          "family": "trend",
          "engine": "plot",
          "recipe": false,
          "when": "A long run folded into colour bands, so a year fits in a short strip.",
          "avoid": "Reading exact values: a folded value is not a height; use a line chart."
        },
        {
          "id": "cartogram_us_hex",
          "title": "US state hex cartogram",
          "family": "map",
          "engine": "plot",
          "recipe": false,
          "when": "Compare a value across US states, where every state deserves the same space whatever its area.",
          "avoid": "Geographic shape or position itself: use the US states choropleth."
        },
        {
          "id": "cartogram_eu_tile",
          "title": "Europe tile cartogram",
          "family": "map",
          "engine": "plot",
          "recipe": false,
          "when": "Compare a value across European countries as equal tiles: the 27 EU members plus the UK, Switzerland, Norway, Iceland and Ukraine.",
          "avoid": "A world comparison: use the world choropleth."
        },
        {
          "id": "flow_map",
          "title": "Geodesic flow map",
          "family": "map",
          "engine": "plot",
          "recipe": false,
          "when": "Volumes moving between places as great-circle arcs over a world land base.",
          "avoid": "One-way stage volumes with no geography: use a Sankey."
        },
        {
          "id": "violin",
          "title": "Violin plot",
          "family": "distribution",
          "engine": "echarts",
          "recipe": false,
          "when": "Compare the shape of a distribution across a few groups, not just its quartiles.",
          "avoid": "Fewer than ~20 values per group: a box plot or a strip plot is enough."
        },
        {
          "id": "sparkline_matrix",
          "title": "Sparkline matrix",
          "family": "trend",
          "engine": "echarts",
          "recipe": false,
          "when": "A grid of entities against metrics, each row a shape to scan: a KPI wall.",
          "avoid": "Exact comparison across rows: the dots share no common scale."
        },
        {
          "id": "pictorial_bar",
          "title": "Pictorial bar",
          "family": "comparison",
          "engine": "echarts",
          "recipe": false,
          "when": "A ranked comparison where a repeated symbol or a capped bar makes the quantities friendlier.",
          "avoid": "Precision work: a plain bar chart reads more exactly."
        },
        {
          "id": "theme_river",
          "title": "Theme river",
          "family": "trend",
          "engine": "echarts",
          "recipe": false,
          "when": "Changing composition over time as one flowing stream, where the overall shape matters more than exact values.",
          "avoid": "Reading one series exactly: use a multi-series line."
        },
        {
          "id": "data_table",
          "title": "Publication data table",
          "family": "table",
          "engine": "table",
          "recipe": false,
          "when": "A ranked list where the reader needs the number and its shape: inline bars, sparklines and signed deltas beside the values.",
          "avoid": "One measure across many categories: a bar chart compares faster."
        },
        {
          "id": "kpi_table",
          "title": "KPI scorecard table",
          "family": "table",
          "engine": "table",
          "recipe": false,
          "when": "An executive scorecard: actual against target with a bullet bar, a sparkline of the run up to it, and a heatmap of shares.",
          "avoid": "A single KPI: a headline value or a bullet chart is smaller."
        },
        {
          "id": "flowchart",
          "title": "Flowchart",
          "family": "diagram",
          "engine": "diagram",
          "recipe": false,
          "when": "A process with decisions and branches, as boxes and arrows a reader can follow.",
          "avoid": "Volumes moving between stages: use a Sankey, whose widths carry the amounts."
        },
        {
          "id": "sequence_diagram",
          "title": "Sequence diagram",
          "family": "diagram",
          "engine": "diagram",
          "recipe": false,
          "when": "Who calls whom, in what order: a protocol, an API handshake, a checkout.",
          "avoid": "State that does not move forward in time: use a state diagram."
        },
        {
          "id": "state_diagram",
          "title": "State diagram",
          "family": "diagram",
          "engine": "diagram",
          "recipe": false,
          "when": "The states one thing moves through, and the events that move it.",
          "avoid": "Several actors and their messages: use a sequence diagram."
        },
        {
          "id": "er_diagram",
          "title": "Entity-relationship diagram",
          "family": "diagram",
          "engine": "diagram",
          "recipe": false,
          "when": "A schema: entities, their keys and the cardinality between them.",
          "avoid": "Runtime order of calls: use a sequence diagram."
        },
        {
          "id": "mindmap",
          "title": "Mindmap",
          "family": "diagram",
          "engine": "diagram",
          "recipe": false,
          "when": "A central topic and its branches, for scope or a brainstorm, laid out as a tree.",
          "avoid": "Values within a hierarchy: a treemap carries the sizes."
        },
        {
          "id": "org_chart",
          "title": "Org chart",
          "family": "diagram",
          "engine": "diagram",
          "recipe": false,
          "when": "Who reports to whom, with roles under each name.",
          "avoid": "Team sizes: a treemap shows how many people each team has."
        },
        {
          "id": "fishbone",
          "title": "Fishbone (Ishikawa)",
          "family": "diagram",
          "engine": "diagram",
          "recipe": false,
          "when": "Root causes of one effect, grouped by category, for a review or a post-mortem.",
          "avoid": "Causes with volumes or order: use a flowchart."
        }
      ],
      "asOf": "<asOf>",
      "rowCount": 79,
      "truncated": false
    },
    "asOf": "<asOf>",
    "trust": "untrusted"
  },
  "plan_board": {
    "planId": "<planId>",
    "method": "board",
    "output": {
      "engine": "board",
      "theme": "light",
      "title": "Synthetic fixture board",
      "description": "Synthetic fixture board. A dashboard of 1 panels, from 4 rows. 0 KPI cards, 0 filters.",
      "width": 1200,
      "height": 464,
      "files": {
        "svg": ".tmp/charts-fixture/board/charts-fixture-board.svg",
        "png": ".tmp/charts-fixture/board/charts-fixture-board.png",
        "html": ".tmp/charts-fixture/board/charts-fixture-board.board.html",
        "board": ".tmp/charts-fixture/board/charts-fixture-board.board.json"
      },
      "markdown": "![Synthetic fixture board](.tmp/charts-fixture/board/charts-fixture-board.png)",
      "summary": "Synthetic fixture board. A dashboard of 1 panels, from 4 rows. 0 KPI cards, 0 filters.",
      "warnings": [],
      "issues": [],
      "panels": 1,
      "rows": 4,
      "ms": "<ms>",
      "targets": [
        {
          "path": ".tmp/charts-fixture/board/charts-fixture-board.svg",
          "action": "create",
          "bytes": 10022,
          "sha256": "sha256:8adf1d39bd34c2a117179dc0c1baa1c8c957ff70b8c4a5d988978934f0c65700",
          "existing": null
        },
        {
          "path": ".tmp/charts-fixture/board/charts-fixture-board.png",
          "action": "create",
          "bytes": 43951,
          "sha256": "sha256:3cad60e099f4e1b6ec7bfcd0c5ffddc28a4c919b434ee08d7273ed4a38590d80",
          "existing": null
        },
        {
          "path": ".tmp/charts-fixture/board/charts-fixture-board.board.html",
          "action": "create",
          "bytes": 1068914,
          "sha256": "sha256:723f3bfb29bb481cec9522fb866503cbb51e900128053bfd168c2f66b6a0fd06",
          "existing": null
        },
        {
          "path": ".tmp/charts-fixture/board/charts-fixture-board.board.json",
          "action": "create",
          "bytes": 622,
          "sha256": "sha256:6be14cce79edefe17b5873a57081b8bf23f5b5f83873d100a82576b231cfc068",
          "existing": null
        }
      ]
    },
    "changes": [
      "Create .tmp/charts-fixture/board/charts-fixture-board.svg (10022 bytes, sha256:8adf1d39bd34c2a117179dc0c1baa1c8c957ff70b8c4a5d988978934f0c65700)",
      "Create .tmp/charts-fixture/board/charts-fixture-board.png (43951 bytes, sha256:3cad60e099f4e1b6ec7bfcd0c5ffddc28a4c919b434ee08d7273ed4a38590d80)",
      "Create .tmp/charts-fixture/board/charts-fixture-board.board.html (1068914 bytes, sha256:723f3bfb29bb481cec9522fb866503cbb51e900128053bfd168c2f66b6a0fd06)",
      "Create .tmp/charts-fixture/board/charts-fixture-board.board.json (622 bytes, sha256:6be14cce79edefe17b5873a57081b8bf23f5b5f83873d100a82576b231cfc068)"
    ],
    "trust": "untrusted"
  },
  "plan_diagram": {
    "planId": "<planId>",
    "method": "diagram",
    "output": {
      "engine": "diagram",
      "theme": "light",
      "title": "Chart",
      "description": "Chart. A diagram: \u250c\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2510     \u250c\u2500\u2500\u2500\u2500\u2500\u2500\u2510.",
      "width": 250,
      "height": 119,
      "files": {
        "png": [],
        "svg": ".tmp/charts-fixture/diagram/charts-fixture-diagram.svg"
      },
      "markdown": "![Chart](.tmp/charts-fixture/diagram/charts-fixture-diagram.svg)",
      "summary": "Chart. A diagram: \u250c\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2510     \u250c\u2500\u2500\u2500\u2500\u2500\u2500\u2510.",
      "warnings": [],
      "notes": [],
      "layout": {
        "width": 250,
        "height": 119,
        "texts": 2,
        "overlaps": [],
        "clipped": []
      },
      "ms": "<ms>",
      "targets": [
        {
          "path": ".tmp/charts-fixture/diagram/charts-fixture-diagram.svg",
          "action": "create",
          "bytes": 1960,
          "sha256": "sha256:bf04112c561c1cbf422488a82e838f3fe347c7056b2f6926321a3dc1fd240431",
          "existing": null
        }
      ]
    },
    "changes": [
      "Create .tmp/charts-fixture/diagram/charts-fixture-diagram.svg (1960 bytes, sha256:bf04112c561c1cbf422488a82e838f3fe347c7056b2f6926321a3dc1fd240431)"
    ],
    "trust": "untrusted"
  },
  "plan_quick": {
    "planId": "<planId>",
    "method": "quick",
    "output": {
      "engine": "vega-lite",
      "theme": "light",
      "title": "Synthetic fixture quick",
      "description": "Bar chart of Value by Category. Highest: Atlas (42); lowest: Cinder (18).",
      "width": 366,
      "height": 420,
      "files": {
        "png": [],
        "svg": ".tmp/charts-fixture/quick/charts-fixture-quick.svg"
      },
      "markdown": "![Synthetic fixture quick](.tmp/charts-fixture/quick/charts-fixture-quick.svg)",
      "summary": "Bar chart of Value by Category. Highest: Atlas (42); lowest: Cinder (18). Data: 4 inline rows; 4 rows; fields: category (4 categories: Atlas, Borealis, Cinder\u2026); value (number 18\u201342, mean 29.50); note (empty).",
      "warnings": [
        {
          "level": "warning",
          "code": "MISSING_UNITS",
          "message": "The y axis \"value\" has no unit.",
          "path": "/encoding/y",
          "fix": "Set \"title\" with the unit, such as \"Value (\u20ack)\" or \"(%)\"."
        }
      ],
      "notes": [],
      "layout": {
        "width": 366,
        "height": 420,
        "texts": 12,
        "overlaps": [],
        "clipped": []
      },
      "ms": "<ms>",
      "targets": [
        {
          "path": ".tmp/charts-fixture/quick/charts-fixture-quick.svg",
          "action": "create",
          "bytes": 10440,
          "sha256": "sha256:b7f92e03d325ec8bfabce23c6b81a59892dfd2d004906cc197f0c378d885a2e6",
          "existing": null
        }
      ]
    },
    "changes": [
      "Create .tmp/charts-fixture/quick/charts-fixture-quick.svg (10440 bytes, sha256:b7f92e03d325ec8bfabce23c6b81a59892dfd2d004906cc197f0c378d885a2e6)"
    ],
    "trust": "untrusted"
  },
  "plan_render": {
    "planId": "<planId>",
    "method": "render",
    "output": {
      "engine": "vega-lite",
      "theme": "light",
      "title": "Synthetic fixture render",
      "description": "Bar chart of Value by Category. Highest: Atlas (42); lowest: Cinder (18).",
      "width": 366,
      "height": 420,
      "files": {
        "png": [],
        "svg": ".tmp/charts-fixture/render/charts-fixture-render.svg"
      },
      "markdown": "![Synthetic fixture render](.tmp/charts-fixture/render/charts-fixture-render.svg)",
      "summary": "Bar chart of Value by Category. Highest: Atlas (42); lowest: Cinder (18). Data: 4 inline rows; 4 rows; fields: category (4 categories: Atlas, Borealis, Cinder\u2026); value (number 18\u201342, mean 29.50); note (empty).",
      "warnings": [
        {
          "level": "warning",
          "code": "MISSING_UNITS",
          "message": "The y axis \"value\" has no unit.",
          "path": "/encoding/y",
          "fix": "Set \"title\" with the unit, such as \"Value (\u20ack)\" or \"(%)\"."
        }
      ],
      "notes": [],
      "layout": {
        "width": 366,
        "height": 420,
        "texts": 12,
        "overlaps": [],
        "clipped": []
      },
      "ms": "<ms>",
      "targets": [
        {
          "path": ".tmp/charts-fixture/render/charts-fixture-render.svg",
          "action": "create",
          "bytes": 10443,
          "sha256": "sha256:015d0e92573e738b9b78ef3464727ca33042ecc1d9985e303526818139fdefef",
          "existing": null
        }
      ]
    },
    "changes": [
      "Create .tmp/charts-fixture/render/charts-fixture-render.svg (10443 bytes, sha256:015d0e92573e738b9b78ef3464727ca33042ecc1d9985e303526818139fdefef)"
    ],
    "trust": "untrusted"
  },
  "plan_table": {
    "planId": "<planId>",
    "method": "table",
    "output": {
      "engine": "table",
      "theme": "light",
      "title": "Synthetic fixture table",
      "description": "Synthetic fixture table. A table of 4 rows and 2 columns.",
      "width": 203,
      "height": 201,
      "files": {
        "png": [],
        "svg": ".tmp/charts-fixture/table/charts-fixture-table.svg"
      },
      "markdown": "![Synthetic fixture table](.tmp/charts-fixture/table/charts-fixture-table.svg)",
      "summary": "Synthetic fixture table. A table of 4 rows and 2 columns.",
      "warnings": [],
      "notes": [],
      "layout": {
        "width": 203,
        "height": 201,
        "texts": 11,
        "overlaps": [],
        "clipped": []
      },
      "ms": "<ms>",
      "targets": [
        {
          "path": ".tmp/charts-fixture/table/charts-fixture-table.svg",
          "action": "create",
          "bytes": 2197,
          "sha256": "sha256:426f0af719143c21b51c9bf1b268a6a22a23cfa0d85e89fed5b2da2b9e56b4bf",
          "existing": null
        }
      ]
    },
    "changes": [
      "Create .tmp/charts-fixture/table/charts-fixture-table.svg (2197 bytes, sha256:426f0af719143c21b51c9bf1b268a6a22a23cfa0d85e89fed5b2da2b9e56b4bf)"
    ],
    "trust": "untrusted"
  },
  "plan_theme_clear": {
    "planId": "<planId>",
    "method": "theme_clear",
    "output": {
      "cleared": true
    },
    "changes": [
      "Clear this session's synced theme."
    ],
    "trust": "untrusted"
  },
  "plan_theme_save": {
    "planId": "<planId>",
    "method": "theme_save",
    "output": {
      "file": ".charts/themes/charts-fixture-theme.json",
      "theme": {
        "name": "charts-fixture-theme",
        "description": "Calm and quiet on white; Paul Tol's colour-blind-safe palette. The default.",
        "mode": "light",
        "colors": {
          "background": "#FFFFFF",
          "text": "#1F2328",
          "muted": "#59636E",
          "grid": "#E8EAED",
          "axis": "#9AA1A9",
          "categorical": [
            "#4477AA",
            "#EE6677",
            "#228833",
            "#CCBB44",
            "#66CCEE",
            "#AA3377",
            "#BBBBBB"
          ],
          "sequential": [
            "#DDE8F6",
            "#C6DAF0",
            "#AFC8E6",
            "#86ABD7",
            "#5E8DC6",
            "#3D6FAE",
            "#285389",
            "#183A63"
          ],
          "diverging": [
            "#2166AC",
            "#4393C3",
            "#92C5DE",
            "#D1E5F0",
            "#F7F7F7",
            "#FDDBC7",
            "#F4A582",
            "#D6604D",
            "#B2182B"
          ],
          "positive": "#228833",
          "negative": "#CC3344",
          "neutral": "#9AA1A9",
          "highlight": "#EE6677"
        },
        "font": {
          "family": "Inter",
          "mono": "JetBrains Mono",
          "size": 12,
          "titleSize": 16,
          "subtitleSize": 12,
          "labelSize": 11,
          "titleWeight": 600,
          "files": []
        },
        "layout": {
          "width": 560,
          "height": 320,
          "padding": 16,
          "step": 24
        },
        "axis": {
          "grid": true,
          "gridDash": [],
          "domain": true,
          "ticks": false,
          "labelPadding": 6
        },
        "marks": {
          "strokeWidth": 2,
          "pointSize": 48,
          "cornerRadius": 2,
          "opacity": 1
        },
        "legend": {
          "orient": "right"
        }
      },
      "warnings": [],
      "targets": [
        {
          "path": ".charts/themes/charts-fixture-theme.json",
          "action": "create",
          "bytes": 59,
          "sha256": "sha256:3af5bada965740b551fdfc77372e8f96d12c1780f84a0754c3ef8e204e3b8f3f",
          "existing": null
        }
      ]
    },
    "changes": [
      "Create .charts/themes/charts-fixture-theme.json (59 bytes, sha256:3af5bada965740b551fdfc77372e8f96d12c1780f84a0754c3ef8e204e3b8f3f)"
    ],
    "trust": "untrusted"
  },
  "plan_theme_sync": {
    "planId": "<planId>",
    "method": "theme_sync",
    "output": {
      "ok": true,
      "applied": true,
      "revision": "sha256:fe404e18be66093be5fc2feacb6227f93855c35e25caac5a1b0875a95ddacca8",
      "mode": "light",
      "themeName": "light"
    },
    "changes": [
      "Apply the theme \"light\" to this session."
    ],
    "trust": "untrusted"
  },
  "plan_update": {
    "planId": "<planId>",
    "method": "update",
    "output": {
      "engine": "vega-lite",
      "theme": "light",
      "title": "Recorded update source",
      "description": "Bar chart of Revenue by Region. Highest: North (120); lowest: South (80).",
      "width": 720,
      "height": 420,
      "files": {
        "png": [],
        "svg": ".tmp/charts-fixture/update/update-source-ca6cd82ba4cc8fd6/update-source.svg"
      },
      "markdown": "![Recorded update source](.tmp/charts-fixture/update/update-source-ca6cd82ba4cc8fd6/update-source.svg)",
      "summary": "Bar chart of Revenue by Region. Highest: North (120); lowest: South (80). Data: 2 inline rows; 2 rows; fields: region (2 categories: North, South); revenue (number 80\u2013120, mean 100).",
      "warnings": [],
      "notes": [],
      "layout": {
        "width": 720,
        "height": 420,
        "texts": 12,
        "overlaps": [],
        "clipped": []
      },
      "generation": {
        "directory": ".tmp/charts-fixture/update/update-source-ca6cd82ba4cc8fd6",
        "digest": "sha256:ca6cd82ba4cc8fd60b9adb490cd32d83f14ed659fc5dc38e767bb3e3c185f8c9",
        "reused": false
      },
      "revision": "sha256:7e612e21b31b64a85907fcd63bf75ab365df48512cf687f426398e4d8329d330",
      "fingerprint": "sha256:81c213d298b017b2127751a71b9b41caac8ddfdb344dc907698ee95bf4825ca4",
      "ms": "<ms>",
      "update": {
        "from": {
          "documentPath": "fixtures/update-source.chart.json",
          "revision": "sha256:7e612e21b31b64a85907fcd63bf75ab365df48512cf687f426398e4d8329d330"
        },
        "to": {
          "revision": "sha256:7e612e21b31b64a85907fcd63bf75ab365df48512cf687f426398e4d8329d330"
        },
        "changed": [],
        "theme": {
          "resolved": false,
          "changed": false
        }
      },
      "targets": [
        {
          "path": ".tmp/charts-fixture/update/update-source-ca6cd82ba4cc8fd6/update-source.svg",
          "action": "create",
          "bytes": 8505,
          "sha256": "sha256:095132eea94b3255845851dd497167c34b00ec86134b98bf2c2bfed9076c6ed1",
          "existing": null
        }
      ]
    },
    "changes": [
      "Create .tmp/charts-fixture/update/update-source-ca6cd82ba4cc8fd6/update-source.svg (8505 bytes, sha256:095132eea94b3255845851dd497167c34b00ec86134b98bf2c2bfed9076c6ed1)"
    ],
    "trust": "untrusted"
  },
  "recommend": {
    "request": {
      "text": "Compare value across categories",
      "tasks": [
        {
          "task": "compare_magnitude",
          "evidence": [
            "compare"
          ]
        }
      ],
      "unmatched": [
        "across",
        "categories"
      ],
      "ambiguous": [
        "compare"
      ]
    },
    "medium": "report",
    "mediumAssumed": false,
    "profile": {
      "rows": 4,
      "columns": [
        {
          "name": "category",
          "type": "string",
          "distinct": 4,
          "nullShare": 0
        },
        {
          "name": "value",
          "type": "number",
          "distinct": 4,
          "nullShare": 0
        },
        {
          "name": "note",
          "type": "empty",
          "distinct": 0,
          "nullShare": 1
        }
      ],
      "shape": [
        "1 measure(s): value",
        "categories: category (4)"
      ]
    },
    "recommendations": [
      {
        "rank": 1,
        "id": "bar",
        "name": "Bar chart",
        "family": "comparison",
        "engine": "vega-lite",
        "score": 0.98,
        "confidence": "high",
        "why": [
          "You named it: \"compare\".",
          "It is the answer for compare magnitude.",
          "The data supplies a measure to plot, a category."
        ],
        "encoding": {
          "measure": "value",
          "dimension": "category"
        },
        "call": {
          "tool": "render",
          "input": {
            "spec": {
              "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
              "mark": "bar",
              "encoding": {
                "x": {
                  "field": "category",
                  "type": "nominal"
                },
                "y": {
                  "field": "value",
                  "type": "quantitative",
                  "title": "Value"
                }
              },
              "title": "Value by category"
            },
            "data": {
              "rows": [
                {
                  "category": "Atlas",
                  "value": 42,
                  "note": null
                },
                {
                  "category": "Borealis",
                  "value": 31
                },
                {
                  "category": "Cinder",
                  "value": 18
                },
                {
                  "category": "Delta",
                  "value": 27
                }
              ]
            }
          }
        },
        "document": {
          "tool": "quick",
          "input": {
            "document": {
              "version": 1,
              "chart": {
                "kind": "recipe",
                "recipe": "bar",
                "data": {
                  "rows": [
                    {
                      "category": "Atlas",
                      "value": 42,
                      "note": null
                    },
                    {
                      "category": "Borealis",
                      "value": 31
                    },
                    {
                      "category": "Cinder",
                      "value": 18
                    },
                    {
                      "category": "Delta",
                      "value": 27
                    }
                  ]
                },
                "bindings": {
                  "category": "category",
                  "value": "value"
                }
              },
              "title": "Value by category",
              "layout": {
                "target": "report"
              }
            }
          }
        }
      },
      {
        "rank": 2,
        "id": "dot_plot",
        "name": "Dot plot (Cleveland)",
        "family": "comparison",
        "engine": "vega-lite",
        "score": 0.9625,
        "confidence": "high",
        "why": [
          "It is the answer for compare magnitude.",
          "The data supplies a measure to plot, a category."
        ],
        "encoding": {
          "measure": "value",
          "dimension": "category"
        },
        "call": {
          "tool": "render",
          "input": {
            "spec": {
              "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
              "mark": {
                "type": "point",
                "filled": true,
                "size": 90
              },
              "encoding": {
                "y": {
                  "field": "city",
                  "type": "nominal",
                  "sort": "x"
                },
                "x": {
                  "field": "delivery_min",
                  "type": "quantitative",
                  "scale": {
                    "zero": false,
                    "padding": 16
                  },
                  "title": "Median delivery (min)"
                }
              }
            },
            "data": {
              "rows": [
                {
                  "city": "Berlin",
                  "delivery_min": 24
                },
                {
                  "city": "Paris",
                  "delivery_min": 41
                },
                {
                  "city": "Madrid",
                  "delivery_min": 39
                },
                {
                  "city": "Rome",
                  "delivery_min": 37
                },
                {
                  "city": "Vienna",
                  "delivery_min": 35
                },
                {
                  "city": "Lisbon",
                  "delivery_min": 33
                },
                {
                  "city": "Dublin",
                  "delivery_min": 31
                }
              ]
            },
            "title": "Median delivery time by city"
          }
        },
        "warnings": [
          "The draft uses this type's own example rows; its example fields are named above, so swap in yours."
        ]
      },
      {
        "rank": 3,
        "id": "diverging_bar",
        "name": "Diverging bar",
        "family": "comparison",
        "engine": "vega-lite",
        "score": 0.96,
        "confidence": "high",
        "why": [
          "It is the answer for compare magnitude.",
          "The data supplies a measure to plot."
        ],
        "encoding": {
          "measure": "value"
        },
        "call": {
          "tool": "render",
          "input": {
            "spec": {
              "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
              "mark": "bar",
              "encoding": {
                "y": {
                  "field": "country",
                  "type": "nominal",
                  "sort": "-x"
                },
                "x": {
                  "field": "change_pct",
                  "type": "quantitative",
                  "axis": {
                    "format": "+.0%",
                    "labelExpr": "datum.value === 0 ? '0%' : datum.label"
                  },
                  "title": "Change vs 2023"
                },
                "color": {
                  "condition": {
                    "test": "datum.change_pct < 0",
                    "value": "theme:negative"
                  },
                  "value": "theme:positive"
                }
              }
            },
            "data": {
              "rows": [
                {
                  "country": "Germany",
                  "change_pct": -0.12
                },
                {
                  "country": "France",
                  "change_pct": -0.06
                },
                {
                  "country": "Spain",
                  "change_pct": 0
                },
                {
                  "country": "Italy",
                  "change_pct": 0.06
                },
                {
                  "country": "Netherlands",
                  "change_pct": 0.12
                },
                {
                  "country": "Poland",
                  "change_pct": 0.18
                },
                {
                  "country": "Sweden",
                  "change_pct": -0.07
                },
                {
                  "country": "Belgium",
                  "change_pct": -0.01
                },
                {
                  "country": "Austria",
                  "change_pct": 0.05
                }
              ]
            },
            "title": "Change in sales vs last year"
          }
        },
        "warnings": [
          "The draft uses this type's own example rows; its example fields are named above, so swap in yours."
        ]
      }
    ],
    "considered": 79,
    "nearTie": {
      "a": "bar",
      "b": "dot_plot",
      "gap": 0.0175
    },
    "scoringVersion": "1",
    "trust": "untrusted"
  },
  "state": {
    "data": {
      "items": [],
      "editable": false
    },
    "asOf": "<asOf>",
    "trust": "untrusted"
  },
  "status": {
    "name": "charts",
    "version": "0.0.15",
    "host": {
      "version": "2.6.7",
      "range": "2.6.7",
      "tested": [],
      "note": "OpenCode 2.6.7 is the supported target for charts, and has not been recorded as tested yet."
    },
    "state": "ready",
    "accounts": [],
    "unguardedAgents": [],
    "nextStep": null
  },
  "theme_get": {
    "found": false,
    "revision": null,
    "trust": "untrusted",
    "theme": null
  },
  "themes": {
    "theme": {
      "name": "light",
      "description": "Calm and quiet on white; Paul Tol's colour-blind-safe palette. The default.",
      "mode": "light",
      "colors": {
        "background": "#FFFFFF",
        "text": "#1F2328",
        "muted": "#59636E",
        "grid": "#E8EAED",
        "axis": "#9AA1A9",
        "categorical": [
          "#4477AA",
          "#EE6677",
          "#228833",
          "#CCBB44",
          "#66CCEE",
          "#AA3377",
          "#BBBBBB"
        ],
        "sequential": [
          "#DDE8F6",
          "#C6DAF0",
          "#AFC8E6",
          "#86ABD7",
          "#5E8DC6",
          "#3D6FAE",
          "#285389",
          "#183A63"
        ],
        "diverging": [
          "#2166AC",
          "#4393C3",
          "#92C5DE",
          "#D1E5F0",
          "#F7F7F7",
          "#FDDBC7",
          "#F4A582",
          "#D6604D",
          "#B2182B"
        ],
        "positive": "#228833",
        "negative": "#CC3344",
        "neutral": "#9AA1A9",
        "highlight": "#EE6677"
      },
      "font": {
        "family": "Inter",
        "mono": "JetBrains Mono",
        "size": 12,
        "titleSize": 16,
        "subtitleSize": 12,
        "labelSize": 11,
        "titleWeight": 600,
        "files": []
      },
      "layout": {
        "width": 560,
        "height": 320,
        "padding": 16,
        "step": 24
      },
      "axis": {
        "grid": true,
        "gridDash": [],
        "domain": true,
        "ticks": false,
        "labelPadding": 6
      },
      "marks": {
        "strokeWidth": 2,
        "pointSize": 48,
        "cornerRadius": 2,
        "opacity": 1
      },
      "legend": {
        "orient": "right"
      }
    },
    "trust": "untrusted"
  },
  "themes_snapshot": {
    "data": {
      "items": [
        {
          "id": "builtin:dark",
          "text": "Built-in theme dark (dark)",
          "note": "For dark surfaces; Okabe and Ito palette ordered for contrast on a dark ground."
        },
        {
          "id": "builtin:editorial-economist",
          "text": "Built-in theme editorial-economist (light)",
          "note": "The Economist's cool stone: signature blue, cyan and red, restrained type and a blue ramp."
        },
        {
          "id": "builtin:editorial-ft",
          "text": "Built-in theme editorial-ft (light)",
          "note": "Financial Times paper: warm salmon ground, Oxford blue and claret, a warm sequential ramp."
        },
        {
          "id": "builtin:geist",
          "text": "Built-in theme geist (light)",
          "note": "Vercel Geist light: white canvas, near-black text, crisp cobalt-first categories."
        },
        {
          "id": "builtin:geist-dark",
          "text": "Built-in theme geist-dark (dark)",
          "note": "Vercel Geist dark: near-black canvas, luminous categories and a dark-safe blue ramp."
        },
        {
          "id": "builtin:high-contrast",
          "text": "Built-in theme high-contrast (light)",
          "note": "Black on white, heavier lines and the Okabe and Ito palette, for low vision and projectors."
        },
        {
          "id": "builtin:light",
          "text": "Built-in theme light (light)",
          "note": "Calm and quiet on white; Paul Tol's colour-blind-safe palette. The default."
        },
        {
          "id": "builtin:presentation",
          "text": "Built-in theme presentation (light)",
          "note": "Large type and thick marks for slides at 16:9."
        },
        {
          "id": "builtin:print",
          "text": "Built-in theme print (light)",
          "note": "For paper and PDF: white, black text, Tol's high-contrast palette that survives greyscale."
        }
      ],
      "editable": false
    },
    "asOf": "<asOf>",
    "trust": "untrusted"
  },
  "validate": {
    "engine": "vega-lite",
    "theme": "light",
    "title": "Chart",
    "description": "Bar chart of Value by Category. Highest: Atlas (42); lowest: Cinder (18).",
    "width": 366,
    "height": 390,
    "files": {
      "png": []
    },
    "summary": "Bar chart of Value by Category. Highest: Atlas (42); lowest: Cinder (18). Data: 4 inline rows; 4 rows; fields: category (4 categories: Atlas, Borealis, Cinder\u2026); value (number 18\u201342, mean 29.50); note (empty).",
    "warnings": [
      {
        "level": "warning",
        "code": "MISSING_UNITS",
        "message": "The y axis \"value\" has no unit.",
        "path": "/encoding/y",
        "fix": "Set \"title\" with the unit, such as \"Value (\u20ack)\" or \"(%)\"."
      }
    ],
    "notes": [],
    "layout": {
      "width": 366,
      "height": 390,
      "texts": 11,
      "overlaps": [],
      "clipped": []
    },
    "figure": {
      "width": 366,
      "height": 390,
      "labels": 11,
      "problems": 0,
      "nodes": [
        {
          "id": 0,
          "kind": "label",
          "where": "axis x",
          "text": "Atlas",
          "box": [
            85.1,
            342.7,
            110.9,
            353.7
          ]
        },
        {
          "id": 1,
          "kind": "label",
          "where": "axis x",
          "text": "Borealis",
          "box": [
            149.2,
            342.7,
            190.8,
            353.7
          ]
        },
        {
          "id": 2,
          "kind": "label",
          "where": "axis x",
          "text": "Cinder",
          "box": [
            224.8,
            342.7,
            259.2,
            353.7
          ]
        },
        {
          "id": 3,
          "kind": "label",
          "where": "axis x",
          "text": "Delta",
          "box": [
            300.6,
            342.7,
            327.4,
            353.7
          ]
        },
        {
          "id": 4,
          "kind": "label",
          "where": "axis x",
          "text": "Category",
          "box": [
            180.4,
            362.9,
            232.6,
            374.9
          ]
        },
        {
          "id": 5,
          "kind": "label",
          "where": "axis y",
          "text": "0",
          "box": [
            47.6,
            330.7,
            54.5,
            341.7
          ]
        },
        {
          "id": 6,
          "kind": "label",
          "where": "axis y",
          "text": "10",
          "box": [
            43.1,
            259.6,
            54.5,
            270.6
          ]
        },
        {
          "id": 7,
          "kind": "label",
          "where": "axis y",
          "text": "20",
          "box": [
            40.9,
            188.5,
            54.5,
            199.5
          ]
        },
        {
          "id": 8,
          "kind": "label",
          "where": "axis y",
          "text": "30",
          "box": [
            40.8,
            117.4,
            54.5,
            128.4
          ]
        },
        {
          "id": 9,
          "kind": "label",
          "where": "axis y",
          "text": "40",
          "box": [
            40.5,
            46.3,
            54.5,
            57.3
          ]
        },
        {
          "id": 10,
          "kind": "label",
          "where": "axis y",
          "text": "Value",
          "box": [
            17.9,
            160.5,
            29.9,
            192.5
          ]
        }
      ]
    },
    "ms": "<ms>",
    "valid": true,
    "trust": "untrusted"
  }
} as const

export const EXPECTED_READ_TRACES = {
  "capabilities": [
    {
      "kind": "request",
      "door": "tool",
      "method": "capabilities",
      "input": {}
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "charts.capabilities",
        "resources": [
          "default:charts.capabilities"
        ],
        "save": [
          "default:*"
        ],
        "metadata": {
          "input": {
            "account": "default"
          }
        },
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    }
  ],
  "capabilities_snapshot": [
    {
      "kind": "request",
      "door": "tool",
      "method": "capabilities_snapshot",
      "input": {}
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "charts.capabilities_snapshot",
        "resources": [
          "default:charts.capabilities_snapshot",
          "default:file.read"
        ],
        "save": [
          "default:*"
        ],
        "metadata": {
          "input": {
            "account": "default"
          }
        },
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "read",
        "resources": [
          ".charts/themes/*"
        ],
        "save": [
          "*"
        ],
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    }
  ],
  "catalogue": [
    {
      "kind": "request",
      "door": "tool",
      "method": "catalogue",
      "input": {
        "id": "bar"
      }
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "charts.catalogue",
        "resources": [
          "default:charts.catalogue"
        ],
        "save": [
          "default:*"
        ],
        "metadata": {
          "input": {
            "account": "default",
            "id": "bar"
          }
        },
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    }
  ],
  "catalogue_snapshot": [
    {
      "kind": "request",
      "door": "tool",
      "method": "catalogue_snapshot",
      "input": {}
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "charts.catalogue_snapshot",
        "resources": [
          "default:charts.catalogue_snapshot"
        ],
        "save": [
          "default:*"
        ],
        "metadata": {
          "input": {
            "account": "default"
          }
        },
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    }
  ],
  "plan_board": [
    {
      "kind": "request",
      "door": "tool",
      "method": "plan_board",
      "input": {
        "board": {
          "version": 1,
          "title": "Synthetic fixture board",
          "datasets": {
            "rows": {
              "rows": [
                {
                  "category": "Atlas",
                  "value": 42,
                  "note": null
                },
                {
                  "category": "Borealis",
                  "value": 31
                },
                {
                  "category": "Cinder",
                  "value": 18
                },
                {
                  "category": "Delta",
                  "value": 27
                }
              ]
            }
          },
          "panels": [
            {
              "id": "value",
              "title": "Value",
              "dataset": "rows",
              "chart": {
                "quick": {
                  "type": "bar",
                  "x": "category",
                  "y": "value"
                }
              }
            }
          ]
        },
        "name": "charts-fixture-board",
        "inspect": false,
        "outDir": ".tmp/charts-fixture/board"
      }
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "charts.plan_board",
        "resources": [
          "default:charts.plan_board",
          "default:charts.board",
          "default:file.read"
        ],
        "save": [
          "default:*"
        ],
        "metadata": {
          "input": {
            "account": "default",
            "outDir": ".tmp/charts-fixture/board",
            "board": "{\"version\":1,\"title\":\"Synthetic fixture board\",\"datasets\":{\"rows\":{\"rows\":\"[bounded]\"}},\"panels\":[{\"id\":\"value\",\"title\":\"Value\",\"dataset\":\"rows\",\"chart\":\"[bounded]\"}]}",
            "name": "charts-fixture-board",
            "inspect": false
          }
        },
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    }
  ],
  "plan_diagram": [
    {
      "kind": "request",
      "door": "tool",
      "method": "plan_diagram",
      "input": {
        "dsl": "flowchart LR\n  a[Start] --> b[Done]",
        "name": "charts-fixture-diagram",
        "formats": [
          "svg"
        ],
        "inspect": false,
        "outDir": ".tmp/charts-fixture/diagram"
      }
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "charts.plan_diagram",
        "resources": [
          "default:charts.plan_diagram",
          "default:charts.diagram",
          "default:file.read"
        ],
        "save": [
          "default:*"
        ],
        "metadata": {
          "input": {
            "account": "default",
            "outDir": ".tmp/charts-fixture/diagram",
            "dsl": "flowchart LR a[Start] --> b[Done]",
            "formats": "[\"svg\"]",
            "name": "charts-fixture-diagram",
            "inspect": false
          }
        },
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "edit",
        "resources": [
          ".tmp/charts-fixture/diagram/*"
        ],
        "save": [
          "*"
        ],
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    }
  ],
  "plan_quick": [
    {
      "kind": "request",
      "door": "tool",
      "method": "plan_quick",
      "input": {
        "type": "bar",
        "data": {
          "rows": [
            {
              "category": "Atlas",
              "value": 42,
              "note": null
            },
            {
              "category": "Borealis",
              "value": 31
            },
            {
              "category": "Cinder",
              "value": 18
            },
            {
              "category": "Delta",
              "value": 27
            }
          ]
        },
        "x": "category",
        "y": "value",
        "title": "Synthetic fixture quick",
        "name": "charts-fixture-quick",
        "formats": [
          "svg"
        ],
        "inspect": false,
        "outDir": ".tmp/charts-fixture/quick"
      }
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "charts.plan_quick",
        "resources": [
          "default:charts.plan_quick",
          "default:charts.quick",
          "default:file.read"
        ],
        "save": [
          "default:*"
        ],
        "metadata": {
          "input": {
            "account": "default",
            "outDir": ".tmp/charts-fixture/quick",
            "type": "bar",
            "data": "{\"rows\":[{\"category\":\"Atlas\",\"value\":42,\"note\":null},{\"category\":\"Borealis\",\"value\":31},{\"category\":\"Cinder\",\"value\":18},{\"category\":\"Delta\",\"value\":27}]}",
            "x": "category",
            "y": "value",
            "formats": "[\"svg\"]",
            "name": "charts-fixture-quick",
            "title": "Synthetic fixture quick",
            "inspect": false
          }
        },
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "edit",
        "resources": [
          ".tmp/charts-fixture/quick/*"
        ],
        "save": [
          "*"
        ],
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    }
  ],
  "plan_render": [
    {
      "kind": "request",
      "door": "tool",
      "method": "plan_render",
      "input": {
        "spec": {
          "mark": "bar",
          "encoding": {
            "x": {
              "field": "category",
              "type": "nominal"
            },
            "y": {
              "field": "value",
              "type": "quantitative"
            }
          }
        },
        "data": {
          "rows": [
            {
              "category": "Atlas",
              "value": 42,
              "note": null
            },
            {
              "category": "Borealis",
              "value": 31
            },
            {
              "category": "Cinder",
              "value": 18
            },
            {
              "category": "Delta",
              "value": 27
            }
          ]
        },
        "title": "Synthetic fixture render",
        "name": "charts-fixture-render",
        "formats": [
          "svg"
        ],
        "inspect": false,
        "outDir": ".tmp/charts-fixture/render"
      }
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "charts.plan_render",
        "resources": [
          "default:charts.plan_render",
          "default:charts.render",
          "default:file.read"
        ],
        "save": [
          "default:*"
        ],
        "metadata": {
          "input": {
            "account": "default",
            "outDir": ".tmp/charts-fixture/render",
            "spec": "{\"mark\":\"bar\",\"encoding\":{\"x\":{\"field\":\"category\",\"type\":\"nominal\"},\"y\":{\"field\":\"value\",\"type\":\"quantitative\"}}}",
            "data": "{\"rows\":[{\"category\":\"Atlas\",\"value\":42,\"note\":null},{\"category\":\"Borealis\",\"value\":31},{\"category\":\"Cinder\",\"value\":18},{\"category\":\"Delta\",\"value\":27}]}",
            "formats": "[\"svg\"]",
            "name": "charts-fixture-render",
            "title": "Synthetic fixture render",
            "inspect": false
          }
        },
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "edit",
        "resources": [
          ".tmp/charts-fixture/render/*"
        ],
        "save": [
          "*"
        ],
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    }
  ],
  "plan_table": [
    {
      "kind": "request",
      "door": "tool",
      "method": "plan_table",
      "input": {
        "data": {
          "rows": [
            {
              "category": "Atlas",
              "value": 42,
              "note": null
            },
            {
              "category": "Borealis",
              "value": 31
            },
            {
              "category": "Cinder",
              "value": 18
            },
            {
              "category": "Delta",
              "value": 27
            }
          ]
        },
        "columns": [
          {
            "field": "category"
          },
          {
            "field": "value"
          }
        ],
        "title": "Synthetic fixture table",
        "name": "charts-fixture-table",
        "formats": [
          "svg"
        ],
        "inspect": false,
        "outDir": ".tmp/charts-fixture/table"
      }
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "charts.plan_table",
        "resources": [
          "default:charts.plan_table",
          "default:charts.table",
          "default:file.read"
        ],
        "save": [
          "default:*"
        ],
        "metadata": {
          "input": {
            "account": "default",
            "outDir": ".tmp/charts-fixture/table",
            "data": "{\"rows\":[{\"category\":\"Atlas\",\"value\":42,\"note\":null},{\"category\":\"Borealis\",\"value\":31},{\"category\":\"Cinder\",\"value\":18},{\"category\":\"Delta\",\"value\":27}]}",
            "columns": "[{\"field\":\"category\"},{\"field\":\"value\"}]",
            "formats": "[\"svg\"]",
            "name": "charts-fixture-table",
            "title": "Synthetic fixture table",
            "inspect": false
          }
        },
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "edit",
        "resources": [
          ".tmp/charts-fixture/table/*"
        ],
        "save": [
          "*"
        ],
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    }
  ],
  "plan_theme_clear": [
    {
      "kind": "request",
      "door": "tool",
      "method": "plan_theme_clear",
      "input": {}
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "charts.plan_theme_clear",
        "resources": [
          "default:charts.plan_theme_clear",
          "default:charts.theme_clear"
        ],
        "save": [
          "default:*"
        ],
        "metadata": {
          "input": {
            "account": "default"
          }
        },
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    }
  ],
  "plan_theme_save": [
    {
      "kind": "request",
      "door": "tool",
      "method": "plan_theme_save",
      "input": {
        "name": "charts-fixture-theme",
        "theme": {
          "extends": "light"
        }
      }
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "charts.plan_theme_save",
        "resources": [
          "default:charts.plan_theme_save",
          "default:charts.theme_save",
          "default:file.read"
        ],
        "save": [
          "default:*"
        ],
        "metadata": {
          "input": {
            "account": "default",
            "name": "charts-fixture-theme",
            "theme": "{\"extends\":\"light\"}"
          }
        },
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    }
  ],
  "plan_theme_sync": [
    {
      "kind": "request",
      "door": "tool",
      "method": "plan_theme_sync",
      "input": {
        "theme": "light"
      }
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "charts.plan_theme_sync",
        "resources": [
          "default:charts.plan_theme_sync",
          "default:charts.theme_sync",
          "default:file.read"
        ],
        "save": [
          "default:*"
        ],
        "metadata": {
          "input": {
            "account": "default",
            "theme": "light"
          }
        },
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "read",
        "resources": [
          ".charts/themes/*"
        ],
        "save": [
          "*"
        ],
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    }
  ],
  "plan_update": [
    {
      "kind": "request",
      "door": "tool",
      "method": "plan_update",
      "input": {
        "documentPath": "fixtures/update-source.chart.json",
        "expectedRevision": "sha256:7e612e21b31b64a85907fcd63bf75ab365df48512cf687f426398e4d8329d330",
        "patch": {},
        "formats": [
          "svg"
        ],
        "inspect": false,
        "outDir": ".tmp/charts-fixture/update"
      }
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "charts.plan_update",
        "resources": [
          "default:charts.plan_update",
          "default:charts.update",
          "default:file.read"
        ],
        "save": [
          "default:*"
        ],
        "metadata": {
          "input": {
            "account": "default",
            "documentPath": "fixtures/update-source.chart.json",
            "outDir": ".tmp/charts-fixture/update",
            "expectedRevision": "sha256:7e612e21b31b64a85907fcd63bf75ab365df48512cf687f426398e4d8329d330",
            "patch": "{}",
            "formats": "[\"svg\"]",
            "inspect": false
          }
        },
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "read",
        "resources": [
          "fixtures/update-source.chart.json"
        ],
        "save": [
          "*"
        ],
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "edit",
        "resources": [
          ".tmp/charts-fixture/update/*"
        ],
        "save": [
          "*"
        ],
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    }
  ],
  "recommend": [
    {
      "kind": "request",
      "door": "tool",
      "method": "recommend",
      "input": {
        "request": "Compare value across categories",
        "data": {
          "rows": [
            {
              "category": "Atlas",
              "value": 42,
              "note": null
            },
            {
              "category": "Borealis",
              "value": 31
            },
            {
              "category": "Cinder",
              "value": 18
            },
            {
              "category": "Delta",
              "value": 27
            }
          ]
        },
        "medium": "report",
        "detail": "compact"
      }
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "charts.recommend",
        "resources": [
          "default:charts.recommend",
          "default:file.read"
        ],
        "save": [
          "default:*"
        ],
        "metadata": {
          "input": {
            "account": "default",
            "request": "Compare value across categories",
            "data": "{\"rows\":[{\"category\":\"Atlas\",\"value\":42,\"note\":null},{\"category\":\"Borealis\",\"value\":31},{\"category\":\"Cinder\",\"value\":18},{\"category\":\"Delta\",\"value\":27}]}",
            "medium": "report",
            "detail": "compact"
          }
        },
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    }
  ],
  "state": [
    {
      "kind": "request",
      "door": "tool",
      "method": "state",
      "input": {}
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "charts.state",
        "resources": [
          "default:file.read"
        ],
        "save": [
          "default:*"
        ],
        "metadata": {
          "input": {
            "account": "default"
          }
        },
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "read",
        "resources": [
          "outputs/charts/*"
        ],
        "save": [
          "*"
        ],
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "read",
        "resources": [
          ".charts/themes/*"
        ],
        "save": [
          "*"
        ],
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    }
  ],
  "status": [
    {
      "kind": "request",
      "door": "tool",
      "method": "status",
      "input": {}
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "charts.status",
        "resources": [
          "default:charts.status"
        ],
        "save": [
          "default:*"
        ],
        "metadata": {
          "input": {
            "account": "default"
          }
        },
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    }
  ],
  "theme_get": [
    {
      "kind": "request",
      "door": "tool",
      "method": "theme_get",
      "input": {}
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "charts.theme_get",
        "resources": [
          "default:charts.theme_get"
        ],
        "save": [
          "default:*"
        ],
        "metadata": {
          "input": {
            "account": "default"
          }
        },
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    }
  ],
  "themes": [
    {
      "kind": "request",
      "door": "tool",
      "method": "themes",
      "input": {
        "name": "light"
      }
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "charts.themes",
        "resources": [
          "default:charts.themes",
          "default:file.read"
        ],
        "save": [
          "default:*"
        ],
        "metadata": {
          "input": {
            "account": "default",
            "name": "light"
          }
        },
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    }
  ],
  "themes_snapshot": [
    {
      "kind": "request",
      "door": "tool",
      "method": "themes_snapshot",
      "input": {}
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "charts.themes_snapshot",
        "resources": [
          "default:file.read"
        ],
        "save": [
          "default:*"
        ],
        "metadata": {
          "input": {
            "account": "default"
          }
        },
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "read",
        "resources": [
          ".charts/themes/*"
        ],
        "save": [
          "*"
        ],
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    }
  ],
  "validate": [
    {
      "kind": "request",
      "door": "tool",
      "method": "validate",
      "input": {
        "spec": {
          "mark": "bar",
          "encoding": {
            "x": {
              "field": "category",
              "type": "nominal"
            },
            "y": {
              "field": "value",
              "type": "quantitative"
            }
          }
        },
        "data": {
          "rows": [
            {
              "category": "Atlas",
              "value": 42,
              "note": null
            },
            {
              "category": "Borealis",
              "value": 31
            },
            {
              "category": "Cinder",
              "value": 18
            },
            {
              "category": "Delta",
              "value": 27
            }
          ]
        },
        "formats": [
          "svg"
        ],
        "inspect": false,
        "name": "charts-fixture-validate"
      }
    },
    {
      "kind": "permission",
      "input": {
        "sessionID": "ses_charts_fixture",
        "agent": "build",
        "action": "charts.validate",
        "resources": [
          "default:charts.validate",
          "default:file.read"
        ],
        "save": [
          "default:*"
        ],
        "metadata": {
          "input": {
            "account": "default",
            "spec": "{\"mark\":\"bar\",\"encoding\":{\"x\":{\"field\":\"category\",\"type\":\"nominal\"},\"y\":{\"field\":\"value\",\"type\":\"quantitative\"}}}",
            "data": "{\"rows\":[{\"category\":\"Atlas\",\"value\":42,\"note\":null},{\"category\":\"Borealis\",\"value\":31},{\"category\":\"Cinder\",\"value\":18},{\"category\":\"Delta\",\"value\":27}]}",
            "formats": "[\"svg\"]",
            "name": "charts-fixture-validate",
            "inspect": false
          }
        },
        "source": {
          "type": "tool",
          "messageID": "msg_charts_fixture",
          "id": "<call>"
        }
      },
      "effect": "allow",
      "decision": "allow"
    }
  ]
} as const

export const EXPECTED_ACTION_TARGETS = {
  "theme_save": [
    {
      "path": ".charts/themes/charts-fixture-theme.json",
      "action": "create",
      "bytes": 59,
      "sha256": "sha256:3af5bada965740b551fdfc77372e8f96d12c1780f84a0754c3ef8e204e3b8f3f",
      "existing": null
    }
  ],
  "theme_sync": [],
  "render": [
    {
      "path": ".tmp/charts-fixture/render/charts-fixture-render.svg",
      "action": "create",
      "bytes": 10443,
      "sha256": "sha256:015d0e92573e738b9b78ef3464727ca33042ecc1d9985e303526818139fdefef",
      "existing": null
    }
  ],
  "quick": [
    {
      "path": ".tmp/charts-fixture/quick/charts-fixture-quick.svg",
      "action": "create",
      "bytes": 10440,
      "sha256": "sha256:b7f92e03d325ec8bfabce23c6b81a59892dfd2d004906cc197f0c378d885a2e6",
      "existing": null
    }
  ],
  "update": [
    {
      "path": ".tmp/charts-fixture/update/update-source-ca6cd82ba4cc8fd6/update-source.svg",
      "action": "create",
      "bytes": 8505,
      "sha256": "sha256:095132eea94b3255845851dd497167c34b00ec86134b98bf2c2bfed9076c6ed1",
      "existing": null
    }
  ],
  "board": [
    {
      "path": ".tmp/charts-fixture/board/charts-fixture-board.svg",
      "action": "create",
      "bytes": 10022,
      "sha256": "sha256:8adf1d39bd34c2a117179dc0c1baa1c8c957ff70b8c4a5d988978934f0c65700",
      "existing": null
    },
    {
      "path": ".tmp/charts-fixture/board/charts-fixture-board.png",
      "action": "create",
      "bytes": 43951,
      "sha256": "sha256:3cad60e099f4e1b6ec7bfcd0c5ffddc28a4c919b434ee08d7273ed4a38590d80",
      "existing": null
    },
    {
      "path": ".tmp/charts-fixture/board/charts-fixture-board.board.html",
      "action": "create",
      "bytes": 1068914,
      "sha256": "sha256:723f3bfb29bb481cec9522fb866503cbb51e900128053bfd168c2f66b6a0fd06",
      "existing": null
    },
    {
      "path": ".tmp/charts-fixture/board/charts-fixture-board.board.json",
      "action": "create",
      "bytes": 622,
      "sha256": "sha256:6be14cce79edefe17b5873a57081b8bf23f5b5f83873d100a82576b231cfc068",
      "existing": null
    }
  ],
  "table": [
    {
      "path": ".tmp/charts-fixture/table/charts-fixture-table.svg",
      "action": "create",
      "bytes": 2197,
      "sha256": "sha256:426f0af719143c21b51c9bf1b268a6a22a23cfa0d85e89fed5b2da2b9e56b4bf",
      "existing": null
    }
  ],
  "diagram": [
    {
      "path": ".tmp/charts-fixture/diagram/charts-fixture-diagram.svg",
      "action": "create",
      "bytes": 1960,
      "sha256": "sha256:bf04112c561c1cbf422488a82e838f3fe347c7056b2f6926321a3dc1fd240431",
      "existing": null
    }
  ],
  "theme_clear": []
} as const

export const EXPECTED_ACTION_DIRS = {
  "theme_save": [
    ".charts/",
    ".charts/themes/"
  ],
  "theme_sync": [],
  "render": [
    ".tmp/",
    ".tmp/charts-fixture/",
    ".tmp/charts-fixture/render/"
  ],
  "quick": [
    ".tmp/",
    ".tmp/charts-fixture/",
    ".tmp/charts-fixture/quick/"
  ],
  "update": [
    ".tmp/",
    ".tmp/charts-fixture/",
    ".tmp/charts-fixture/update/",
    ".tmp/charts-fixture/update/update-source-ca6cd82ba4cc8fd6/"
  ],
  "board": [
    ".tmp/",
    ".tmp/charts-fixture/",
    ".tmp/charts-fixture/board/"
  ],
  "table": [
    ".tmp/",
    ".tmp/charts-fixture/",
    ".tmp/charts-fixture/table/"
  ],
  "diagram": [
    ".tmp/",
    ".tmp/charts-fixture/",
    ".tmp/charts-fixture/diagram/"
  ],
  "theme_clear": []
} as const

export const EXPECTED_ACTION_CHANGES = {
  "theme_save": [
    "Create .charts/themes/charts-fixture-theme.json (59 bytes, sha256:3af5bada965740b551fdfc77372e8f96d12c1780f84a0754c3ef8e204e3b8f3f)"
  ],
  "theme_sync": [
    "Apply the theme \"light\" to this session."
  ],
  "render": [
    "Create .tmp/charts-fixture/render/charts-fixture-render.svg (10443 bytes, sha256:015d0e92573e738b9b78ef3464727ca33042ecc1d9985e303526818139fdefef)"
  ],
  "quick": [
    "Create .tmp/charts-fixture/quick/charts-fixture-quick.svg (10440 bytes, sha256:b7f92e03d325ec8bfabce23c6b81a59892dfd2d004906cc197f0c378d885a2e6)"
  ],
  "update": [
    "Create .tmp/charts-fixture/update/update-source-ca6cd82ba4cc8fd6/update-source.svg (8505 bytes, sha256:095132eea94b3255845851dd497167c34b00ec86134b98bf2c2bfed9076c6ed1)"
  ],
  "board": [
    "Create .tmp/charts-fixture/board/charts-fixture-board.svg (10022 bytes, sha256:8adf1d39bd34c2a117179dc0c1baa1c8c957ff70b8c4a5d988978934f0c65700)",
    "Create .tmp/charts-fixture/board/charts-fixture-board.png (43951 bytes, sha256:3cad60e099f4e1b6ec7bfcd0c5ffddc28a4c919b434ee08d7273ed4a38590d80)",
    "Create .tmp/charts-fixture/board/charts-fixture-board.board.html (1068914 bytes, sha256:723f3bfb29bb481cec9522fb866503cbb51e900128053bfd168c2f66b6a0fd06)",
    "Create .tmp/charts-fixture/board/charts-fixture-board.board.json (622 bytes, sha256:6be14cce79edefe17b5873a57081b8bf23f5b5f83873d100a82576b231cfc068)"
  ],
  "table": [
    "Create .tmp/charts-fixture/table/charts-fixture-table.svg (2197 bytes, sha256:426f0af719143c21b51c9bf1b268a6a22a23cfa0d85e89fed5b2da2b9e56b4bf)"
  ],
  "diagram": [
    "Create .tmp/charts-fixture/diagram/charts-fixture-diagram.svg (1960 bytes, sha256:bf04112c561c1cbf422488a82e838f3fe347c7056b2f6926321a3dc1fd240431)"
  ],
  "theme_clear": [
    "Clear this session's synced theme."
  ]
} as const

export const EXPECTED_COMMIT_REPLIES = {
  "theme_save": {
    "file": ".charts/themes/charts-fixture-theme.json",
    "theme": {
      "name": "charts-fixture-theme",
      "description": "Calm and quiet on white; Paul Tol's colour-blind-safe palette. The default.",
      "mode": "light",
      "colors": {
        "background": "#FFFFFF",
        "text": "#1F2328",
        "muted": "#59636E",
        "grid": "#E8EAED",
        "axis": "#9AA1A9",
        "categorical": [
          "#4477AA",
          "#EE6677",
          "#228833",
          "#CCBB44",
          "#66CCEE",
          "#AA3377",
          "#BBBBBB"
        ],
        "sequential": [
          "#DDE8F6",
          "#C6DAF0",
          "#AFC8E6",
          "#86ABD7",
          "#5E8DC6",
          "#3D6FAE",
          "#285389",
          "#183A63"
        ],
        "diverging": [
          "#2166AC",
          "#4393C3",
          "#92C5DE",
          "#D1E5F0",
          "#F7F7F7",
          "#FDDBC7",
          "#F4A582",
          "#D6604D",
          "#B2182B"
        ],
        "positive": "#228833",
        "negative": "#CC3344",
        "neutral": "#9AA1A9",
        "highlight": "#EE6677"
      },
      "font": {
        "family": "Inter",
        "mono": "JetBrains Mono",
        "size": 12,
        "titleSize": 16,
        "subtitleSize": 12,
        "labelSize": 11,
        "titleWeight": 600,
        "files": []
      },
      "layout": {
        "width": 560,
        "height": 320,
        "padding": 16,
        "step": 24
      },
      "axis": {
        "grid": true,
        "gridDash": [],
        "domain": true,
        "ticks": false,
        "labelPadding": 6
      },
      "marks": {
        "strokeWidth": 2,
        "pointSize": 48,
        "cornerRadius": 2,
        "opacity": 1
      },
      "legend": {
        "orient": "right"
      }
    },
    "warnings": [],
    "trust": "untrusted"
  },
  "theme_sync": {
    "ok": true,
    "applied": true,
    "revision": "sha256:fe404e18be66093be5fc2feacb6227f93855c35e25caac5a1b0875a95ddacca8",
    "mode": "light",
    "themeName": "light",
    "trust": "untrusted"
  },
  "render": {
    "engine": "vega-lite",
    "theme": "light",
    "title": "Synthetic fixture render",
    "description": "Bar chart of Value by Category. Highest: Atlas (42); lowest: Cinder (18).",
    "width": 366,
    "height": 420,
    "files": {
      "png": [],
      "svg": ".tmp/charts-fixture/render/charts-fixture-render.svg"
    },
    "markdown": "![Synthetic fixture render](.tmp/charts-fixture/render/charts-fixture-render.svg)",
    "summary": "Bar chart of Value by Category. Highest: Atlas (42); lowest: Cinder (18). Data: 4 inline rows; 4 rows; fields: category (4 categories: Atlas, Borealis, Cinder\u2026); value (number 18\u201342, mean 29.50); note (empty).",
    "warnings": [
      {
        "level": "warning",
        "code": "MISSING_UNITS",
        "message": "The y axis \"value\" has no unit.",
        "path": "/encoding/y",
        "fix": "Set \"title\" with the unit, such as \"Value (\u20ack)\" or \"(%)\"."
      }
    ],
    "notes": [],
    "layout": {
      "width": 366,
      "height": 420,
      "texts": 12,
      "overlaps": [],
      "clipped": []
    },
    "figure": {
      "width": 366,
      "height": 420,
      "labels": 12,
      "problems": 0,
      "nodes": [
        {
          "id": 0,
          "kind": "label",
          "where": "axis x",
          "text": "Atlas",
          "box": [
            85.1,
            372.7,
            110.9,
            383.7
          ]
        },
        {
          "id": 1,
          "kind": "label",
          "where": "axis x",
          "text": "Borealis",
          "box": [
            149.2,
            372.7,
            190.8,
            383.7
          ]
        },
        {
          "id": 2,
          "kind": "label",
          "where": "axis x",
          "text": "Cinder",
          "box": [
            224.8,
            372.7,
            259.2,
            383.7
          ]
        },
        {
          "id": 3,
          "kind": "label",
          "where": "axis x",
          "text": "Delta",
          "box": [
            300.6,
            372.7,
            327.4,
            383.7
          ]
        },
        {
          "id": 4,
          "kind": "label",
          "where": "axis x",
          "text": "Category",
          "box": [
            180.4,
            392.9,
            232.6,
            404.9
          ]
        },
        {
          "id": 5,
          "kind": "label",
          "where": "axis y",
          "text": "0",
          "box": [
            47.6,
            360.7,
            54.5,
            371.7
          ]
        },
        {
          "id": 6,
          "kind": "label",
          "where": "axis y",
          "text": "10",
          "box": [
            43.1,
            289.6,
            54.5,
            300.6
          ]
        },
        {
          "id": 7,
          "kind": "label",
          "where": "axis y",
          "text": "20",
          "box": [
            40.9,
            218.5,
            54.5,
            229.5
          ]
        },
        {
          "id": 8,
          "kind": "label",
          "where": "axis y",
          "text": "30",
          "box": [
            40.8,
            147.4,
            54.5,
            158.4
          ]
        },
        {
          "id": 9,
          "kind": "label",
          "where": "axis y",
          "text": "40",
          "box": [
            40.5,
            76.3,
            54.5,
            87.3
          ]
        },
        {
          "id": 10,
          "kind": "label",
          "where": "axis y",
          "text": "Value",
          "box": [
            17.9,
            190.5,
            29.9,
            222.5
          ]
        },
        {
          "id": 11,
          "kind": "title",
          "where": "title",
          "text": "Synthetic fixture render",
          "box": [
            17,
            16.2,
            200.9,
            32.2
          ]
        }
      ]
    },
    "ms": "<ms>",
    "trust": "untrusted"
  },
  "quick": {
    "engine": "vega-lite",
    "theme": "light",
    "title": "Synthetic fixture quick",
    "description": "Bar chart of Value by Category. Highest: Atlas (42); lowest: Cinder (18).",
    "width": 366,
    "height": 420,
    "files": {
      "png": [],
      "svg": ".tmp/charts-fixture/quick/charts-fixture-quick.svg"
    },
    "markdown": "![Synthetic fixture quick](.tmp/charts-fixture/quick/charts-fixture-quick.svg)",
    "summary": "Bar chart of Value by Category. Highest: Atlas (42); lowest: Cinder (18). Data: 4 inline rows; 4 rows; fields: category (4 categories: Atlas, Borealis, Cinder\u2026); value (number 18\u201342, mean 29.50); note (empty).",
    "warnings": [
      {
        "level": "warning",
        "code": "MISSING_UNITS",
        "message": "The y axis \"value\" has no unit.",
        "path": "/encoding/y",
        "fix": "Set \"title\" with the unit, such as \"Value (\u20ack)\" or \"(%)\"."
      }
    ],
    "notes": [],
    "layout": {
      "width": 366,
      "height": 420,
      "texts": 12,
      "overlaps": [],
      "clipped": []
    },
    "figure": {
      "width": 366,
      "height": 420,
      "labels": 12,
      "problems": 0,
      "nodes": [
        {
          "id": 0,
          "kind": "label",
          "where": "axis x",
          "text": "Atlas",
          "box": [
            85.1,
            372.7,
            110.9,
            383.7
          ]
        },
        {
          "id": 1,
          "kind": "label",
          "where": "axis x",
          "text": "Borealis",
          "box": [
            149.2,
            372.7,
            190.8,
            383.7
          ]
        },
        {
          "id": 2,
          "kind": "label",
          "where": "axis x",
          "text": "Cinder",
          "box": [
            224.8,
            372.7,
            259.2,
            383.7
          ]
        },
        {
          "id": 3,
          "kind": "label",
          "where": "axis x",
          "text": "Delta",
          "box": [
            300.6,
            372.7,
            327.4,
            383.7
          ]
        },
        {
          "id": 4,
          "kind": "label",
          "where": "axis x",
          "text": "Category",
          "box": [
            180.4,
            392.9,
            232.6,
            404.9
          ]
        },
        {
          "id": 5,
          "kind": "label",
          "where": "axis y",
          "text": "0",
          "box": [
            47.6,
            360.7,
            54.5,
            371.7
          ]
        },
        {
          "id": 6,
          "kind": "label",
          "where": "axis y",
          "text": "10",
          "box": [
            43.1,
            289.6,
            54.5,
            300.6
          ]
        },
        {
          "id": 7,
          "kind": "label",
          "where": "axis y",
          "text": "20",
          "box": [
            40.9,
            218.5,
            54.5,
            229.5
          ]
        },
        {
          "id": 8,
          "kind": "label",
          "where": "axis y",
          "text": "30",
          "box": [
            40.8,
            147.4,
            54.5,
            158.4
          ]
        },
        {
          "id": 9,
          "kind": "label",
          "where": "axis y",
          "text": "40",
          "box": [
            40.5,
            76.3,
            54.5,
            87.3
          ]
        },
        {
          "id": 10,
          "kind": "label",
          "where": "axis y",
          "text": "Value",
          "box": [
            17.9,
            190.5,
            29.9,
            222.5
          ]
        },
        {
          "id": 11,
          "kind": "title",
          "where": "title",
          "text": "Synthetic fixture quick",
          "box": [
            17,
            16.2,
            191.9,
            32.2
          ]
        }
      ]
    },
    "ms": "<ms>",
    "spec": {
      "mark": "bar",
      "encoding": {
        "x": {
          "field": "category",
          "type": "nominal"
        },
        "y": {
          "field": "value",
          "type": "quantitative"
        }
      }
    },
    "trust": "untrusted"
  },
  "update": {
    "engine": "vega-lite",
    "theme": "light",
    "title": "Recorded update source",
    "description": "Bar chart of Revenue by Region. Highest: North (120); lowest: South (80).",
    "width": 720,
    "height": 420,
    "files": {
      "png": [],
      "svg": ".tmp/charts-fixture/update/update-source-ca6cd82ba4cc8fd6/update-source.svg"
    },
    "markdown": "![Recorded update source](.tmp/charts-fixture/update/update-source-ca6cd82ba4cc8fd6/update-source.svg)",
    "summary": "Bar chart of Revenue by Region. Highest: North (120); lowest: South (80). Data: 2 inline rows; 2 rows; fields: region (2 categories: North, South); revenue (number 80\u2013120, mean 100).",
    "warnings": [],
    "notes": [],
    "layout": {
      "width": 720,
      "height": 420,
      "texts": 12,
      "overlaps": [],
      "clipped": []
    },
    "figure": {
      "width": 720,
      "height": 420,
      "labels": 12,
      "problems": 0,
      "nodes": [
        {
          "id": 0,
          "kind": "label",
          "where": "axis x",
          "text": "North",
          "box": [
            210.9,
            372.7,
            240.1,
            383.7
          ]
        },
        {
          "id": 1,
          "kind": "label",
          "where": "axis x",
          "text": "South",
          "box": [
            529.4,
            372.7,
            559.6,
            383.7
          ]
        },
        {
          "id": 2,
          "kind": "label",
          "where": "axis x",
          "text": "Region",
          "box": [
            365.9,
            392.9,
            405.1,
            404.9
          ]
        },
        {
          "id": 3,
          "kind": "label",
          "where": "axis y",
          "text": "0",
          "box": [
            51.6,
            355.7,
            58.5,
            366.7
          ]
        },
        {
          "id": 4,
          "kind": "label",
          "where": "axis y",
          "text": "20",
          "box": [
            44.9,
            307.4,
            58.5,
            318.4
          ]
        },
        {
          "id": 5,
          "kind": "label",
          "where": "axis y",
          "text": "40",
          "box": [
            44.5,
            254,
            58.5,
            265
          ]
        },
        {
          "id": 6,
          "kind": "label",
          "where": "axis y",
          "text": "60",
          "box": [
            44.7,
            200.7,
            58.5,
            211.7
          ]
        },
        {
          "id": 7,
          "kind": "label",
          "where": "axis y",
          "text": "80",
          "box": [
            44.8,
            147.4,
            58.5,
            158.4
          ]
        },
        {
          "id": 8,
          "kind": "label",
          "where": "axis y",
          "text": "100",
          "box": [
            40.1,
            94,
            58.5,
            105
          ]
        },
        {
          "id": 9,
          "kind": "label",
          "where": "axis y",
          "text": "120",
          "box": [
            40.4,
            46.7,
            58.5,
            57.7
          ]
        },
        {
          "id": 10,
          "kind": "label",
          "where": "axis y",
          "text": "Revenue",
          "box": [
            17.5,
            181.7,
            29.5,
            231.3
          ]
        },
        {
          "id": 11,
          "kind": "title",
          "where": "title",
          "text": "Recorded update source",
          "box": [
            16.6,
            16.2,
            207,
            32.2
          ]
        }
      ]
    },
    "ms": "<ms>",
    "revision": "sha256:7e612e21b31b64a85907fcd63bf75ab365df48512cf687f426398e4d8329d330",
    "fingerprint": "sha256:81c213d298b017b2127751a71b9b41caac8ddfdb344dc907698ee95bf4825ca4",
    "source": {
      "input": "update",
      "kind": "recipe",
      "recipe": "bar",
      "engine": "vega-lite",
      "documentPath": "fixtures/update-source.chart.json"
    },
    "appearance": {
      "theme": "light",
      "base": "light",
      "hash": "sha256:86e338a35f4c7f25402538166dc6154fec26a36c2a2db6a52cf1efb2dcc23c0f",
      "overridden": false
    },
    "size": {
      "requested": {
        "target": "inline",
        "mode": "responsive",
        "width": 720,
        "height": 420
      },
      "actual": {
        "width": 720,
        "height": 420
      },
      "plot": {
        "x": 66,
        "y": 46,
        "width": 638,
        "height": 320
      },
      "floor": 11,
      "fontSizes": {
        "label": 11,
        "axisTitle": 12,
        "title": 16
      },
      "candidate": {
        "index": 0,
        "name": "as-designed"
      }
    },
    "interactions": {
      "requested": {},
      "resolved": {
        "tooltip": "auto",
        "legend": "static",
        "zoom": "none",
        "brush": "none"
      },
      "formats": {
        "svg": {
          "interactive": false,
          "view": "initial"
        }
      }
    },
    "adjustments": [],
    "diagnostics": [],
    "generation": {
      "directory": ".tmp/charts-fixture/update/update-source-ca6cd82ba4cc8fd6",
      "digest": "sha256:ca6cd82ba4cc8fd60b9adb490cd32d83f14ed659fc5dc38e767bb3e3c185f8c9",
      "reused": false
    },
    "update": {
      "from": {
        "documentPath": "fixtures/update-source.chart.json",
        "revision": "sha256:7e612e21b31b64a85907fcd63bf75ab365df48512cf687f426398e4d8329d330"
      },
      "to": {
        "revision": "sha256:7e612e21b31b64a85907fcd63bf75ab365df48512cf687f426398e4d8329d330"
      },
      "changed": [],
      "theme": {
        "resolved": false,
        "changed": false
      }
    },
    "trust": "untrusted"
  },
  "board": {
    "engine": "board",
    "theme": "light",
    "title": "Synthetic fixture board",
    "description": "Synthetic fixture board. A dashboard of 1 panels, from 4 rows. 0 KPI cards, 0 filters.",
    "width": 1200,
    "height": 464,
    "files": {
      "svg": ".tmp/charts-fixture/board/charts-fixture-board.svg",
      "png": ".tmp/charts-fixture/board/charts-fixture-board.png",
      "html": ".tmp/charts-fixture/board/charts-fixture-board.board.html",
      "board": ".tmp/charts-fixture/board/charts-fixture-board.board.json"
    },
    "markdown": "![Synthetic fixture board](.tmp/charts-fixture/board/charts-fixture-board.png)",
    "summary": "Synthetic fixture board. A dashboard of 1 panels, from 4 rows. 0 KPI cards, 0 filters.",
    "warnings": [],
    "issues": [],
    "panels": 1,
    "rows": 4,
    "ms": "<ms>",
    "trust": "untrusted"
  },
  "table": {
    "engine": "table",
    "theme": "light",
    "title": "Synthetic fixture table",
    "description": "Synthetic fixture table. A table of 4 rows and 2 columns.",
    "width": 203,
    "height": 201,
    "files": {
      "png": [],
      "svg": ".tmp/charts-fixture/table/charts-fixture-table.svg"
    },
    "markdown": "![Synthetic fixture table](.tmp/charts-fixture/table/charts-fixture-table.svg)",
    "summary": "Synthetic fixture table. A table of 4 rows and 2 columns.",
    "warnings": [],
    "notes": [],
    "layout": {
      "width": 203,
      "height": 201,
      "texts": 11,
      "overlaps": [],
      "clipped": []
    },
    "figure": {
      "width": 203,
      "height": 201,
      "labels": 11,
      "problems": 0,
      "nodes": [
        {
          "id": 0,
          "kind": "text",
          "where": "drawing",
          "text": "Synthetic fixture table",
          "box": [
            16,
            20.2,
            187,
            36.2
          ]
        },
        {
          "id": 1,
          "kind": "text",
          "where": "drawing",
          "text": "category",
          "box": [
            49.5,
            53.7,
            101.3,
            65.7
          ]
        },
        {
          "id": 2,
          "kind": "text",
          "where": "drawing",
          "text": "value",
          "box": [
            121.5,
            53.7,
            153,
            65.7
          ]
        },
        {
          "id": 3,
          "kind": "text",
          "where": "drawing",
          "text": "Atlas",
          "box": [
            49.5,
            81.7,
            77.7,
            93.7
          ]
        },
        {
          "id": 4,
          "kind": "text",
          "where": "drawing",
          "text": "42",
          "box": [
            121.5,
            81.7,
            136.6,
            93.7
          ]
        },
        {
          "id": 5,
          "kind": "text",
          "where": "drawing",
          "text": "Borealis",
          "box": [
            49.5,
            109.7,
            94.9,
            121.7
          ]
        },
        {
          "id": 6,
          "kind": "text",
          "where": "drawing",
          "text": "31",
          "box": [
            121.5,
            109.7,
            133.8,
            121.7
          ]
        },
        {
          "id": 7,
          "kind": "text",
          "where": "drawing",
          "text": "Cinder",
          "box": [
            49.5,
            137.7,
            87.1,
            149.7
          ]
        },
        {
          "id": 8,
          "kind": "text",
          "where": "drawing",
          "text": "18",
          "box": [
            121.5,
            137.7,
            133.8,
            149.7
          ]
        },
        {
          "id": 9,
          "kind": "text",
          "where": "drawing",
          "text": "Delta",
          "box": [
            49.5,
            165.7,
            78.7,
            177.7
          ]
        },
        {
          "id": 10,
          "kind": "text",
          "where": "drawing",
          "text": "27",
          "box": [
            121.5,
            165.7,
            135.6,
            177.7
          ]
        }
      ]
    },
    "ms": "<ms>",
    "trust": "untrusted"
  },
  "diagram": {
    "engine": "diagram",
    "theme": "light",
    "title": "Chart",
    "description": "Chart. A diagram: \u250c\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2510     \u250c\u2500\u2500\u2500\u2500\u2500\u2500\u2510.",
    "width": 250,
    "height": 119,
    "files": {
      "png": [],
      "svg": ".tmp/charts-fixture/diagram/charts-fixture-diagram.svg"
    },
    "markdown": "![Chart](.tmp/charts-fixture/diagram/charts-fixture-diagram.svg)",
    "summary": "Chart. A diagram: \u250c\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2510     \u250c\u2500\u2500\u2500\u2500\u2500\u2500\u2510.",
    "warnings": [],
    "notes": [],
    "layout": {
      "width": 250,
      "height": 119,
      "texts": 2,
      "overlaps": [],
      "clipped": []
    },
    "figure": {
      "width": 250,
      "height": 119,
      "labels": 2,
      "problems": 0,
      "nodes": [
        {
          "id": 0,
          "kind": "text",
          "where": "drawing",
          "text": "Start",
          "box": [
            56.5,
            48.6,
            85.6,
            61.6
          ]
        },
        {
          "id": 1,
          "kind": "text",
          "where": "drawing",
          "text": "Done",
          "box": [
            160.4,
            48.6,
            192.9,
            61.6
          ]
        }
      ]
    },
    "ms": "<ms>",
    "ascii": "\u250c\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2510     \u250c\u2500\u2500\u2500\u2500\u2500\u2500\u2510\n\u2502       \u2502     \u2502      \u2502\n\u2502 Start \u251c\u2500\u2500\u2500\u2500\u25ba\u2502 Done \u2502\n\u2502       \u2502     \u2502      \u2502\n\u2514\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2518     \u2514\u2500\u2500\u2500\u2500\u2500\u2500\u2518",
    "trust": "untrusted"
  },
  "theme_clear": {
    "cleared": false,
    "trust": "untrusted"
  }
} as const

export const EXPECTED_THEME_MAP_EVENTS = {
  "theme_sync": [
    {
      "kind": "map",
      "op": "delete",
      "key": "ses_charts_fixture",
      "had": false
    },
    {
      "kind": "map",
      "op": "set",
      "key": "ses_charts_fixture",
      "value": {
        "theme": {
          "axis": {
            "domain": true,
            "grid": true,
            "gridDash": [],
            "labelPadding": 6,
            "ticks": false
          },
          "colors": {
            "axis": "#9AA1A9",
            "background": "#FFFFFF",
            "categorical": [
              "#4477AA",
              "#EE6677",
              "#228833",
              "#CCBB44",
              "#66CCEE",
              "#AA3377",
              "#BBBBBB"
            ],
            "diverging": [
              "#2166AC",
              "#4393C3",
              "#92C5DE",
              "#D1E5F0",
              "#F7F7F7",
              "#FDDBC7",
              "#F4A582",
              "#D6604D",
              "#B2182B"
            ],
            "grid": "#E8EAED",
            "highlight": "#EE6677",
            "muted": "#59636E",
            "negative": "#CC3344",
            "neutral": "#9AA1A9",
            "positive": "#228833",
            "sequential": [
              "#DDE8F6",
              "#C6DAF0",
              "#AFC8E6",
              "#86ABD7",
              "#5E8DC6",
              "#3D6FAE",
              "#285389",
              "#183A63"
            ],
            "text": "#1F2328"
          },
          "description": "Calm and quiet on white; Paul Tol's colour-blind-safe palette. The default.",
          "font": {
            "family": "Inter",
            "files": [],
            "labelSize": 11,
            "mono": "JetBrains Mono",
            "size": 12,
            "subtitleSize": 12,
            "titleSize": 16,
            "titleWeight": 600
          },
          "layout": {
            "height": 320,
            "padding": 16,
            "step": 24,
            "width": 560
          },
          "legend": {
            "orient": "right"
          },
          "marks": {
            "cornerRadius": 2,
            "opacity": 1,
            "pointSize": 48,
            "strokeWidth": 2
          },
          "mode": "light",
          "name": "light"
        },
        "mode": "light",
        "revision": "sha256:fe404e18be66093be5fc2feacb6227f93855c35e25caac5a1b0875a95ddacca8"
      }
    }
  ],
  "theme_clear": [
    {
      "kind": "map",
      "op": "delete",
      "key": "ses_charts_fixture",
      "had": false
    }
  ]
} as const

export const EXPECTED_STATE_QUICK_TARGETS = [
  {
    "path": "outputs/charts/charts-fixture-state.svg",
    "action": "create",
    "bytes": 10440,
    "sha256": "sha256:b7f92e03d325ec8bfabce23c6b81a59892dfd2d004906cc197f0c378d885a2e6",
    "existing": null
  },
  {
    "path": "outputs/charts/charts-fixture-state.chart.json",
    "action": "create",
    "bytes": 1714,
    "sha256": "sha256:eee7252c4db5dfc7fa1e923711c9bfc1a1ec619a0a022e37bdbd2a6fa3e465bb",
    "existing": null
  }
] as const

export const EXPECTED_STATE_QUICK_DIRS = [
  "outputs/",
  "outputs/charts/"
] as const

export const EXPECTED_STATE_QUICK_COMMIT = {
  "engine": "vega-lite",
  "theme": "light",
  "title": "Synthetic fixture quick",
  "description": "Bar chart of Value by Category. Highest: Atlas (42); lowest: Cinder (18).",
  "width": 366,
  "height": 420,
  "files": {
    "png": [],
    "svg": "outputs/charts/charts-fixture-state.svg",
    "document": "outputs/charts/charts-fixture-state.chart.json"
  },
  "markdown": "![Synthetic fixture quick](outputs/charts/charts-fixture-state.svg)",
  "summary": "Bar chart of Value by Category. Highest: Atlas (42); lowest: Cinder (18). Data: 4 inline rows; 4 rows; fields: category (4 categories: Atlas, Borealis, Cinder\u2026); note (empty); value (number 18\u201342, mean 29.50).",
  "warnings": [
    {
      "level": "warning",
      "code": "MISSING_UNITS",
      "message": "The y axis \"value\" has no unit.",
      "path": "/document/chart/spec/encoding/y",
      "fix": "Set \"title\" with the unit, such as \"Value (\u20ack)\" or \"(%)\"."
    }
  ],
  "notes": [],
  "layout": {
    "width": 366,
    "height": 420,
    "texts": 12,
    "overlaps": [],
    "clipped": []
  },
  "figure": {
    "width": 366,
    "height": 420,
    "labels": 12,
    "problems": 0,
    "nodes": [
      {
        "id": 0,
        "kind": "label",
        "where": "axis x",
        "text": "Atlas",
        "box": [
          85.1,
          372.7,
          110.9,
          383.7
        ]
      },
      {
        "id": 1,
        "kind": "label",
        "where": "axis x",
        "text": "Borealis",
        "box": [
          149.2,
          372.7,
          190.8,
          383.7
        ]
      },
      {
        "id": 2,
        "kind": "label",
        "where": "axis x",
        "text": "Cinder",
        "box": [
          224.8,
          372.7,
          259.2,
          383.7
        ]
      },
      {
        "id": 3,
        "kind": "label",
        "where": "axis x",
        "text": "Delta",
        "box": [
          300.6,
          372.7,
          327.4,
          383.7
        ]
      },
      {
        "id": 4,
        "kind": "label",
        "where": "axis x",
        "text": "Category",
        "box": [
          180.4,
          392.9,
          232.6,
          404.9
        ]
      },
      {
        "id": 5,
        "kind": "label",
        "where": "axis y",
        "text": "0",
        "box": [
          47.6,
          360.7,
          54.5,
          371.7
        ]
      },
      {
        "id": 6,
        "kind": "label",
        "where": "axis y",
        "text": "10",
        "box": [
          43.1,
          289.6,
          54.5,
          300.6
        ]
      },
      {
        "id": 7,
        "kind": "label",
        "where": "axis y",
        "text": "20",
        "box": [
          40.9,
          218.5,
          54.5,
          229.5
        ]
      },
      {
        "id": 8,
        "kind": "label",
        "where": "axis y",
        "text": "30",
        "box": [
          40.8,
          147.4,
          54.5,
          158.4
        ]
      },
      {
        "id": 9,
        "kind": "label",
        "where": "axis y",
        "text": "40",
        "box": [
          40.5,
          76.3,
          54.5,
          87.3
        ]
      },
      {
        "id": 10,
        "kind": "label",
        "where": "axis y",
        "text": "Value",
        "box": [
          17.9,
          190.5,
          29.9,
          222.5
        ]
      },
      {
        "id": 11,
        "kind": "title",
        "where": "title",
        "text": "Synthetic fixture quick",
        "box": [
          17,
          16.2,
          191.9,
          32.2
        ]
      }
    ]
  },
  "ms": "<ms>",
  "revision": "sha256:0f78cc738398666293b5fa9fc4237770b4a89ba9854c8ca5d3033dc5b5e5472c",
  "fingerprint": "sha256:c02bb786e5a415a3780dd42ba1b44c60b4a8ad23ea0139cd22031f0c77b84e9a",
  "source": {
    "input": "legacy",
    "kind": "engine",
    "engine": "vega-lite"
  },
  "appearance": {
    "theme": "light",
    "base": "light",
    "hash": "sha256:86e338a35f4c7f25402538166dc6154fec26a36c2a2db6a52cf1efb2dcc23c0f",
    "overridden": false
  },
  "size": {
    "requested": {
      "mode": "native"
    },
    "actual": {
      "width": 366,
      "height": 420
    },
    "plot": {
      "x": 62,
      "y": 46,
      "width": 288,
      "height": 320
    }
  },
  "interactions": {
    "requested": {},
    "formats": {
      "svg": {
        "interactive": false,
        "view": "initial"
      }
    }
  },
  "adjustments": [],
  "diagnostics": [
    {
      "level": "warning",
      "code": "MISSING_UNITS",
      "message": "The y axis \"value\" has no unit.",
      "path": "/document/chart/spec/encoding/y",
      "fix": "Set \"title\" with the unit, such as \"Value (\u20ack)\" or \"(%)\"."
    }
  ],
  "trust": "untrusted"
} as const

export const EXPECTED_RESTART_UPDATE_TARGETS = [
  {
    "path": ".tmp/charts-fixture/restart-update/charts-fixture-restarted-cf3cc3e422deda80/charts-fixture-restarted.svg",
    "action": "create",
    "bytes": 10440,
    "sha256": "sha256:fda29fc90848b88ffd086ababf535c181189da4db569239d5df59dd8846b46f1",
    "existing": null
  },
  {
    "path": ".tmp/charts-fixture/restart-update/charts-fixture-restarted-cf3cc3e422deda80/charts-fixture-restarted.chart.json",
    "action": "create",
    "bytes": 1755,
    "sha256": "sha256:215ee68856ab2a10ee744a3f0758a6f37566bfa74203fc1f82321c8ada5f509f",
    "existing": null
  }
] as const

export const EXPECTED_RESTART_UPDATE_DIRS = [
  ".tmp/",
  ".tmp/charts-fixture/",
  ".tmp/charts-fixture/restart-update/",
  ".tmp/charts-fixture/restart-update/charts-fixture-restarted-cf3cc3e422deda80/"
] as const

export const EXPECTED_RESTART_UPDATE_COMMIT = {
  "engine": "vega-lite",
  "theme": "dark",
  "title": "Synthetic fixture quick",
  "description": "Bar chart of Value by Category. Highest: Atlas (42); lowest: Cinder (18).",
  "width": 366,
  "height": 420,
  "files": {
    "png": [],
    "svg": ".tmp/charts-fixture/restart-update/charts-fixture-restarted-cf3cc3e422deda80/charts-fixture-restarted.svg",
    "document": ".tmp/charts-fixture/restart-update/charts-fixture-restarted-cf3cc3e422deda80/charts-fixture-restarted.chart.json"
  },
  "markdown": "![Synthetic fixture quick](.tmp/charts-fixture/restart-update/charts-fixture-restarted-cf3cc3e422deda80/charts-fixture-restarted.svg)",
  "summary": "Bar chart of Value by Category. Highest: Atlas (42); lowest: Cinder (18). Data: 4 inline rows; 4 rows; fields: category (4 categories: Atlas, Borealis, Cinder\u2026); note (empty); value (number 18\u201342, mean 29.50).",
  "warnings": [
    {
      "level": "warning",
      "code": "MISSING_UNITS",
      "message": "The y axis \"value\" has no unit.",
      "path": "/document/chart/spec/encoding/y",
      "fix": "Set \"title\" with the unit, such as \"Value (\u20ack)\" or \"(%)\"."
    }
  ],
  "notes": [],
  "layout": {
    "width": 366,
    "height": 420,
    "texts": 12,
    "overlaps": [],
    "clipped": []
  },
  "figure": {
    "width": 366,
    "height": 420,
    "labels": 12,
    "problems": 0,
    "nodes": [
      {
        "id": 0,
        "kind": "label",
        "where": "axis x",
        "text": "Atlas",
        "box": [
          85.1,
          372.7,
          110.9,
          383.7
        ]
      },
      {
        "id": 1,
        "kind": "label",
        "where": "axis x",
        "text": "Borealis",
        "box": [
          149.2,
          372.7,
          190.8,
          383.7
        ]
      },
      {
        "id": 2,
        "kind": "label",
        "where": "axis x",
        "text": "Cinder",
        "box": [
          224.8,
          372.7,
          259.2,
          383.7
        ]
      },
      {
        "id": 3,
        "kind": "label",
        "where": "axis x",
        "text": "Delta",
        "box": [
          300.6,
          372.7,
          327.4,
          383.7
        ]
      },
      {
        "id": 4,
        "kind": "label",
        "where": "axis x",
        "text": "Category",
        "box": [
          180.4,
          392.9,
          232.6,
          404.9
        ]
      },
      {
        "id": 5,
        "kind": "label",
        "where": "axis y",
        "text": "0",
        "box": [
          47.6,
          360.7,
          54.5,
          371.7
        ]
      },
      {
        "id": 6,
        "kind": "label",
        "where": "axis y",
        "text": "10",
        "box": [
          43.1,
          289.6,
          54.5,
          300.6
        ]
      },
      {
        "id": 7,
        "kind": "label",
        "where": "axis y",
        "text": "20",
        "box": [
          40.9,
          218.5,
          54.5,
          229.5
        ]
      },
      {
        "id": 8,
        "kind": "label",
        "where": "axis y",
        "text": "30",
        "box": [
          40.8,
          147.4,
          54.5,
          158.4
        ]
      },
      {
        "id": 9,
        "kind": "label",
        "where": "axis y",
        "text": "40",
        "box": [
          40.5,
          76.3,
          54.5,
          87.3
        ]
      },
      {
        "id": 10,
        "kind": "label",
        "where": "axis y",
        "text": "Value",
        "box": [
          17.9,
          190.5,
          29.9,
          222.5
        ]
      },
      {
        "id": 11,
        "kind": "title",
        "where": "title",
        "text": "Synthetic fixture quick",
        "box": [
          17,
          16.2,
          191.9,
          32.2
        ]
      }
    ]
  },
  "ms": "<ms>",
  "revision": "sha256:a015a9be2e729f44ba46c5c43235522eae59aa9ab13ffa6dd2ec3f894095f6cb",
  "fingerprint": "sha256:12b8652e4abed39375eedb27c9d2de3661de0a49fbaa9d6732b90ef01be7f7c9",
  "source": {
    "input": "update",
    "kind": "engine",
    "engine": "vega-lite",
    "documentPath": "outputs/charts/charts-fixture-state.chart.json"
  },
  "appearance": {
    "theme": "dark",
    "base": "dark",
    "hash": "sha256:755e466c5c48059e7cb88284c96d552ebe71112f11d245515250be1b14d30f14",
    "overridden": false
  },
  "size": {
    "requested": {
      "mode": "native"
    },
    "actual": {
      "width": 366,
      "height": 420
    },
    "plot": {
      "x": 62,
      "y": 46,
      "width": 288,
      "height": 320
    }
  },
  "interactions": {
    "requested": {},
    "formats": {
      "svg": {
        "interactive": false,
        "view": "initial"
      }
    }
  },
  "adjustments": [],
  "diagnostics": [
    {
      "level": "warning",
      "code": "MISSING_UNITS",
      "message": "The y axis \"value\" has no unit.",
      "path": "/document/chart/spec/encoding/y",
      "fix": "Set \"title\" with the unit, such as \"Value (\u20ack)\" or \"(%)\"."
    }
  ],
  "generation": {
    "directory": ".tmp/charts-fixture/restart-update/charts-fixture-restarted-cf3cc3e422deda80",
    "digest": "sha256:cf3cc3e422deda8001ec133208e87205022faf2ed774b75415abb7d9c54dfa05",
    "reused": false
  },
  "update": {
    "from": {
      "documentPath": "outputs/charts/charts-fixture-state.chart.json",
      "revision": "sha256:0f78cc738398666293b5fa9fc4237770b4a89ba9854c8ca5d3033dc5b5e5472c"
    },
    "to": {
      "revision": "sha256:a015a9be2e729f44ba46c5c43235522eae59aa9ab13ffa6dd2ec3f894095f6cb",
      "documentPath": ".tmp/charts-fixture/restart-update/charts-fixture-restarted-cf3cc3e422deda80/charts-fixture-restarted.chart.json"
    },
    "changed": [
      "appearance.theme"
    ],
    "theme": {
      "resolved": true,
      "changed": true
    }
  },
  "trust": "untrusted"
} as const

function deepFreezeExpected<T>(value: T, seen = new WeakSet<object>()): T {
  if (typeof value === "object" && value !== null && !seen.has(value)) {
    seen.add(value)
    for (const child of Object.values(value as Record<string, unknown>)) deepFreezeExpected(child, seen)
    if (!Object.isFrozen(value)) Object.freeze(value)
  }
  return value
}

const expectedValues: unknown[] = [
  EXPECTED_REPLIES,
  EXPECTED_READ_TRACES,
  EXPECTED_ACTION_TARGETS,
  EXPECTED_ACTION_DIRS,
  EXPECTED_ACTION_CHANGES,
  EXPECTED_COMMIT_REPLIES,
  EXPECTED_THEME_MAP_EVENTS,
  EXPECTED_STATE_QUICK_TARGETS,
  EXPECTED_STATE_QUICK_DIRS,
  EXPECTED_STATE_QUICK_COMMIT,
  EXPECTED_RESTART_UPDATE_TARGETS,
  EXPECTED_RESTART_UPDATE_DIRS,
  EXPECTED_RESTART_UPDATE_COMMIT,
]
for (const value of expectedValues) deepFreezeExpected(value)
