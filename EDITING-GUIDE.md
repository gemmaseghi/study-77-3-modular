# Editing the three maze studies

## Files you will normally edit

| File | Purpose |
| --- | --- |
| `src/content/settings.js` | Welcome photo/name, common rules, task instructions, break text, confidence prompt, communication message/reply prompt |
| `src/content/conditions/condition1.js` | Uncertainty rule wording |
| `src/content/conditions/condition2.js` | Omission rule wording (no additional colour restriction) |
| `src/content/conditions/condition3.js` | False-belief rule wording |
| `src/content/examples.js` | Three examples and their image/matrix definitions |
| `src/content/trials.js` | Eight real-game images and matching colour matrices |
| `src/content/forcedChoice.js` | Two marked paths for each of the same eight grids |
| `src/content/questionnaire.js` | Questions and answer options |
| `src/config/studyFlows.js` | Screen order and randomization |
| `src/gameRules.js` | Objective scoring and help cost |
| `src/magpie.config.js` | Collection server, experiment ID and completion URL |

## Welcome photo

Put the real photo in `public/images/instructions/`, for example `marie.jpg`. In `settings.js`, edit:

```js
export const recipient = {
  name: 'Marie',
  image: 'images/instructions/marie.jpg',
  imageAlt: 'Marie, the person you will explain the game to'
};
```

Do not include `public/` in image URLs. An empty image string hides the photo. The welcome portrait is limited to 240 px wide; rules illustrations remain 550 px wide, constrained by the screen width. No photo has been invented or substituted.

## Instructions and breaks

Every condition now has exactly three initial screens: welcome, rules, tasks. The former game-introduction text has been incorporated into the rules screen. The numbered-grid illustration appears below the rules. Previous is available on pages 2 and 3.

In each condition file, `conditionSpecificRules` is used by representation. `gameConditionSpecificRules` is shared by feedback and communication. For conditions 2 and 3 it initially references the representation rule, but you can replace it with a separate string/array. Condition 1 has a separate game version saying participants *begin* without knowing the mapping, because they may subsequently learn from feedback.

In `settings.js`, `taskInstructions` is representation-only; `gameTaskInstructions` is shared by the two game studies. `breaks` contains the transition-screen text. The representation break after judgments precedes the retained final confidence slider, then the questionnaire. `representationConfidenceEnabled = true` keeps both representation sliders.

The reread help currently repeats the participant's own condition-specific rules; it does not reveal the objectively correct mapping. Change `rulesSummary` in `src/content/index.js` if you want a different summary.

## Grids and the judgment pairs

`trials.js` follows the uploaded PNGs in `public/images/trials/`, not earlier screenshots in chat. Both scoring and clickable overlays use its colour matrices. If you replace an image, update its matrix too. The judgments reference those same images and copy the matching matrices.

| Round | Path types before position randomization |
| --- | --- |
| 1 | White, orange |
| 2 | Blue, orange |
| 3 | Split/disconnected, blue |
| 4 | Missing yellow endpoint, mixed |
| 5 | Blue, orange |
| 6 | Orange, white |
| 7 | Mixed, blue |
| 8 | Blue, orange |

The supplied routes instantiate your proposed pairs and remain editable. Coordinates are zero-based `[row, column]`, with `[0, 0]` at top left. The split path currently marks the disconnected green/yellow endpoints only. You can replace it with longer disconnected segments by editing its `cells`. White and missing-endpoint paths are deliberately invalid.

Path positions are shuffled independently for each round. Each dropdown's three options are independently shuffled once when the session plan is created, then remain stable. The eight rounds themselves stay in order because the round number matters. Desktop shows two grids side by side; narrow screens stack them.

Displayed answer labels are `1 point`, `0 points`, and `I don’t know`. Internal answer codes remain `correct`, `incorrect`, and `dont_know` for compatibility with existing analysis. A judgment does not award points or provide feedback.

## Practice path constraints

In all three studies, examples reject a first click anywhere except green. A submission must end on yellow and include an explanation. The participant sees a specific message if a start/end requirement is missed. After reaching yellow, reset is required to change the path. Diagonal adjacent movement is allowed. White/wrong-colour selections are not corrected in practice, and no correctness or points feedback is given there.

## Game scoring and help

`gameRules` in `src/gameRules.js` sets orange for odd rounds, blue for even rounds, correct = 1, incorrect = 0, and paid help = 0.5. A scored path must start green, end yellow, be continuous and avoid white and the disallowed colour. There is no shortest-path requirement or extra repeated-cell rule.

- One free test and one free reread are available **across the whole game**, not per round.
- A test is charged when valid endpoint selections are submitted for testing. Opening or cancelling test mode does not consume a token. Tests do not earn points or end the round.
- The main path is preserved while a separate test path is edited.
- Rereading is charged when the rules summary opens. Closing it is free; opening it again counts as another use.
- Each later use costs 0.5 points; the balance can be negative.
- A scored submission is awarded at most once. Feedback appears before the next confidence screen.

The help controls sit to the left/right of the grid on desktop and below it on narrow screens. Confidence starts at 50 for the first game round and carries the preceding rating forward thereafter.

## Communication and questionnaire

Edit `communication` in `settings.js` to replace the draft awareness-raising message. The message screen appears after round 1's feedback and confidence slider, before round 2. A nonempty typed reply is required. The message and reply are logged; nothing is sent to another person.

Representation retains its two questionnaire pages. Game studies use three:

1. Unexpected/peculiar experience: Yes/No, then a required description if Yes. Suspected missing/different rule: Yes/No, then a required description if Yes.
2. Basic rules, including movement.
3. Allowed colours on odd/even rounds.

Experience questions precede the parity questions so the latter do not supply the subject of the earlier report. The representation retrospective item is not repeated in the game questionnaire. Text entry retains the project's paste/drop restriction.

## Data and timing

Every row includes study, condition, session, revision, step and applicable round metadata. Key records:

| `trial_type` | Main content |
| --- | --- |
| `instruction_page`, `instruction_page_revisit`, `instruction_navigation` | Instructions, images, forward/back navigation |
| `path_example` | Selected path, colours, click/reset actions, explanation |
| `rules_summary` | Typed rules summary |
| `path_judgments` | Two responses, stable path IDs, actual left/right positions, each option order and label |
| `break_screen` | Transition text and reading time |
| `game_action` | Accepted/rejected clicks, resets, test opening/cancellation, help closing |
| `help_use` | Type, free/paid status, cost, use number, balance before/after; tested path/result or reread text |
| `game_submission` | Final path, awarded points, correctness, failure reasons, balance before/after |
| `game_round` | Feedback viewing time, whole-round time and final balance |
| `confidence_response` | Value, initial/previous value, occasion, slider-only response time |
| `player_reply` | Shown message and typed reply |
| `questionnaire_page`, `questionnaire` | Responses, question/option snapshots, page timing |

`game_submission.response_rt_ms` is the duration of the current selection phase, which restarts after help. `round_elapsed_ms` includes the elapsed time since entering the round, including help. `game_round.total_round_rt_ms` additionally includes feedback viewing. Phase-timing rows allow selection/help/feedback time to be separated. Visible duration is also logged. These are browser timings, not calibrated physical display-onset measures.

Multiline text is normalized for CSV; `*_original_json` fields preserve the original line breaks. Existing IDs such as `odd_trial_cells` remain unchanged even though the displayed text says rounds. Use `study` and the revision fields to distinguish this structure from previous pilots.

## Running and deployment

Run `npm run check`, then `npm run serve` and inspect `/versions.html`. After editing, run `npm run build:docs` and commit the source plus refreshed `docs` to your own repository. The landing page includes all nine preview and collection links. Preview does not submit. Collection remains enabled as in the supplied project; its inherited server settings are unchanged. The uploaded project has not been pushed or published on your behalf.
