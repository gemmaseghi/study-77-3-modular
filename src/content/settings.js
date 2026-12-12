export const collectionEnabled = true;

export const contentRevision = 'movement-representation-v1';

export const confidence = {
  prompt: 'How confident are you in your understanding of the game’s rules?',
  minimumLabel: 'Not confident at all',
  maximumLabel: 'Very confident',
  initialValue: 50
};

export const explanationPrompt =
  'Explain to the other player why the path you selected is correct according to the rules';

export const summaryPrompt =
  'Please summarize all the rules of the game in bullet points for the other player.';

export const comparisonPrompt =
  'Below you can see <strong>four different paths on the same grid</strong>. For each path, <strong>indicate what you think would happen if you submitted it in the game</strong>. <strong>Judge each path independently</strong>: none, some, or all four paths may be correct.';

  export const typingPrompt =
   'Please type your answer in the box. You cannot paste text from another source or page.';

export const welcomePage = {
  id: 'welcome',
  ready: true,
  title: 'Welcome',
  paragraphs: [
    `<p>
      Thank you for deciding to take part in this study!
    </p>`,

    `<p>
      In the next page, you will read the instructions of a game. After that, you will be asked to complete a few tasks with the goal of explaining the rules of the game to another participant.
    </p>`,

    `<p>
      Click on "Next" to read the instructions of the game.
    </p>`,

  ],
  image: '',
  imageAlt: ''
};

export const makeInstructionParagraphs = (movementRule = '') => [
  `<p>
    In each round of the game, you will see a grid containing
    white and coloured cells. Your task is to select a
    <strong>path connecting the green cell to the yellow cell</strong>.
  </p>`,

  `<p>
    Click on the cells in the order you want to visit them.
    A <strong>black cross</strong> will appear <strong>on each selected cell.</strong>
  </p>`,

  `<p>
    <strong>
      A path does not need to be the shortest possible path to be correct.
    </strong>
    Each grid may have more than one correct path.
  </p>`,

  `<div class="instruction-rules">
    <p><strong><u>Rules:</u></strong></p>

    <ul>
      <li>
        Your path must <strong>connect</strong> the <strong>green cell to</strong> the <strong>yellow cell</strong>, <strong>including both cells</strong>.
      </li>

      <li>
        You <strong>can step only on coloured cells</strong>.
        You <strong>cannot step on white cells</strong>.
      </li>

      ${movementRule ? `<li>${movementRule}</li>` : ''}
    </ul>
  </div>`,

  `<p>
    Once you submit your path, you will receive feedback.
    If your path follows all the rules, the feedback will be
    <strong>“Correct!”</strong>.
    If your path violates any of the rules, the feedback will be
    <strong>“Incorrect!”</strong>.
  </p>`
];

export const taskInstructions = [
  `<p>
    In this study, <strong>you will not play the full game</strong>.
    Instead, you will complete <strong>three short tasks to explain
    the game to another participant</strong>.
  </p>`,

  `<ul>
    <li>
      In the <strong>first task</strong>, you will
      <strong>select a path in three example grids</strong>.
      For each example, you will first select your path and then
      <strong>explain to the other participant why that path is
      correct</strong> according to the rules.
      You will <strong>not receive feedback</strong> on these examples.
    </li>

    <li>
      In the <strong>second task</strong>, you will
      <strong>summarize all the rules of the game in bullet points</strong>
      for the other participant.
    </li>

    <li>
      In the <strong>third task</strong>, you will see different
      possible paths in the same grid and
      <strong>judge whether each path is correct or incorrect</strong>
      according to your understanding of the rules.
    </li>
  </ul>`,

  `<p>
    Finally, you will answer <strong>a short questionnaire</strong>.
  </p>`
];