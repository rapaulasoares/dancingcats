import { BALANCE } from './balance';
import type { Meeting } from './types';

/**
 * Talks with Whatson Urmind, the player's thinking partner: a friendly sidekick, in the
 * way Dr. Watson is to Sherlock Holmes. His name says what he asks ("what's on ur mind?"). He only asks; nothing here is
 * graded and nothing is revealed.
 */
export const partner = {
  name: 'Whatson Urmind',
  portrait: 'char-partner.webp',
  greeting: "What's on your mind? Elementary, my dear investigator!",
};

export const meetings: Meeting[] = [
  {
    id: 'meeting1',
    title: 'First talk',
    partnerSays: 'You have gathered a good deal already. Let us think it through together.',
    availableWhen: { evidenceCount: BALANCE.meeting1Evidence },
    prompts: [
      { id: 'm1-pattern', text: 'What pattern are you beginning to notice?', reply: "Interesting! Patterns are how detectives begin. Keep an eye on whether it still holds when new clues arrive." },
      { id: 'm1-strongest', text: 'Which explanation currently seems strongest?', reply: "Good, you picked one. Now ask yourself what clue would make you change your mind." },
      { id: 'm1-missing', text: 'What information are you still missing?', reply: "Spotting the gaps is half of detective work. Who could fill them in, or what could you test?" },
      { id: 'm1-important', text: 'Which evidence seems most important?', reply: "I will note that down. Ask yourself why that evidence deserves your trust." },
    ],
  },
  {
    id: 'meeting2',
    title: 'Second talk',
    partnerSays: 'Ah, the plot thickens! Now that we have more to go on, let us test our ideas.',
    availableWhen: {
      anyOf: [
        { evidenceCount: BALANCE.meeting2Evidence },
        { evidenceCount: BALANCE.meeting2WithLabEvidence, hasEvidence: ['SCI-09'] },
      ],
    },
    prompts: [
      { id: 'm2-common', text: 'What might the affected cats and the affected families have in common?', reply: "Interesting! Now ask yourself: where does that come from, and who else is exposed to it?" },
      { id: 'm2-contagious', text: 'Which evidence makes a contagious disease less likely?', reply: "Good thinking. Ask yourself: if it spread from person to person, who else could have caught it?" },
      { id: 'm2-trust', text: 'Which source would you trust most? Why?', reply: "A fair choice. Remember that who tells you something matters as much as what they say." },
      { id: 'm2-test', text: 'What additional evidence would help test your hypothesis?', reply: "Now you are thinking like a scientist. A good test could prove an idea wrong, too." },
    ],
  },
];
