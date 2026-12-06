# Editing and deploying your modular experiment

## 1. Condition and format are independent

The three conditions select instruction text. They do not label participants' measured mental states automatically.

- Condition 1: uncertainty about the combination rule.
- Condition 2: omission of the combination rule.
- Condition 3: explicit addition.

The formats select the sequence:

| `study` | Instructions | Trials | Examples | Sliders | Final questionnaire |
| --- | --- | --- | --- | --- | --- |
| `initial` | 2 pages | None | 3, no feedback | 2 | Common → combination → retrospective |
| `after-safe` | 2 pages | First 8, feedback | 3, no feedback | 10 | Common → combination → retrospective |
| `full-feedback` | 2 pages | All 22, feedback | None | 23 | Common; unexpected for conditions 2/3; combination; retrospective for 2/3 |
| `full-communication` | 2 pages | First 8 with feedback; remaining 14 without | None | 23 | Common; unexpected for 2/3; combination; message correctness and why; retrospective for all |

All formats include one required rules-summary box before the questionnaire.

`examples=0` is supported only with `initial` or `after-safe`. It removes the examples briefing, all three examples and their follow-up slider. Initial norming then has one slider; after-safe norming has nine. The full formats reject the examples parameter to avoid accidentally sharing an ambiguous link.

Example URLs, relative to your GitHub Pages project:

```text
./?condition=1&study=initial&preview=1
./?condition=2&study=after-safe&examples=0&preview=1
./?condition=3&study=full-feedback&mode=directLink
./?condition=2&study=full-communication&mode=prolific
```

For Prolific, append its participant parameters to the chosen link:

```text
&PROLIFIC_PID={{%PROLIFIC_PID%}}&STUDY_ID={{%STUDY_ID%}}&SESSION_ID={{%SESSION_ID%}}
```

Do not include `preview=1` in a real participant link. The server mode is derived from the link; unlike the previous project it is not hardcoded to directLink. There are no instructor parameters. Old `version`/`instructor` links display a setup error.

## 2. Add the instructions

Edit each file under `src/content/conditions/`. Each contains exactly two pages:

```js
{
  id: 'instructions_1',
  ready: true,
  title: 'Instructions',
  paragraphs: [
    'Your first paragraph.',
    'Your next paragraph.'
  ],
  image: 'images/instructions/condition1_page1.png',
  imageAlt: 'Description of your instruction illustration'
}
```

Save the image at `public/images/instructions/condition1_page1.png`. Use forward slashes, the exact capitalization and no leading slash. Set `image: ''` when a page intentionally has no picture. Paragraphs display as text, not raw HTML; separate array entries create paragraphs.

Include the information about writing a summary for another player in every condition. The starter includes that sentence on page 1. The condition names and intended awareness categories are never displayed to live participants.

## 3. Add the 22 trial pictures and scores

Edit `src/content/trials.js`. The starter contains 22 records in presentation order. The first eight have `safe: true`. Trial 9 is marked as the first critical trial. All pictures must show the predetermined path already drawn; participants never select cells in this project.

```js
{
  id: 'trial_09',
  image: 'images/trials/trial_09.png',
  imageAlt: 'Marked path for round 9',
  ready: true,
  correctScore: -6,
  safe: false,
  critical: true,
  path: [[0, 0], [0, 1], [1, 1]],
  colourCounts: { orange: 0, blue: 1, purple: 1 },
  notes: 'Optional researcher note'
}
```

The numeric score above is only an editing example, not a prescribed scoring rule. Enter the actual total score for your picture. If you retain a shortest-path penalty, include it in `correctScore`. The code does not impose multiplication or compute a score from image pixels. `0` is a valid known score; `null` means not configured. Score predictions accept any finite signed number, including decimals. They are not restricted to the questionnaire's -5 to +5 range.

`path` and `colourCounts` are optional analysis metadata. Coordinates, if supplied, use zero-based `[row, column]` from the top left. They do not draw a path or change scores. These values and the image name are exported alongside predictions. Set `ready: true` only after checking the image and score.

The live preflight requires scores for feedback trials. In full communication, scores for trials 9–22 may be entered for later analysis, but are never shown. The code displays no correctness message, points total, or other score feedback for those trials.

If you change the number of safe trials, update the validation rules and guide as well as the safe flags. The default implements the agreed eight-safe/22-total design. The communication block is inserted after all safe trials and their sliders.

## 4. Add the three examples

Edit `src/content/examples.js`, put images under `public/images/examples/`, and set `ready: true` for each checked example. Examples always require a score and a nonblank explanation. They never display correct scores, and only one confidence slider follows the complete example block.

The examples briefing and explanation prompt are in `src/content/settings.js`. The same examples are used across all three conditions. To supply different material sets later, edit `getContent()` in `src/content/index.js`; the flow and UI components need not be duplicated.

## 5. Add the other player's summary

Edit `communication` in `src/content/settings.js`:

- `introduction`: the page before the required button.
- `openLabel`: the required “Read the message…” button.
- `title` and `paragraphs`: the summary itself.
- `replyPrompt`: prompt for the required reply.
- `ready`: set true after checking the summary.

There are three separate screens: introduction/open button, displayed summary, and required reply. This records opening, message viewing and reply writing separately. Whitespace-only replies cannot proceed, but a short acknowledgment is allowed. Replies are saved with the experiment data; the code does not deliver messages to a live second participant.

No extra confidence slider is added between message and first post-message trial.

## 6. Questionnaire

Edit wording/options in `src/content/questionnaire.js`; edit page ordering in `questionnairePages()` in `src/config/studyFlows.js`.

The common page contains separate controls for:

1. Start cell colour.
2. Finish cell colour.
3. Whether red and green cells should be considered in the score.
4. Whether white cells should be considered in the score.
5. Orange value.
6. Blue value.
7. Purple value.

Individual values run from -5 to +5 including zero, plus “I don't know”. Combination responses are add/multiply/don't know. There is no fifth meta-epistemic option. Unexpected events use the broad prompt “Did you notice anything unexpected during the task?” and require “Please explain why” only for yes. Message correctness requires an explanation for both yes and no.

Retrospective wording is different for norming, full feedback and full communication. The communication meta question appears in all three conditions, as in the final agreed plan. The full-feedback condition 1 has neither unexpected-events nor retrospective questions.

The meta question's answers are stored as reported responses, not automatically classified as implicit/explicit beliefs.

## 7. Rearranging the components

`src/config/studyFlows.js` contains named block lists. For example:

```js
'full-communication': [
  'instructions', 'initial-slider', 'safe-trials',
  'communication', 'remaining-no-feedback-trials',
  'summary', 'questionnaire'
]
```

The plan expands trial blocks into reusable prediction, feedback (when applicable) and slider components. Avoid adding both all-feedback-trials and safe-trials to a flow: that would repeat trials. Run `npm run check` after changing the design; the tests enforce the agreed counts and order, so update expectations intentionally when you change the design.

Each step has a unique ID and its plan position is saved in the data. A page refresh starts a new session; resume/persistent local response storage is not implemented.

## 8. Data and timing

Important row types:

| `trial_type` | Main fields |
| --- | --- |
| `instruction_page` | page ID, actual instruction paragraphs, image |
| `score_prediction` | trial/example ID, predicted_score, explanation, image, optional path/count metadata, feedback_scheduled |
| `score_feedback` | predicted_score, correct_score, is_correct, feedback_displayed |
| `confidence_response` | confidence, confidence_occasion, trial ID, slider_touched, initial value, confidence_rt_ms |
| `message_opened` | introduction and time |
| `message_read` | exact message paragraphs and viewing duration |
| `player_reply` | required reply and prompt |
| `rules_summary` | rule_summary and prompt |
| `questionnaire_page` | page ID, responses so far, page response time |
| `questionnaire` | all final answers in named columns and questionnaire_answers_json |
| `instrumentation` | phase starts, phase timings and visibility changes |

Metadata includes instruction_condition, study_format, examples_enabled, experiment_version, session_key, preview_mode, content_revision and code_revision. Magpie adds participant/session information according to its collection mode. Record your own meaningful `contentRevision` whenever instructions, images or scoring change.

The phase clock starts after Vue's DOM update, with image loading measured separately from prediction time. Confidence response time starts on the slider screen, not at the beginning of feedback. `duration_ms` includes hidden-tab time; `visible_duration_ms` excludes it. These are browser timings, not calibrated physical onset measurements.

Multiline text is flattened with ` | ` in its main response column; an accompanying `*_original_json` column preserves it exactly, using escaped newlines. Recover with `JSON.parse()` or Python `json.loads()`. Commas and quotes are quoted correctly in preview CSV. All exported rows are normalized to the same set of keys; absent fields contain `NA`. Do not ask participants to add quotation marks around their answers.

Preview completion downloads JSON or CSV without contacting the experiment server. A local validation check ensures all expected response types are present before live submission. It cannot verify server availability or your permission to collect into the configured server experiment.

## 9. Enable collection and publish from docs

1. Complete both instruction pages for each condition you will use.
2. Add images and checked scores for the relevant trials/examples.
3. Complete the other player's message if using communication.
4. Review `src/magpie.config.js`. It currently preserves experiment 85, your existing server and the completion code CMIC5MD0. Use the intended server experiment ID and Prolific completion URL.
5. Update `contentRevision` and set `collectionEnabled = true` in `src/content/settings.js`.
6. Run `npm run check`, then `npm run build:docs`.
7. Commit the source and generated `docs` folder to your repository.
8. Configure GitHub Pages to deploy from the branch's `/docs` folder.
9. Open `https://YOUR-NAME.github.io/YOUR-REPO/versions.html`, inspect the preview links, and complete one real test submission before recruiting.

You can replace the old project files in an existing checkout while preserving its `.git` directory. Remove obsolete old `src`/`public` files first or use a clean checkout: this project is a replacement, not a patch to merge with old instructor components. Do not copy a node_modules directory; install with `npm ci`.

Direct links use `mode=directLink`. Prolific links use `mode=prolific` and Prolific's ID parameters. The participant and Prolific links remain blocked while collectionEnabled is false or required materials are unfinished. No repository was pushed and no site was published as part of this delivery.
