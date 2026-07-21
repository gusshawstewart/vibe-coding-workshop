# Deploy the Port Dashboard & Custom Widget

One-time setup per Port org. Requires **Port admin** permissions for `upsert_plugin` and `upsert_dashboard_page`.

## 1. Upload the plugin

In Cursor Composer (with Port MCP authenticated):

> Upload the workshop comparison plugin to Port using MCP `upsert_plugin`:
> - identifier: `vibe-coding-comparison`
> - title: `Workshop Results Comparison`
> - description: `Compare Part A vs Part B workshop metrics from workshopMetric entities`
> - htmlPath: `dashboard/plugin/index.html`
> - params: `metricsBlueprint` (string, required) and `attendee` (string, optional)

Or paste this prompt:

```
Use upsert_plugin to register the workshop dashboard plugin:
- identifier: vibe-coding-comparison
- title: Workshop Results Comparison
- html from dashboard/plugin/index.html
- params: metricsBlueprint (string, required), attendee (string, optional)
```

Verify with `list_plugins` — `vibe-coding-comparison` should appear.

## 2. Create the dashboard page

In Cursor Composer:

> Create a Port dashboard page using MCP `upsert_dashboard_page`:
> - identifier: `vibe-coding-workshop`
> - title: `Vibe Coding Workshop`
> - description: `Compare Part A vs Part B agent metrics`
> - icon: `Dashboard`
> - visibility: `org`
> - One full-width custom widget using plugin `vibe-coding-comparison` with `metricsBlueprint` = `workshopMetric`

Reference payload for `upsert_dashboard_page`:

```json
{
  "identifier": "vibe-coding-workshop",
  "title": "Vibe Coding Workshop",
  "description": "Compare Part A vs Part B agent metrics",
  "icon": "Dashboard",
  "visibility": "org",
  "layout": [
    {
      "height": 600,
      "columns": [{ "id": "workshop-comparison", "size": 12 }]
    }
  ],
  "widgets": [
    {
      "id": "workshop-comparison",
      "type": "custom-widget",
      "pluginId": "vibe-coding-comparison",
      "title": "Results Comparison",
      "paramValues": {
        "metricsBlueprint": { "type": "string", "value": "workshopMetric" }
      }
    }
  ]
}
```

## 3. Open the dashboard

Navigate to the Port portal → sidebar → **Vibe Coding Workshop**.

The widget reads `workshopMetric` entities via the Port API (using the injected `PORT_TOKEN`).

## 4. Seed demo metrics (optional)

To populate the dashboard before attendees finish:

> Upsert two `workshopMetric` entities from `sample-results/part-a-example.json` and `sample-results/part-b-example.json`. Set `attendee` to `demo` and identifiers to `demo-part-a` and `demo-part-b`. Map `part` to A and B respectively.

## Local preview

For development without Port, use the local fallback:

```bash
open dashboard/index.html
```

This reads static JSON from `sample-results/` and does not require the plugin.

## Updating the plugin

After editing `dashboard/plugin/index.html`, re-run `upsert_plugin` with the same identifier to update in place.
