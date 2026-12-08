export default {
  id: '2',
  pages: [
    {
      id: 'instructions_1',
      ready: true,
      title: 'Instructions — Part 1',
      paragraphs: [
        `<p>
          In each round of the game, you will see a grid with a path of <strong>black dots</strong> already marked.
          The path starts at the <strong>green cell</strong> and ends at the <strong>yellow cell</strong>. 
          In each grid, there will also be <strong>orange, blue, and purple cells</strong>.
          Your task is to <strong>predict how many points the marked path earns</strong>.
        </p>`,

        `<p>
          Only cells <strong>on the marked path</strong> count towards its score. 
          The green start cell, the yellow finish cell, and white cells <strong>do not affect the score</strong>.
        </p>`,

        `<p>The other coloured cells have the following point values:</p>
         <ul>
           <li><strong>Orange: +2 points</strong></li>
           <li><strong>Blue: +3 points</strong></li>
           <li><strong>Purple: −2 points</strong></li>
         </ul>`,

        `<p>
          Enter your prediction as a number. It can be <strong>positive, negative, or zero</strong>. Below you can see four examples of paths and their scores.
        </p>`
      ],
      image: 'images/instructions/colors_example.png',
      imageAlt: 'Illustration of the game rules'
    },
    {
      id: 'instructions_2',
      ready: true,
      title: 'Instructions — Part 2',
      paragraphs: [
        `<p>
          When a marked path contains more than one orange, blue, or purple cell, there are different possible ways to combine their point values.
          Two possible rules are <strong>addition</strong> and <strong>multiplication</strong>.
        </p>`,

        `<p>
          With <strong>addition</strong>, you add the point values of the coloured cells on the marked path. With <strong>multiplication</strong>, you multiply those point values.
          The illustration below shows how the same path would be scored under each rule.
        </p>`,

        `<p>
          <strong>One of these two rules is used throughout this game. We will not tell you which one.</strong>
        </p>`,

      ],
      image: 'images/instructions/two_rules_example.png',
      imageAlt:
        'The same marked path scored using addition and multiplication. ' +
        'Addition is identified as the rule used in this game.'
    },
    {
      id: 'instructions_3',
      ready: true,
      title: 'Instructions — Part 3',
      paragraphs: [
        `<p>
          After reading the instructions, you will complete <strong>eight rounds</strong> of the game. In each round, you will enter your prediction for the marked path’s score. After submitting your prediction, you will see <strong>the correct score and whether your prediction was correct</strong>.
        </p>`,

        `<p>
          After the eight rounds, you will complete <strong>three examples</strong> that will be used to teach the game to another participant. For each example, you will predict the score of a marked path and explain to the other participant <strong>which rules you used to give your answer</strong>.
          You will <strong>not receive feedback</strong> on these examples.
        </p>`,

        `<p>
          After the examples, you will be asked to <strong>write a summary of the rules</strong> for the other participant.
        </p>`,

        `<p>
          Finally, you will answer a <strong>brief questionnaire</strong>.
        </p>`
      ],
      image: '',
      imageAlt: 'Illustration of the game rules'
    }
  ]
};
