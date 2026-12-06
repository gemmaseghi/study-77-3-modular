<template>
  <Screen>
    <template v-if="step.kind === 'message-intro'">
      <h2>A message from another player</h2>
      <p>{{ content.introduction }}</p>
      <button :disabled="!clockReady || finished" @click="open">
        {{ content.openLabel }}
      </button>
    </template>
    <template v-else-if="step.kind === 'message'">
      <h2>{{ content.title }}</h2>
      <div class="message prose">
        <p v-for="(p, i) in content.paragraphs" :key="i">{{ p }}</p>
      </div>
      <button :disabled="!clockReady || finished" @click="read">
        Write a reply
      </button>
    </template>
    <template v-else>
      <h2>Reply to the other player</h2>
      <label for="reply">{{ content.replyPrompt }}</label>
      <textarea id="reply" v-model="reply" rows="7" required></textarea>
      <button
        :disabled="!reply.trim() || !clockReady || finished"
        @click="send"
      >
        Continue
      </button>
    </template>
    <p v-if="saveError" class="error" role="alert">{{ saveError }}</p>
  </Screen>
</template>
<script>
import stepMixin from '../stepMixin';
import { communication } from '../content/settings';
export default {
  name: 'Communication',
  mixins: [stepMixin],
  data() {
    return { content: communication, reply: '' };
  },
  methods: {
    open() {
      this.finish({
        trial_type: 'message_opened',
        message_intro: this.content.introduction
      });
    },
    read() {
      this.finish({
        trial_type: 'message_read',
        message_text_json: JSON.stringify(this.content.paragraphs)
      });
    },
    send() {
      if (this.reply.trim())
        this.finish({
          trial_type: 'player_reply',
          player_reply: this.reply.trim(),
          reply_prompt: this.content.replyPrompt
        });
    }
  }
};
</script>
