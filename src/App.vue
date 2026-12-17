<template>
  <main>
    <section v-if="fatalErrors.length" class="setup" role="alert">
      <h1>Experiment setup required</h1>
      <ul>
        <li v-for="(error, i) in fatalErrors" :key="i">{{ error }}</li>
      </ul>
      <a href="versions.html">View version links</a>
    </section>

    <section v-else-if="checking" class="setup">
      Checking experiment images…
    </section>

    <template v-else>
      <aside v-if="session.preview" class="preview-banner">
        Preview · {{ session.study }} · condition {{ session.condition }} · no server submission

        <details v-if="issues.length">
          <summary>{{ issues.length }} material checks remain</summary>
          <ul>
            <li v-for="(issue, i) in issues" :key="i">{{ issue }}</li>
          </ul>
        </details>
      </aside>

      <Experiment
        title="Maze study"
        :validate-submission="validate"
      >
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
import ConfidenceSlider from './components/ConfidenceSlider.vue';
import PathExample from './components/PathExample.vue';
import PathJudgments from './components/PathJudgments.vue';
import RulesSummary from './components/RulesSummary.vue';
import Questionnaire from './components/Questionnaire.vue';
import EndScreen from './components/EndScreen.vue';
import BreakScreen from './components/BreakScreen.vue';
import GameRound from './components/GameRound.vue';
import Communication from './components/Communication.vue';

export default {
  name: 'App',

  components: {
    InstructionPage,
    ConfidenceSlider,
    PathExample,
    PathJudgments,
    RulesSummary,
    Questionnaire,
    EndScreen,
    BreakScreen,
    GameRound,
    Communication
  },

  data() {
    const errors = [...session.errors];
    const content = errors.length ? null : getContent(session.condition, session.study);
    const plan = content ? makePlan(session, content) : [];
    const issues = content ? materialIssues(session, content, plan) : [];

    if (!session.preview) {
      if (!collectionEnabled) {
        errors.push('Collection is disabled in src/content/settings.js.');
      }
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
            s.page
              ? s.page.image
              : s.trial
              ? s.trial.image
              : s.grid
              ? s.grid.image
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
        break: 'BreakScreen',
        game: 'GameRound',
        communication: 'Communication',
        confidence: 'ConfidenceSlider',
        path: 'PathExample',
        judgments: 'PathJudgments',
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
  box-sizing: border-box;
}

.experiment h2 {
  font: bold 25px/1.4 Arial, sans-serif;
}

.prose {
  max-width: 850px;
  margin: auto;
}

label {
  display: block;
  margin: 18px 0 8px;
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

.typing-note,
.draft-note {
  font-size: 14px;
  color: #555;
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
}
</style>