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
    <label for="player-reply">{{ step.message.replyPrompt }}</label>
    <p class="typing-note">{{ typingPrompt }}</p>
    <textarea id="player-reply" v-model="reply" rows="6" :disabled="finished"
      @paste.prevent @drop.prevent @beforeinput="preventInsertion"></textarea>
    <button :disabled="!reply.trim() || !clockReady || finished" @click="send">{{ step.message.nextLabel }}</button>
    </template>
    <p v-if="saveError" class="error" role="alert">{{ saveError }}</p>
  </Screen>
</template>
<script>
import stepMixin from '../stepMixin';
import { typingPrompt } from '../content/settings';
export default {
  name: 'Communication', mixins: [stepMixin],
  data() { return { reply: '', typingPrompt, messageOpened: false }; },
  computed: {
    timingPhase() {
      return this.messageOpened
        ? 'communication_reading_reply'
        : 'communication_notification';
    }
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
    preventInsertion(e) { if (['insertFromPaste', 'insertFromDrop'].includes(e.inputType)) e.preventDefault(); },
    send() {
      if (!this.messageOpened || !this.reply.trim() || !this.clockReady || this.finished) return;
      this.finish({ trial_type: 'player_reply', message_id: this.step.message.id,
        message_text_json: JSON.stringify(this.step.message.paragraphs),
        player_reply: this.reply.trim(), reply_prompt: this.step.message.replyPrompt });
    }
  }
};
</script>
<style scoped>
.message-notification { margin: 28px auto; max-width: 740px; font-size: 22px; line-height: 1.7; }
.player-message { margin: 24px auto; padding: 20px; border: 2px solid #31638a; border-radius: 8px; max-width: 740px; font-size: 20px; line-height: 1.7; text-align: justify; }
</style>

