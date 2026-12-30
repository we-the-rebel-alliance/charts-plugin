# Automations

Charts declares four snapshot sources (`charts.state`, `charts.themes`, `charts.catalogue` and `charts.capabilities`) and no events source, so it has no cursor and no generated timer recipe. An automation refreshes a state read or a chart by calling one of the plugin's methods; the automation owns the cadence and Charts owns the drawing.

A nightly rerender from a workspace file, published in a new generation folder for each data revision:

```ts
// In an OpenCode automation, one turn a day:
const document = {
  version: 1,
  title: "Revenue by region",
  chart: {
    kind: "recipe",
    recipe: "bar",
    data: { path: "data/revenue.csv" },
    bindings: { category: "region", value: "revenue_eur" },
    options: { aggregate: "sum" },
  },
}
const checked = await tools.charts.validate({ document })
if (checked.valid) {
  const plan = await tools.charts.plan_quick({ document })
  await tools.charts.quick({ planId: plan.planId })
}
```

- A new chart is `tools.charts.plan_render`/`render` or `plan_quick`/`quick`; a saved chart whose data changed is a new
  document, and one whose presentation changed is `plan_update`/`update`.
- `tools.charts.recommend` answers which chart fits a question, and `tools.charts.catalogue` hands out a working call.
- Charts writes local files only: schedule it when the reader wants the file, and keep the output folder inside the
  workspace.
- `access: "read-only"` lets the plans run but makes every commit fail cleanly; use `ask-changes` or `all` for a
  scheduled writer, or have the automation ask the person to confirm.

OpenCode automations are the scheduler. Do not add a cron job or a systemd timer in this repository.
