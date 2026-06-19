# Rec League Scorigami

An interactive heat-map chart of every final score your rec league has ever
produced — winning score on the X-axis, losing score on the Y-axis, color
intensity = how often that score has happened. Click a cell to see every
game that ended that way.

## Where files go in your project

You said your project doesn't use a `src` folder and your data already
lives at `data/games.json` — these files are laid out to match that exactly.
Drop them straight into your existing Next.js App Router project (overwrite
`app/page.tsx`, `app/layout.tsx`, `app/globals.css` if you already have
versions you want to keep merge logic from):

```
app/
  layout.tsx
  page.tsx
  globals.css
components/
  FilterBar.tsx
  ScorigamiChart.tsx
  GameModal.tsx
lib/
  types.ts
  scorigami.ts
data/
  games.json        <- your real data file already lives here
```

`tailwind.config.js`, `postcss.config.js`, `tsconfig.json`, `next.config.js`,
and `package.json` are included so the project runs standalone — if your
project already has these, just make sure:

- `tailwind.config.js` content globs include `app`, `components`, `lib`
- `tsconfig.json` has `"@/*": ["./*"]` in `compilerOptions.paths` (used for
  imports like `@/lib/scorigami`)
- `resolveJsonModule: true` is set so `data/games.json` can be imported
  directly as a typed module

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## How the data flows

1. **`lib/types.ts`** — the `Game` shape (matches your schema exactly), plus
   `FilterState` and the list of divisions excluded by default (`Premier`).
2. **`lib/scorigami.ts`** — pure functions, no React:
   - `toScoredGame(game)` computes `winning_score`, `losing_score`, and
     `score_key` exactly as specified:
     ```
     winning_score = max(home_score, away_score)
     losing_score  = min(home_score, away_score)
     score_key     = `${winning_score}-${losing_score}`
     ```
     Only games with `status === "Final"` and numeric scores are scored;
     postponed/cancelled/scheduled games are skipped.
   - `applyFilters(games, filters)` applies region/division/season/year
     filters. When the division filter is `"All"`, `Premier` is excluded —
     matching the "recreational divisions by default" requirement. Selecting
     `Premier` explicitly in the dropdown shows it.
   - `buildScorigamiData(games)` aggregates filtered games into a
     `Map<score_key, cell>`, where each cell holds its count and the full
     list of games for that score (used by the modal).
3. **`components/FilterBar.tsx`** — region/division/season/year dropdowns,
   all driven by `FilterState`. Includes a "Reset filters" button.
4. **`components/ScorigamiChart.tsx`** — renders the grid. Winning score
   along the top (X-axis), losing score down the side (Y-axis, descending
   so 0 sits at the bottom). Cells where `losing > winning` are physically
   impossible in baseball and are rendered as blank/disabled. Color
   intensity scales with `count / maxCount` (a `sqrt` curve is used so
   low-frequency cells stay visible even when one score dominates).
5. **`components/GameModal.tsx`** — bottom sheet on mobile / centered modal
   on desktop, listing every game for the clicked score with date, season,
   region, division, and field.
6. **`app/page.tsx`** — wires it all together with `useState`/`useMemo`; no
   server calls, everything is computed client-side from the JSON file.

## Customizing

- **Add/remove a default-excluded division**: edit
  `DEFAULT_EXCLUDED_DIVISIONS` in `lib/types.ts`.
- **Change what counts as a countable game**: edit `isFinalWithScore` in
  `lib/scorigami.ts` (e.g. if you want to include forfeits with a status
  other than `"Final"`).
- **Change the color scale**: edit `cellStyle()` in
  `components/ScorigamiChart.tsx`.
- **Add a filter** (e.g. team): add the field to `FilterState` in
  `lib/types.ts`, branch on it in `applyFilters`, and add a `<Select>` in
  `FilterBar.tsx`.

## Sample data

`data/games.json` in this bundle is a generated sample (1,296 games across
4 regions, 4 divisions, 3 seasons, 3 years) so you can see the heat map
populated immediately. Swap it for your real file — the shape matches
exactly, so no code changes are needed.
