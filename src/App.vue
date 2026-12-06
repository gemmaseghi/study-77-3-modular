<template>
  <main>
    <section v-if="fatalErrors.length" class="setup" role="alert">
      <h1>Experiment setup required</h1>
      <p>This link cannot start yet.</p>
      <ul>
        <li v-for="(e, i) in fatalErrors" :key="i">{{ e }}</li>
      </ul>
      <a href="versions.html">View version links</a>
    </section>
    <section v-else-if="checking" class="setup" role="status">
      Checking experiment images…
    </section>
    <template v-else>
      <aside v-if="session.preview" class="preview-banner">
        Preview · condition {{ session.condition }} · {{ session.study }} ·
        {{ session.examplesEnabled ? 'with examples' : 'without examples' }} ·
        no server submission
        <details v-if="issues.length">
          <summary>{{ issues.length }} material checks remain</summary>
          <ul>
            <li v-for="(issue, i) in issues" :key="i">{{ issue }}</li>
          </ul>
        </details>
      </aside>
      <Experiment title="Path scoring study" :validate-submission="validate">
        <component
          v-for="step in plan"
          :key="step.id"
          :is="componentFor(step.kind)"
          :step="step"
        />
        <EndScreen />
      </Experiment>
    </template>
  </main>
</template>
<script>
import { session } from './config/sessionConfig';
import { makePlan } from './config/studyFlows';
import { materialIssues, validateSubmission } from './config/validation';
import { getContent } from './content';
import { collectionEnabled } from './content/settings';
import InstructionPage from './components/InstructionPage.vue';
import Briefing from './components/Briefing.vue';
import ScorePrediction from './components/ScorePrediction.vue';
import ScoreFeedback from './components/ScoreFeedback.vue';
import ConfidenceSlider from './components/ConfidenceSlider.vue';
import Communication from './components/Communication.vue';
import RulesSummary from './components/RulesSummary.vue';
import Questionnaire from './components/Questionnaire.vue';
import EndScreen from './components/EndScreen.vue';
export default {
  name: 'App',
  components: {
    InstructionPage,
    Briefing,
    ScorePrediction,
    ScoreFeedback,
    ConfidenceSlider,
    Communication,
    RulesSummary,
    Questionnaire,
    EndScreen
  },
  data() {
    const errors = [...session.errors];
    const content = errors.length ? null : getContent(session.condition);
    const plan = content ? makePlan(session, content) : [];
    const issues = content ? materialIssues(session, content, plan) : [];
    if (!session.preview) {
      if (!collectionEnabled)
        errors.push(
          'Collection is disabled. Edit src/content/settings.js after reviewing the materials and server configuration.'
        );
      errors.push(...issues);
    }
    return {
      session,
      plan,
      issues,
      fatalErrors: errors,
      checking: !session.preview && !errors.length
    };
  },
  mounted() {
    if (!this.checking) return;
    const sources = [
      ...new Set(
        this.plan
          .map((s) =>
            s.kind === 'instruction'
              ? s.page.image
              : s.kind === 'prediction'
              ? s.trial.image
              : ''
          )
          .filter(Boolean)
      )
    ];
    Promise.all(
      sources.map(
        (src) =>
          new Promise((resolve) => {
            const img = new Image();
            const timer = setTimeout(() => resolve(src), 15000);
            img.onload = () => {
              clearTimeout(timer);
              resolve(null);
            };
            img.onerror = () => {
              clearTimeout(timer);
              resolve(src);
            };
            img.src = src;
          })
      )
    ).then((results) => {
      this.fatalErrors.push(
        ...results.filter(Boolean).map((src) => 'Image unavailable: ' + src)
      );
      this.checking = false;
    });
  },
  methods: {
    validate(rows) {
      return validateSubmission(rows, this.plan);
    },
    componentFor(kind) {
      return {
        instruction: 'InstructionPage',
        briefing: 'Briefing',
        prediction: 'ScorePrediction',
        feedback: 'ScoreFeedback',
        confidence: 'ConfidenceSlider',
        'message-intro': 'Communication',
        message: 'Communication',
        reply: 'Communication',
        summary: 'RulesSummary',
        questionnaire: 'Questionnaire'
      }[kind];
    }
  }
};
</script>
<style>
body {
  margin: 0;
  background: #f7f8fa;
  color: #23313d;
  font-family: Arial, sans-serif;
}
.experiment {
  width: 1000px !important;
  max-width: 95vw;
  background: white;
  padding: 28px !important;
}
.experiment h2 {
  font-family: Arial, sans-serif;
  font-size: 25px;
  line-height: 1.4;
}
.experiment p {
  white-space: pre-line;
}
.prose {
  text-align: left;
  max-width: 850px;
  margin: auto;
}
label {
  display: block;
  margin: 18px 0 8px;
}
input[type='number'] {
  width: 150px;
  padding: 10px;
  font-size: 20px;
}
input[type='range'] {
  width: 90%;
  margin-top: 24px;
}
textarea {
  width: 100%;
  max-width: 850px;
  box-sizing: border-box;
  padding: 12px;
  font: inherit;
  resize: vertical;
}
.rules-summary {
  min-height: 320px;
}
select {
  max-width: 100%;
  padding: 8px;
  font: inherit;
}
button {
  font-size: 15px !important;
  padding: 10px 20px !important;
  text-transform: none !important;
  cursor: pointer;
}
button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
button:focus-visible,
input:focus-visible,
select:focus-visible,
textarea:focus-visible {
  outline: 3px solid #185ca8;
  outline-offset: 3px;
}
.ticks {
  width: 90%;
  margin: 10px auto;
  display: flex;
  justify-content: space-between;
  gap: 20px;
}
.stimulus img {
  max-height: 500px;
  max-width: 100%;
  width: auto;
  height: auto;
}
.questions {
  text-align: left;
  padding-left: 25px;
}
.questions li {
  margin-bottom: 22px;
}
.questions select {
  margin: 4px;
}
fieldset {
  border: 0;
  text-align: left;
  padding: 0;
}
legend {
  margin-bottom: 12px;
}
.radio-option {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 10px;
  border: 1px solid #d5dce2;
  border-radius: 6px;
}
.radio-option input {
  margin-top: 6px;
  flex-shrink: 0;
}
.message {
  background: #f4f7fa;
  border-left: 4px solid #5187ba;
  padding: 16px 24px;
}
.preview-banner {
  margin: 12px auto;
  max-width: 950px;
  padding: 12px;
  font-size: 14px;
  background: #fff3cd;
}
.setup {
  max-width: 850px;
  margin: 40px auto;
  padding: 24px;
  background: white;
  line-height: 1.6;
}
.error {
  color: #a01919;
}
.draft-note {
  color: #645021;
  font-size: 14px;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
}
@media (max-width: 600px) {
  .experiment {
    padding: 16px !important;
  }
  .questions {
    padding-left: 20px;
  }
}
</style>
