# Validation of the three-study update

## Passed

- `npm run check`: all nine combinations (representation, feedback and communication × conditions 1, 2 and 3).
- All active Vue templates compile without template errors.
- Exactly three initial instruction pages in each combination, correct task/break ordering, two representation confidence screens, eight game confidence screens, and communication only after round 1's confidence screen.
- Previous instruction navigation, revisit logging, duplicate-click guards and required explanations/replies.
- Practice/game start-on-green and end-on-yellow guidance, with diagonal neighbouring movement accepted.
- Eight rounds with exactly two judgment paths; independent path/option shuffling and recording of actual display positions and option orders.
- Objective scoring on all eight grids, both monochrome routes, invalid white/endpoint paths and all configured judgment path types.
- One free test and one free reread across the full game, later 0.5-point charges, no test-score award, cancelled tests remaining free, main-path preservation, and negative balances.
- Game submission validation recomputes scores and help charges; missing completion records and deliberately corrupted charges are rejected.
- Questionnaire required responses and Yes-description branches, multiline text preservation, uniform CSV/JSON columns and timing invariants.
- Independent image audit: all 16 cell centres in each of the three example PNGs and eight trial PNGs match their configured colour matrices (176 cells, zero mismatches).
- `npm run build:docs` completed; the included `docs` folder is the refreshed production build.

## Limits and notes

The tests exercise Vue component state/methods and compile templates, but are not a completed browser interaction or screenshot test. This execution environment had no usable browser binary; downloading one was blocked. Inspect the local previews, particularly the desktop/mobile layout, before recruiting.

Production compilation emitted Vue/Magpie CSS export warnings, the optional missing WebGazer warning, and bundle-size warnings. The build completed successfully. Eye tracking is not used by these studies. The environment also required a temporary Node network-interface fallback for the build; that environment-specific shim is not included in the project.

No results were submitted to the collection server, no repository was pushed, and no live site was published. The actual recipient photo was not supplied, so its slot remains empty. The communication message and new experience-question wording are editable drafts for review.

Source and deployment files are included; `node_modules`, temporary audit files and duplicate `dist` output are excluded from the delivery. Install dependencies with `npm ci` before serving or rebuilding.
