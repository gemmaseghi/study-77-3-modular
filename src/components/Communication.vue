<template>
  <Screen>
    <template v-if="!messageOpened">
      <h2>You have received a message</h2>
      <p class="message-notification">
        Another player has sent you a message. Click below to read it.
      </p>
      <button
        :disabled="!clockReady || finished"
        @click="readMessage"
      >
        Read the message
      </button>
    </template>

    <template v-else>
    <h2>{{ step.message.title }}</h2>
    <div class="player-message"><p v-for="(text, i) in step.message.paragraphs" :key="i">{{ text }}</p></div>
    <fieldset class="reply-options">
      <legend>{{ step.message.replyPrompt }}</legend>

      <label
        v-for="option in step.message.replyOptions"
        :key="option.value"
        class="reply-option"
        :class="{ 'reply-option-selected': reply === option.value }"
      >
        <input
          v-model="reply"
          type="radio"
          name="player-reply"
          :value="option.value"
          :disabled="finished || !option.label.trim()"
        />

        <span>{{ option.label }}</span>
      </label>
    </fieldset>

    <button
      type="button"
      :disabled="!canSendReply"
      @click="send"
    >
      {{ step.message.nextLabel }}
    </button>
    </template>
    <p v-if="saveError" class="error" role="alert">{{ saveError }}</p>
  </Screen>
</template>
<script>
import stepMixin from '../stepMixin';
export default {
  name: 'Communication', mixins: [stepMixin],
  data() {
    return {
      reply: '',
      messageOpened: false
    };
  },
  computed: {
    timingPhase() {
      return this.messageOpened
        ? 'communication_reading_reply'
        : 'communication_notification';
    },
    selectedReply() {
      return (this.step.message.replyOptions || []).find(
        option => option.value === this.reply
      );
    },

    canSendReply() {
      return !!(
        this.messageOpened &&
        this.clockReady &&
        !this.finished &&
        this.selectedReply &&
        this.selectedReply.label.trim()
      );
    },
  },
  methods: {
    readMessage() {
      if (this.messageOpened || !this.clockReady || this.finished) return;
      try {
        this.record({
          trial_type: 'communication_opened',
          message_id: this.step.message.id,
          response_rt_ms: this.elapsed()
        });
        this.saveError = '';
        this.messageOpened = true;
        this.$nextTick(() => window.scrollTo(0, 0));
      } catch (error) {
        this.saveError = 'The message could not be opened. Please try again.';
      }
    },
    send() {
      if (!this.canSendReply) return;

      this.finish({
        trial_type: 'player_reply',
        message_id: this.step.message.id,

        message_text_json:
          JSON.stringify(this.step.message.paragraphs),

        reply_format: 'single_choice',
        player_reply_choice: this.selectedReply.value,
        player_reply: this.selectedReply.label,
        reply_prompt: this.step.message.replyPrompt,

        reply_options_json:
          JSON.stringify(this.step.message.replyOptions),

        reply_option_order_json: JSON.stringify(
          this.step.message.replyOptions.map(option => option.value)
        )
      });
    }
  }
};
</script>
<style scoped>
.message-notification { margin: 28px auto; max-width: 740px; font-size: 22px; line-height: 1.7; }
.player-message { margin: 24px auto; padding: 20px; border: 2px solid #31638a; border-radius: 8px; max-width: 740px; font-size: 20px; line-height: 1.7; text-align: justify; }
.reply-options {
  max-width: 740px;
  margin: 28px auto;
  padding: 0;
  border: 0;
  text-align: left;
}

.reply-options legend {
  margin-bottom: 18px;
  font-size: 22px;
  line-height: 1.5;
}

.reply-option {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  margin-bottom: 12px;
  padding: 16px 20px;
  border: 2px solid #b8c5ce;
  border-radius: 8px;
  background: #fff;
  font-size: 20px;
  line-height: 1.5;
  cursor: pointer;
}

.reply-option-selected {
  border-color: #31638a;
  background: #edf4f8;
}

.reply-option input {
  flex: 0 0 auto;
  width: 20px;
  height: 20px;
  margin-top: 5px;
}
</style>

