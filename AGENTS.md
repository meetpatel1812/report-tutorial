<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Tour content lives in the link itself (encoded `d` search param on /tour), no backend; /tour page must keep a transparent background for Power BI HTML viewer overlays.
- Render /tour navigation as native anchors with a one-based step search parameter, not client state, so embedded tours work when JavaScript is blocked; keep interactive callbacks only for the builder preview.
- Store optional per-step geometry and highlights as viewport percentages and fonts as pixels in the encoded tour; share static rendering with the builder so published tours need no JavaScript and legacy links retain default styling.
- Keep the builder drawing canvas at a fixed aspect ratio with contained, centered report screenshots so uploaded guides are never stretched; retain viewport-relative geometry on the published overlay.
- Keep project/page workspace state in a React provider above the route outlet for this session-only showcase; do not use browser storage or connect spreadsheets until requested.
- Keep project and page types plus immutable tutorial updates in src/lib/projects.ts so future persistence can reuse the same report/page relationships.
- Reuse TutorialBuilder for both standalone and page-specific editing; /tour remains independent of workspace state and uses only its encoded link.
