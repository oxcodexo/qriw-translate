/**
 * Sanitized captures from the fixed Google endpoint. These are ordinary
 * dictionary lookups, not user text, and are only imported by tests.
 */

export const ENGLISH_WORD_TO_ARABIC: unknown = [
  [
    ['مرحبًا', 'Hello', null, null, 10],
    [null, null, 'mrhban'],
  ],
  [
    [
      'interjection',
      ['مرحبا!', 'أهلا!', 'آلو!', 'هاى هتاف للفت الانتباه!'],
      [
        ['مرحبا!', ['Welcome!', 'Hello!', 'Hi!', 'Hallo!'], null, 0.6872893],
        ['أهلا!', ['Hi!', 'Hello!', 'Hallo!'], null, 0.02749503],
        ['آلو!', ['Hello!'], null, 0.0005277568],
        ['هاى هتاف للفت الانتباه!', ['Hi!', 'Hello!']],
      ],
      'Hello!',
      9,
    ],
  ],
  'en',
  null,
  null,
  null,
  1,
  [],
  [['en'], null, [1], ['en']],
  null,
  null,
  null,
  [
    [
      'exclamation',
      [['used as a greeting or to begin a phone conversation.', 'm_en_gbus0460730.012']],
      'hello',
      17,
    ],
    ['noun', [['an utterance of “hello”; a greeting.', 'm_en_gbus0460730.025']], 'hello', 1],
    ['verb', [['say or shout “hello”; greet someone.', 'm_en_gbus0460730.034']], 'hello', 2],
  ],
];

export const ARABIC_WORD_TO_ENGLISH: unknown = [
  [
    ['Welcome', 'مرحبا', null, null, 10],
    [null, null, null, 'marhaban'],
  ],
  [
    [
      'interjection',
      ['Welcome!', 'Hello!', 'Hi!', 'Hallo!'],
      [
        ['Welcome!', ['مرحبا!', 'أهلا وسهلا!'], null, 0.23021308],
        ['Hello!', ['مرحبا!', 'أهلا!', 'آلو!', 'هاى هتاف للفت الانتباه!'], null, 0.16581626],
        ['Hi!', ['مرحبا!', 'أهلا!', 'هاى هتاف للفت الانتباه!'], null, 0.13117145],
        ['Hallo!', ['مرحبا!', 'أهلا!', 'أهلا وسهلا!']],
      ],
      'مرحبا!',
      9,
    ],
  ],
  'ar',
  null,
  null,
  null,
  0.8677043,
  [],
  [['ar'], null, [0.8677043], ['ar']],
];

export const ENGLISH_PHRASE_TO_FRENCH: unknown = [
  [
    [
      'Le renard brun rapide saute par-dessus le chien paresseux.',
      'The quick brown fox jumps over the lazy dog.',
      null,
      null,
      3,
      null,
      null,
      [[]],
      [[['de81a00dcd67a045aa256d103baac836', 'en_fr_2023q1.md']]],
    ],
  ],
  null,
  'en',
  null,
  null,
  null,
  1,
  [],
  [['en'], null, [1], ['en']],
];

export const ENGLISH_PHRASE_TO_JAPANESE: unknown = [
  [
    ['こんにちは世界', 'Hello world', null, null, 10],
    [null, null, "Kon'nichiwa sekai"],
  ],
  null,
  'en',
  null,
  null,
  null,
  0.76348495,
  [],
  [['en'], null, [0.76348495], ['en']],
];
