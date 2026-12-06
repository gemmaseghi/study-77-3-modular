# Modular Magpie path-scoring study

One Vue 2 / Magpie project, three instruction conditions, four primary study formats (12 links), and six additional norming links without examples. No instructor manipulation, practice, participant path drawing or demographic questions.

This is an editable starter, not a finished stimulus set. The latest uploaded project supplied the Magpie dependencies and server settings. Instruction wording, marked-path images, correct scores and the other player's message are deliberately placeholders for you to replace.

## Run and build

Use a supported Node LTS release (Node 22 or 24 recommended). In this folder, containing package.json:

```powershell
npm ci
npm run check
npm run serve
```

Open the local address reported by the server, followed by `/versions.html`.

```powershell
npm run build:docs
```

This builds the app into `dist` and copies the complete build into `docs`. GitHub Pages should publish from your branch's `/docs` folder. This uses branch deployment; no custom GitHub Actions workflow is supplied. Relative asset paths support changing the repository name. After every content change, rebuild and commit the updated source and `docs`.

A built `docs` preview is included. Do not double-click index.html to test the app; use `npm run serve`, a local HTTP server or GitHub Pages.

## Start editing

Read `EDITING-GUIDE.md`. The most important files are:

| File | Edit here |
| --- | --- |
| `src/content/conditions/condition1.js` | Condition 1: two instruction pages |
| `src/content/conditions/condition2.js` | Condition 2: two instruction pages |
| `src/content/conditions/condition3.js` | Condition 3: two instruction pages |
| `src/content/trials.js` | Ordered 22 trials, marked-path image names, actual total scores, safe/critical labels |
| `src/content/examples.js` | Three examples; never given score feedback |
| `src/content/settings.js` | Slider, examples introduction, summary, message, reply wording, collection switch |
| `src/content/questionnaire.js` | Question wording and dropdown/radio options |
| `src/config/studyFlows.js` | Order of reusable study blocks and questionnaire branches |
| `src/magpie.config.js` | Magpie experiment ID, server, completion URL and email |
| `public/images/` | Your pictures |
| `public/versions.html` | All preview, direct-link and Prolific links |

## Draft and collection modes

Bare links are previews. `preview=1` always disables submission, including if `mode=prolific` is also present. The top banner and placeholder notices appear only in preview.

Live collection is initially disabled. Finish the required materials, mark their records `ready: true`, verify server settings, set `collectionEnabled = true`, rebuild and test. Live links check the selected study's material records and load its required images before starting. Missing scores cannot silently become zero.

The inherited destination is experiment **85** at `https://magpie-cogsciprag.fly.dev`, with the inherited Prolific completion code **CMIC5MD0**. No real results were sent while developing this starter. Verify/change these settings before collecting a new study.

## Data

Each prediction, feedback view, slider, message action, reply, rules summary and questionnaire page is logged. Metadata identifies condition, study format, examples setting, code/content revision and session. Final questionnaire rows contain individual answer columns and a JSON snapshot. Multiline response fields are stored on one line; their `*_original_json` fields preserve the original line breaks. Every exported row has the same keys.

Preview completion offers JSON and CSV downloads. Browser timing uses `performance.now()` after Vue's DOM update; visible duration is logged separately. It is not a calibrated physical screen-onset measure. Responses are kept in memory until final Magpie submission; a refresh does not resume a session.

## Tests

`npm run check` tests all 18 configurations with both yes/no follow-up branches, required responses, zero/negative inputs, the -5 to +5 dropdown range, duplicate-click guards, questionnaire branching, timing and uniform export columns. It does not submit data to the server.

See `VALIDATION.md` for the checks performed on this delivery.
