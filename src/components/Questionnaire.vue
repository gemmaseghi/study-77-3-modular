<template>
  <Screen>
    <h2>Final questionnaire</h2>
    <form @submit.prevent="advance">
      <template v-if="page === 'common'">
        <p>Complete each statement based on your understanding of the game.</p>
        <ol class="questions">
          <li>
            Every path starts at the
            <label class="sr-only" for="start-colour">Start cell colour</label
            ><AnswerSelect
              id="start-colour"
              v-model="answers.start_colour"
              :options="config.colourOptions"
            />
            cell and ends at the
            <label class="sr-only" for="end-colour">Finish cell colour</label
            ><AnswerSelect
              id="end-colour"
              v-model="answers.end_colour"
              :options="config.colourOptions"
            />
            cell.
          </li>
          <li>
            <label for="endpoints">The red and green cells…</label
            ><AnswerSelect
              id="endpoints"
              v-model="answers.endpoints_included"
              :options="config.inclusionOptions"
            />
          </li>
          <li>
            <label for="white">White cells…</label
            ><AnswerSelect
              id="white"
              v-model="answers.white_included"
              :options="config.inclusionOptions"
            />
          </li>
          <li v-for="colour in config.scoringColours" :key="colour">
            <label :for="'value-' + colour"
              >What is the point value of {{ colour }}?</label
            ><AnswerSelect
              :id="'value-' + colour"
              v-model="answers.colours[colour]"
              :options="config.valueOptions"
            />
          </li>
        </ol>
      </template>
      <template v-else-if="page === 'unexpected'">
        <label for="unexpected">{{ config.unexpectedPrompt }}</label
        ><AnswerSelect
          id="unexpected"
          v-model="answers.unexpected"
          :options="config.yesNoOptions"
        />
        <template v-if="answers.unexpected === 'yes'"
          ><label for="unexpected-why">{{ config.whyPrompt }}</label
          ><textarea
            id="unexpected-why"
            v-model="answers.unexpected_why"
            required
            rows="6"
          ></textarea>
        </template>
      </template>
      <template v-else-if="page === 'combination'"
        ><label for="combination">{{ config.combinationPrompt }}</label
        ><AnswerSelect
          id="combination"
          v-model="answers.combination"
          :options="config.combinationOptions"
      /></template>
      <template v-else-if="page === 'message-evaluation'">
        <label for="message-correct">{{ config.messageCorrectPrompt }}</label
        ><AnswerSelect
          id="message-correct"
          v-model="answers.message_correct"
          :options="config.yesNoOptions"
        />
        <label for="message-why">{{ config.whyPrompt }}</label
        ><textarea
          id="message-why"
          v-model="answers.message_why"
          rows="6"
          required
        ></textarea>
      </template>
      <template v-else-if="page === 'meta'">
        <fieldset>
          <legend>{{ metaPrompt }}</legend>
          <label
            v-for="o in config.metaOptions"
            :key="o.value"
            class="radio-option"
            ><input
              v-model="answers.meta"
              type="radio"
              name="meta"
              :value="o.value"
              required
            />
            {{ o.label }}</label
          >
        </fieldset>
      </template>
      <button type="submit" :disabled="!canContinue || !clockReady || finished">
        {{ lastPage ? 'Finish' : 'Next' }}
      </button>
    </form>
    <p v-if="saveError" class="error" role="alert">{{ saveError }}</p>
  </Screen>
</template>
<script>
import stepMixin from '../stepMixin';
import AnswerSelect from './AnswerSelect.vue';
import * as config from '../content/questionnaire';
import { session } from '../config/sessionConfig';
import { questionnairePages } from '../config/studyFlows';
export default {
  name: 'Questionnaire',
  components: { AnswerSelect },
  mixins: [stepMixin],
  data() {
    return {
      config,
      pages: questionnairePages(session),
      pageIndex: 0,
      answers: {
        start_colour: '',
        end_colour: '',
        endpoints_included: '',
        white_included: '',
        colours: Object.fromEntries(config.scoringColours.map((c) => [c, ''])),
        unexpected: '',
        unexpected_why: '',
        combination: '',
        message_correct: '',
        message_why: '',
        meta: ''
      }
    };
  },
  computed: {
    page() {
      return this.pages[this.pageIndex];
    },
    lastPage() {
      return this.pageIndex === this.pages.length - 1;
    },
    timingPhase() {
      return 'questionnaire_' + this.page;
    },
    metaPrompt() {
      return config.metaPrompts[
        session.norming
          ? 'representation'
          : session.study === 'full-communication'
          ? 'communication'
          : 'feedback'
      ];
    },
    canContinue() {
      const valid = (value, options) => options.some((o) => o.value === value);
      const a = this.answers;
      if (this.page === 'common')
        return (
          valid(a.start_colour, config.colourOptions) &&
          valid(a.end_colour, config.colourOptions) &&
          valid(a.endpoints_included, config.inclusionOptions) &&
          valid(a.white_included, config.inclusionOptions) &&
          config.scoringColours.every((c) =>
            valid(a.colours[c], config.valueOptions)
          )
        );
      if (this.page === 'unexpected')
        return (
          valid(a.unexpected, config.yesNoOptions) &&
          (a.unexpected === 'no' || !!a.unexpected_why.trim())
        );
      if (this.page === 'combination')
        return valid(a.combination, config.combinationOptions);
      if (this.page === 'message-evaluation')
        return (
          valid(a.message_correct, config.yesNoOptions) &&
          !!a.message_why.trim()
        );
      return valid(a.meta, config.metaOptions);
    }
  },
  methods: {
    result() {
      const a = this.answers;
      const out = {
        start_colour: a.start_colour,
        end_colour: a.end_colour,
        endpoints_included: a.endpoints_included,
        white_included: a.white_included,
        combination_rule: a.combination,
        combination_prompt: config.combinationPrompt,
        unexpected_answer: this.pages.includes('unexpected')
          ? a.unexpected
          : 'not_asked',
        unexpected_explanation:
          this.pages.includes('unexpected') && a.unexpected === 'yes'
            ? a.unexpected_why.trim()
            : 'not_asked',
        message_correct: this.pages.includes('message-evaluation')
          ? a.message_correct
          : 'not_asked',
        message_correct_explanation: this.pages.includes('message-evaluation')
          ? a.message_why.trim()
          : 'not_asked',
        meta_answer: this.pages.includes('meta') ? a.meta : 'not_asked',
        meta_prompt: this.pages.includes('meta')
          ? this.metaPrompt
          : 'not_asked',
        questionnaire_pages_json: JSON.stringify(this.pages)
      };
      config.scoringColours.forEach((c) => {
        out['colour_' + c + '_value'] = a.colours[c];
      });
      out.questionnaire_answers_json = JSON.stringify(out);
      return out;
    },
    advance() {
      if (!this.canContinue || !this.clockReady || this.finished) return;
      this.saveError = '';
      try {
        this.record({
          trial_type: 'questionnaire_page',
          questionnaire_page: this.page,
          response_rt_ms: this.elapsed(),
          answers_so_far_json: JSON.stringify(this.result())
        });
      } catch (e) {
        this.saveError = 'Your response could not be saved. Please try again.';
        return;
      }
      if (this.lastPage)
        this.finish({ trial_type: 'questionnaire', ...this.result() });
      else {
        this.pageIndex += 1;
        this.$nextTick(() => window.scrollTo(0, 0));
      }
    }
  }
};
</script>
