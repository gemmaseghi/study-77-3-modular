export const collectionEnabled = true;

export const contentRevision = 'movement-representation-v1';

export const confidence = {
  prompt: 'How confident are you in your understanding of the game’s rules?',
  minimumLabel: 'Not confident at all',
  maximumLabel: 'Very confident',
  initialValue: 50
};

export const explanationPrompt =
  'Explain to the other player why you selected this path, referring to the game’s rules.';

export const summaryPrompt =
  'Please summarize the rules of the game in bullet points for the other player.';

export const comparisonPrompt =
  'In this task, you will <strong>evaluate possible paths for rounds 1, 2 and 3</strong>. <strong>For each round</strong>, you will see <strong>four alternative paths on the same grid</strong>. For each path, indicate <strong>what you think would happen if you submitted it in that round</strong>. <strong>Judge each path independently</strong>: none, some, or all four paths may be correct. <strong>If you cannot determine whether it would be correct or incorrect</strong>, select <strong>"I don’t know"</strong>.';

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
      In the next page, <strong>you will read the instructions of a game</strong>. Please, read them carefully, because after that, you will be asked to explain them to another person, Marie, who wants to learn the game. <strong>ou will not play the game yourself, but you will complete three short tasks to explain it to Marie</strong>.
    </p>`,

    `<p>
      Click on "Next" to read the instructions of the game.
    </p>`,

  ],
  image: '',
  imageAlt: ''
};

export const makeInstructionParagraphs = (
  additionalRules = '',
  section = 'all'
) => {
  const introduction = [
    `<p>
      In each round of the game, <strong>you will see a grid containing
      white and coloured cells</strong>, with the
      <strong>round number shown above it</strong>.
      The <strong>goal</strong>, in each round, is to
      <strong>select a path connecting the green cell to the yellow cell</strong>.
    </p>`,

    `<p>
      Click on the cells in the order you want to visit them.
      A <strong>black cross</strong> will appear
      <strong>on each selected cell.</strong>
      Each grid may have more than one correct path.
    </p>`,

    ...(section === 'intro'
      ? [
          `<p>
            Click on "Next" to read the rules of the game
            and learn how to select a correct path.
          </p>`
        ]
      : [])
  ];

  const rules = [
    `<div class="instruction-rules">
      <p><strong><u>Here are the rules you need to learn:</u></strong></p>

      <ul>
        <li>
          Your path must <strong>connect the green cell to
          the yellow cell</strong> (it <strong>doesn't need to be the shortest possible path</strong> to be correct).
          In addition to the cells between them,
          <strong>
            you must always mark both the green and yellow
            cells with a cross
          </strong>.
        </li>

        <li>
          Click on the cells in the order you want to visit them.
          A <strong>black cross</strong> will appear
          <strong>on each selected cell.</strong>
          Each grid may have more than one correct path.
        </li>

        <li>
          You <strong>can move in any direction</strong>
          (<strong>horizontally, vertically, and diagonally</strong>)
          from one cell to the next.
        </li>

        <li>
          You <strong>cannot step on white cells</strong>.
          You <strong>can only step on coloured cells</strong>.
        </li>

        ${(Array.isArray(additionalRules)
          ? additionalRules
          : [additionalRules])
          .filter(Boolean)
          .map(rule => `<li>${rule}</li>`)
          .join('')}
      </ul>
    </div>`
  ];

  if (section === 'intro') {
    return introduction;
  }

  if (section === 'rules') {
    return rules;
  }

  return [...introduction, ...rules];
};

export const taskInstructions = [
  `<p>
    In this study, <strong>you will not play the full game</strong>.
    Instead, you will complete <strong>three short tasks to explain
    the game to another participant</strong>.
  </p>`,

  `<ul>
    <li>
      In the <strong>first task</strong>, you will
      <strong>select a path for rounds 1, 2, and 3</strong>.
      In each round, you will first select your path and then
      <strong>explain to the other participant why you chose it based on the rules you read</strong>.
    </li>

    <li>
      In the <strong>second task</strong>, you will
      <strong>summarize the rules of the game in bullet points</strong>
      for the other participant.
    </li>

    <li>
      In the <strong>third task</strong>, instead of selecting a path yourself, you will <strong>evaluate pre-selected paths for
      rounds 1, 2, and 3</strong>. For each round, you will see
      <strong>different possible paths on the same grid</strong> and <strong>judge whether each path is correct or incorrect in that round</strong>. 
    </li>

  </ul>`,

  `<p>
    Finally, you will answer <strong>a short questionnaire</strong>.
  </p>`
];