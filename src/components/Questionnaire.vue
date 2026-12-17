<template>
  <Screen>
    <h2>
      Questionnaire: {{ pageIndex + 1 }} of {{ pageCount }}
    </h2>

    <form
      class="questionnaire-form"
      @submit.prevent="advance"
    >
      <template v-if="isGame && pageIndex === 0">
        <div class="question-block">
          <label for="noticed">{{ config.experienceQuestions.noticed }}</label>
          <AnswerSelect id="noticed" v-model="answers.noticed" :options="config.yesNoOptions" />
        </div>
        <div v-if="answers.noticed === 'yes'" class="question-block">
          <label for="noticed-details">{{ config.experienceQuestions.noticed_details }}</label>
          <textarea id="noticed-details" v-model="answers.noticed_details" rows="4"
            @paste.prevent @drop.prevent @beforeinput="preventInsertion"></textarea>
        </div>
        <div class="question-block">
          <label for="suspected">{{ config.experienceQuestions.suspected }}</label>
          <AnswerSelect id="suspected" v-model="answers.suspected" :options="config.yesNoOptions" />
        </div>
        <div v-if="answers.suspected === 'yes'" class="question-block">
          <label for="suspected-rule">{{ config.experienceQuestions.suspected_rule }}</label>
          <textarea id="suspected-rule" v-model="answers.suspected_rule" rows="4"
            @paste.prevent @drop.prevent @beforeinput="preventInsertion"></textarea>
        </div>
      </template>
      <template v-else-if="pageIndex === basicPageIndex">
        <p>
          Answer according to your understanding of the game.
        </p>

        <div class="question-block endpoint-statement">
          A correct path needs to connect the

          <label class="sr-only" for="from-colour">
            First cell colour
          </label>

          <AnswerSelect
            id="from-colour"
            v-model="answers.from_colour"
            :options="config.colourOptions"
          />

          cell to the

          <label class="sr-only" for="to-colour">
            Second cell colour
          </label>

          <AnswerSelect
            id="to-colour"
            v-model="answers.to_colour"
            :options="config.colourOptions"
          />

          cell, including both cells.
        </div>

        <div
          v-for="item in remainingBasicItems"
          :key="item.id"
          class="question-block"
        >
          <label :for="item.id">
            {{ item.prompt }}
          </label>

          <AnswerSelect
            :id="item.id"
            v-model="answers[item.id]"
            :options="item.options"
          />
        </div>
      </template>

      <template v-else>
        <div
          v-for="item in parityItems"
          :key="item.id"
          class="question-block"
        >
          <label :for="item.id">
            {{ item.prompt }}
          </label>

          <AnswerSelect
            :id="item.id"
            v-model="answers[item.id]"
            :options="item.options"
          />
        </div>

        <div
          v-if="!isGame && parityAnswered"
          class="question-block"
        >
          <label for="retrospective">
            {{ config.retrospectivePrompt }}
          </label>

          <AnswerSelect
            id="retrospective"
            v-model="answers.retrospective"
            :options="step.retrospectiveOptions"
          />
        </div>
      </template>

      <div class="questionnaire-actions">
        <button
          type="submit"
          :disabled="!canContinue || !clockReady || finished"
        >
          {{ pageIndex === pageCount - 1 ? 'Finish' : 'Next' }}
        </button>
      </div>
    </form>

    <p v-if="saveError" class="error" role="alert">
      {{ saveError }}
    </p>
  </Screen>
</template>

<script>
import stepMixin from '../stepMixin';
import AnswerSelect from './AnswerSelect.vue';
import * as config from '../content/questionnaire';

// Shuffle a copy without changing the source configuration.
const shuffleOptions = (options) => {
  const shuffled = options.map((option) => ({ ...option }));

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temporary = shuffled[i];

    shuffled[i] = shuffled[j];
    shuffled[j] = temporary;
  }

  return shuffled;
};

const validAnswer = (value, options) =>
  options.some((option) => option.value === value);

export default {
  name: 'Questionnaire',

  components: { AnswerSelect },

  mixins: [stepMixin],

  data() {
    return {
      config,
      pageIndex: 0,
      savedPages: [],

      // Randomize once when the component is created.
      // Keep odd trials before even trials.
      parityItems: config.parityItems.map((item) => ({
        ...item,
        options: shuffleOptions(item.options)
      })),

      answers: {
        from_colour: '',
        to_colour: '',
        allowed_cells: '',
        movement: '',
        odd_trial_cells: '',
        even_trial_cells: '',
        retrospective: '',
        ...(this.step.variant === 'game' ? { noticed: '', noticed_details: '', suspected: '', suspected_rule: '' } : {})
      }
    };
  },

  computed: {
    isGame() { return this.step.variant === 'game'; },
    pageCount() { return this.isGame ? 3 : 2; },
    basicPageIndex() { return this.isGame ? 1 : 0; },
    basicItems() {
      // Preserve the movement option order already assigned
      // to this participant by the experiment configuration.
      return config.basicItems.map((item) => ({
        ...item,
        options:
          item.id === 'movement'
            ? this.step.movementOptions
            : item.options
      }));
    },

    remainingBasicItems() {
      return this.basicItems.filter(
        (item) =>
          !['from_colour', 'to_colour'].includes(item.id)
      );
    },

    timingPhase() {
      if (this.isGame && this.pageIndex === 0) return 'questionnaire_experience';
      return this.pageIndex === this.basicPageIndex ? 'questionnaire_basic' : 'questionnaire_parity';
    },

    parityAnswered() {
      return this.parityItems.every((item) =>
        validAnswer(this.answers[item.id], item.options)
      );
    },

    canContinue() {
      if (this.isGame && this.pageIndex === 0) {
        return validAnswer(this.answers.noticed, config.yesNoOptions) &&
          validAnswer(this.answers.suspected, config.yesNoOptions) &&
          (this.answers.noticed !== 'yes' || !!this.answers.noticed_details.trim()) &&
          (this.answers.suspected !== 'yes' || !!this.answers.suspected_rule.trim());
      }
      if (this.pageIndex === this.basicPageIndex) {
        return this.basicItems.every((item) =>
          validAnswer(this.answers[item.id], item.options)
        );
      }

      return (
        this.parityAnswered &&
        (this.isGame || validAnswer(
          this.answers.retrospective,
          this.step.retrospectiveOptions
        ))
      );
    },

    questionnaireItems() {
      return [
        ...(this.isGame ? Object.entries(config.experienceQuestions).map(([id, prompt]) => ({
          id, prompt, options: ['noticed', 'suspected'].includes(id) ? config.yesNoOptions : []
        })) : []),
        ...this.basicItems,
        ...this.parityItems,
        ...(this.isGame ? [] : [{
          id: 'retrospective', prompt: config.retrospectivePrompt, options: this.step.retrospectiveOptions
        }])
      ];
    }
  },

  methods: {
    preventInsertion(e) { if (['insertFromPaste', 'insertFromDrop'].includes(e.inputType)) e.preventDefault(); },
    result() {
      const oddItem = this.parityItems.find(
        (item) => item.id === 'odd_trial_cells'
      );

      const evenItem = this.parityItems.find(
        (item) => item.id === 'even_trial_cells'
      );

      const answers = { ...this.answers };
      if (this.isGame) {
        delete answers.retrospective;
        if (answers.noticed !== 'yes') answers.noticed_details = '';
        if (answers.suspected !== 'yes') answers.suspected_rule = '';
      }
      return {
        ...answers,
        questionnaire_variant: this.step.variant,

        endpoint_statement: config.endpointPrompt,

        questionnaire_answers_json:
          JSON.stringify(answers),

        // Records the prompts and actual displayed options.
        // Movement appears only once, within basicItems.
        questionnaire_items_json:
          JSON.stringify(this.questionnaireItems),

        movement_option_order_json: JSON.stringify(
          this.step.movementOptions.map(
            (option) => option.value
          )
        ),

        odd_trial_option_order_json: JSON.stringify(
          oddItem.options.map((option) => option.value)
        ),

        even_trial_option_order_json: JSON.stringify(
          evenItem.options.map((option) => option.value)
        ),

        retrospective_option_order_json: JSON.stringify(
          this.isGame ? [] : this.step.retrospectiveOptions.map(
            (option) => option.value
          )
        )
      };
    },

    advance() {
      if (
        !this.canContinue ||
        !this.clockReady ||
        this.finished
      ) {
        return;
      }

      this.saveError = '';

      try {
        if (!this.savedPages.includes(this.pageIndex)) {
          this.record({
            trial_type: 'questionnaire_page',
            questionnaire_page: this.pageIndex + 1,
            response_rt_ms: this.elapsed(),
            ...this.result()
          });

          this.savedPages.push(this.pageIndex);
        }
      } catch (error) {
        this.saveError =
          'Your response could not be saved. Please try again.';
        return;
      }

      if (this.pageIndex === this.pageCount - 1) {
        this.finish({
          trial_type: 'questionnaire',
          ...this.result()
        });
      } else {
        this.pageIndex++;

        this.$nextTick(() => {
          window.scrollTo(0, 0);
        });
      }
    }
  }
};
</script>

<style scoped>
.questionnaire-form {
  max-width: 820px;
  margin: 28px auto;
  text-align: justify;
  font-size: 20px;
  line-height: 1.75;
}

.questionnaire-form .question-block {
  margin: 36px 0;
}

.questionnaire-form label:not(.sr-only) {
  margin: 0 0 14px;
}

.questionnaire-form select {
  font-size: 18px;
  padding: 10px 12px;
  max-width: 100%;
}

.questionnaire-form .endpoint-statement select {
  margin: 5px 6px;
  vertical-align: middle;
}

.questionnaire-actions {
  text-align: center;
  margin-top: 40px;
}
</style>
