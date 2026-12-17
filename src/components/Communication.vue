<template>
  <Screen>
    <h2>{{ step.message.title }}</h2>
    <div class="player-message"><p v-for="(text, i) in step.message.paragraphs" :key="i">{{ text }}</p></div>
    <label for="player-reply">{{ step.message.replyPrompt }}</label>
    <p class="typing-note">{{ typingPrompt }}</p>
    <textarea id="player-reply" v-model="reply" rows="6" :disabled="finished"
      @paste.prevent @drop.prevent @beforeinput="preventInsertion"></textarea>
    <button :disabled="!reply.trim() || !clockReady || finished" @click="send">{{ step.message.nextLabel }}</button>
    <p v-if="saveError" class="error" role="alert">{{ saveError }}</p>
  </Screen>
</template>
<script>
import stepMixin from '../stepMixin';
import { typingPrompt } from '../content/settings';
export default {
  name: 'Communication', mixins: [stepMixin],
  data() { return { reply: '', typingPrompt }; },
  methods: {
    preventInsertion(e) { if (['insertFromPaste', 'insertFromDrop'].includes(e.inputType)) e.preventDefault(); },
    send() {
      if (!this.reply.trim()) return;
      this.finish({ trial_type: 'player_reply', message_id: this.step.message.id,
        message_text_json: JSON.stringify(this.step.message.paragraphs),
        player_reply: this.reply.trim(), reply_prompt: this.step.message.replyPrompt });
    }
  }
};
</script>
<style scoped>
.player-message { margin: 24px auto; padding: 20px; border: 2px solid #31638a; border-radius: 8px; max-width: 740px; font-size: 20px; line-height: 1.7; text-align: justify; }
</style>
