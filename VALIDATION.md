# Validation of this delivery

- Component/data checks passed for all 18 configurations (12 main + 6 without examples), each with yes and no follow-up branches.
- Eight end-to-end runs of the production app in headless Chromium covered all four formats, both norming formats without examples, and full-experiment condition branching.
- Counts verified: 22 predictions and 23 sliders in full formats; 8 feedback screens in communication; 22 feedback screens in full-feedback; 3 explanatory examples only where enabled.
- Required scores, explanations, summaries and replies; whitespace-only replies blocked; zero and negative values accepted.
- Questionnaire: separate endpoints/white controls; values -5 through +5 including zero; four retrospective options; appropriate before-message versus before-mixed-path anchors.
- A further browser run used in-memory test scores to verify real zero-score feedback, required replies and negative message evaluation with a required explanation. These test scores were not inserted into the delivered content.
- Real Magpie HTTP submission was tested against a LOCAL mock endpoint only. Its JSON payload was an array with the same keys in every row.
- Browser CSV export was parsed back with Python: 237 rows and 91 columns, no accidental extra rows, original multiline responses recovered exactly from JSON companion columns.
- Preview mode made no remote server submissions. Invalid links and unfinished live links displayed a setup error.
- The production build and docs copy succeeded. Existing Magpie dependencies emit optional-module/CSS/performance warnings; the app's tested paths ran without JavaScript errors.
- The questionnaire layout was visually inspected from a browser screenshot.

No actual participant data was submitted to the remote Magpie server. Remote experiment permissions, server acceptance and Prolific completion must be verified with your own final configured test before recruitment.

The scaffold contains placeholders, not approved instructions, stimulus grids or scoring values. Runtime material checks prevent collecting live data with unfinished required content. Browser timings use performance.now after Vue DOM updates; they are not calibrated physical onset measurements.
