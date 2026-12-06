import { session } from './config/sessionConfig';
import { collectionEnabled } from './content/settings';
export default {
  // Preserved from your latest project. Review before enabling collection.
  experimentId: '78',
  serverUrl: 'https://magpie-cogsciprag.fly.dev',
  socketUrl:
    session.preview || !collectionEnabled
      ? null
      : 'wss://magpie-cogsciprag.fly.dev/socket',
  completionUrl: 'https://app.prolific.com/submissions/complete?cc=CMIC5MD0',
  contactEmail: 'gemma.seghi@uni-tuebingen.de',
  mode: session.preview || !collectionEnabled ? 'debug' : session.mode,
  language: 'en'
};
