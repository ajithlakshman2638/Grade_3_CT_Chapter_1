/* ==========================================================
   content.js - every word, puzzle and answer in the game.
   Source: CBSE CT Class 3 Handbook, Chapter 1 "What's in a Name?"
   qid G3-C1-A1..A4 = Activity prompts, Q01..Q13 = Questions,
   TS = Thinking Spot, -V = new variant made for this game.
   After editing words marked vo:, delete the clip and run
   python tools/make_vo.py
   ========================================================== */
(function (root) {
  'use strict';
  var App = root.App = root.App || {};

  /* set to false if the LMS should decide which class opens */
  App.LOCK_ORDER = true;

  /* one coin for every level, one for the Grand Gate */
  App.BADGES = {
    L1: { name: 'Key Keeper',     for: 'Level 1: cracked secret keys' },
    L2: { name: 'Word Hunter',    for: 'Level 2: found hidden names' },
    L3: { name: 'Shape Speller',  for: 'Level 3: spelt with shape letters' },
    L4: { name: 'Rule Builder',   for: 'Level 4: found hidden keys' },
    L5: { name: 'Clue Solver',    for: 'Level 5: solved clues and tags' },
    L6: { name: 'Sharp Eye',      for: 'Level 6: spotted the odd ones' },
    hero: { name: 'Name Detective', for: 'Opened the Grand Gate' }
  };

  App.SKILLS = {
    AL: 'Algorithmic Thinking', DE: 'Decomposition',
    AB: 'Abstract Thinking', PR: 'Pattern Recognition'
  };

  var S = [];

  /* ---------------- Ci : Secret Dock ---------------- */
  S.push({
    id: 'Ci', name: 'Secret Dock', sub: 'Meet the secret code', colour: '#3d9bff', scene: 'dock',
    screens: [
      { id: 'ci1', type: 'story', scene: 'festival', skill: 'AL',
        task: 'Tonight is the Lantern Festival!',
        title: 'The Jumble Wind',
        text: 'Whoosh! A wind mixed up every name on Alphabet Island.',
        vo: 'Welcome to Alphabet Island. Tonight is the Lantern Festival. But whoosh! The Jumble Wind mixed up every name.' },
      { id: 'ci2', type: 'story', scene: 'owl', skill: 'AL',
        task: 'Ollie the owl needs your help.',
        title: 'You are the Name Detective',
        text: 'Fix the names. Light all 6 lanterns.',
        vo: 'I am Ollie the owl. You are our Name Detective. Fix the names and light all six lanterns. I will show you first.' },
      { id: 'cij', type: 'journey', skill: 'AL', task: 'Five classes lead to the Grand Gate.',
        vo: 'Here is our journey. First you meet the code. Then two classes with three levels each. Then a recap, and last, the Grand Gate.' },
      { id: 'ciw', type: 'howto', skill: 'AL', task: 'Light lanterns and win coins.',
        vo: 'Every level you finish lights one lantern and wins a coin. Make few slips to win three stars.' },
      { id: 'ci3', type: 'tour', skill: 'AL',
        task: 'Meet your detective tools.',
        steps: [
          { sel: '#coach',    text: 'Ollie talks to you here.' },
          { sel: '#btnSay',   text: 'Tap here to hear it again.' },
          { sel: '#btnHint',  text: 'Stuck? Tap Hint. It is free.' },
          { sel: '#btnCheck', text: 'Tap Check to test your answer.' },
          { sel: '#btnBack',  text: 'Back takes you to the last step.' },
          { sel: '#btnNext',  text: 'Next moves you forward.' }
        ],
        vo: 'These are your detective tools. Press Next to see each one.' },
      { id: 'ci4', type: 'teach', skill: 'AL',
        task: 'A code changes letters using a rule.',
        visual: { kind: 'codepair', plain: 'CAT', coded: 'DBU', key: 1 },
        note: 'Each letter moved 1 step forward.',
        vo: 'A code changes letters using a rule. Look. Cat becomes D B U. Each letter moved one step forward. Hiding a word like this is called encode. Getting it back is called decode.',
        words: [['Encode', 'hide the word'], ['Decode', 'get it back'], ['Key', 'how many steps']],
        check: { q: 'What is the key here?', opts: ['1', '3', '5'], a: 0,
          why: ['Yes! C to D is 1 step.', 'Count C to D. It is not 3 steps.', 'Count C to D. It is not 5 steps.'] } },
      { id: 'ci5', type: 'teach', skill: 'AL',
        task: 'After Z, we start again at A.',
        visual: { kind: 'wrap' },
        note: 'The alphabet is a circle.',
        vo: 'The alphabet is like a circle. After Z comes A again.',
        check: { q: 'Z moves 1 step. It becomes?', opts: ['Y', 'A', 'Z'], a: 1,
          why: ['Y is one step back.', 'Yes! Z goes round to A.', 'It must move 1 step.'] } },
      { id: 'ci6', type: 'wheel', skill: 'AL',
        task: 'Turn the wheel. Try 3 different keys.',
        word: 'SUN',
        vo: 'This is your secret wheel. Turn it and watch the word change. Try three different keys.',
        hint: 'Tap the plus button, or a quick key.' },
      { id: 'ci7', type: 'ido', skill: 'AL', qid: 'G3-C1-A1',
        task: 'Watch Ollie fill the shift table.',
        vo: 'Watch me fill the shift table. Then we check by going back.',
        steps: [
          { say: 'Start with the normal alphabet.', visual: { kind: 'table', rows: 0 } },
          { say: 'Shift 1: A becomes B. Z becomes A.', visual: { kind: 'table', rows: 1 } },
          { say: 'Shift 2: A becomes C.', visual: { kind: 'table', rows: 2 } },
          { say: 'Shift 20: A becomes U.', visual: { kind: 'table', rows: 3 } },
          { say: 'Use Shift 1: CAT becomes DBU.', visual: { kind: 'codepair', plain: 'CAT', coded: 'DBU', key: 1 } },
          { say: 'Go back 1 step: DBU is CAT again. Checked!', visual: { kind: 'codepair', plain: 'DBU', coded: 'CAT', key: -1 } }
        ] },
      { id: 'ci8', type: 'build', skill: 'AL', qid: 'G3-C1-A1-V',
        task: 'Hide BEE with key 2.',
        from: 'BEE', key: 2, answer: 'DGG',
        vo: 'Now you try, with me. Move each letter of bee two steps forward.',
        hint: 'Find the letter. Count 2 steps to the right.' },
      { id: 'ciEnd', type: 'end', task: 'You met the secret code!',
        text: 'You can hide a word and get it back.',
        extra: 'This wheel has only a few keys. Banks use much stronger locks.',
        vo: 'Well done! Now you are ready for Word Woods.' }
    ]
  });

  /* ---------------- C1 : Word Woods ---------------- */
  S.push({
    id: 'C1', name: 'Word Woods', sub: 'Codes and hidden words', colour: '#1f9d8b', scene: 'woods',
    levels: [
      { id: 'L1', n: 1, name: 'Secret Keys', first: 'c1a', last: 'c1e' },
      { id: 'L2', n: 2, name: 'Hidden Names', first: 'c1f', last: 'c1i' },
      { id: 'L3', n: 3, name: 'Shape Letters', first: 'c1m', last: 'c1k' }
    ],
    screens: [
      { id: 'c1a', type: 'teach', skill: 'AL',
        task: 'Remember: key means how many steps.',
        visual: { kind: 'codepair', plain: 'DOG', coded: 'FQI', key: 2 },
        note: 'Find key, match letters, wrap, check.',
        vo: 'Welcome to Word Woods. Remember, the key tells us how many steps to move.',
        check: { q: 'To decode, which way do we move?', opts: ['Forward', 'Back'], a: 1,
          why: ['Forward hides the word. Decode goes back.', 'Yes! Decode moves back.'] } },
      { id: 'c1b', type: 'ido', skill: 'AL', qid: 'G3-C1-A2',
        task: 'Hide CAESAR CIPHER with key 3.',
        vo: 'Watch me hide Caesar Cipher with key three. I do one small chunk at a time.',
        steps: [
          { say: 'Key is 3. C moves to F.', visual: { kind: 'codepair', plain: 'C', coded: 'F', key: 3 } },
          { say: 'CAE becomes FDH.', visual: { kind: 'codepair', plain: 'CAE', coded: 'FDH', key: 3 } },
          { say: 'SAR becomes VDU.', visual: { kind: 'codepair', plain: 'SAR', coded: 'VDU', key: 3 } },
          { say: 'CIPHER becomes FLSKHU.', visual: { kind: 'codepair', plain: 'CIPHER', coded: 'FLSKHU', key: 3 } },
          { say: 'Check: go back 3. F is C again!', visual: { kind: 'codepair', plain: 'FDHVDU', coded: 'CAESAR', key: -3 } }
        ] },
      { id: 'c1c', type: 'build', skill: 'AL', qid: 'G3-C1-A2-V',
        task: 'Hide MAP with key 2.',
        from: 'MAP', key: 2, answer: 'OCR',
        vo: 'Let us do one together. Hide map with key two.',
        hint: 'Start at M. Count N, then O.' },
      { id: 'c1d', type: 'ido', skill: 'AL',
        task: 'Which keys change a word?',
        vo: 'Which keys really change a word? Watch with a tiny alphabet of five letters.',
        steps: [
          { say: 'A tiny alphabet has 5 letters.', visual: { kind: 'ring', n: 5, k: 0 } },
          { say: 'Key 0 changes nothing. Not useful.', visual: { kind: 'ring', n: 5, k: 0 } },
          { say: 'Keys 1, 2, 3 and 4 change it.', visual: { kind: 'ring', n: 5, k: 2 } },
          { say: 'Key 5 is a full turn. No change!', visual: { kind: 'ring', n: 5, k: 5 } },
          { say: '5 letters give 4 useful keys.', visual: { kind: 'ring', n: 5, k: 4 } }
        ] },
      { id: 'c1e', type: 'pick', scored: true, skill: 'AL', bloom: 'Apply', qid: 'G3-C1-A4',
        task: 'How many useful keys has our alphabet?',
        visual: { kind: 'ring', n: 26, k: 0 },
        opts: ['26', '52', '25', '50'], a: 2,
        vo: 'Your turn. Our alphabet has twenty six letters. How many useful keys does it have?',
        hint: '5 letters gave 4 useful keys.',
        wrong: ['One of those turns is a full circle.', 'Turning round twice repeats the same keys.', '', 'Turning round twice repeats the same keys.'],
        step: 'Count all turns, then remove the full circle.',
        work: ['The alphabet has 26 letters.', 'Turning 26 steps is a full circle.', '26 take away 1 is 25.'] },
      { id: 'c1f', type: 'ido', skill: 'DE', qid: 'G3-C1-Q01',
        task: 'Find the biggest hidden number name.',
        vo: 'Number names hide inside letters. The letters must touch each other. Watch me find the biggest one.',
        steps: [
          { say: 'Letters of a name must touch.', visual: { kind: 'strip', s: 'FORHLKJLTEMELEVENDSKLFOURSDGSTWENTYSJLSIXTKSEVENL', hi: [] } },
          { say: 'I find ELEVEN. That is 11.', visual: { kind: 'strip', s: 'FORHLKJLTEMELEVENDSKLFOURSDGSTWENTYSJLSIXTKSEVENL', hi: ['ELEVEN'] } },
          { say: 'I find FOUR. That is 4.', visual: { kind: 'strip', s: 'FORHLKJLTEMELEVENDSKLFOURSDGSTWENTYSJLSIXTKSEVENL', hi: ['ELEVEN', 'FOUR'] } },
          { say: 'I find TWENTY, SIX and SEVEN.', visual: { kind: 'strip', s: 'FORHLKJLTEMELEVENDSKLFOURSDGSTWENTYSJLSIXTKSEVENL', hi: ['ELEVEN', 'FOUR', 'TWENTY', 'SIX', 'SEVEN'] } },
          { say: '20 is the biggest!', visual: { kind: 'strip', s: 'FORHLKJLTEMELEVENDSKLFOURSDGSTWENTYSJLSIXTKSEVENL', hi: ['TWENTY'] } }
        ] },
      { id: 'c1g', type: 'span', skill: 'DE', qid: 'G3-C1-Q01-V',
        task: 'Tap F, then R, of FOUR.',
        letters: 'XFOQFOURKU', word: 'FOUR',
        vo: 'Your turn to hunt. Find the word four. Tap its first letter, then its last letter.',
        hint: 'F, O, U, R must sit side by side.' },
      { id: 'c1h', type: 'ido', skill: 'AB', qid: 'G3-C1-Q07',
        task: 'Put names in dictionary order.',
        vo: 'Dictionary order means A B C order of the letters, not number size. Watch.',
        steps: [
          { say: 'Here are FIVE, SIX, EIGHT and NINE.', visual: { kind: 'cards', items: ['FIVE', 'SIX', 'EIGHT', 'NINE'] } },
          { say: 'Look at first letters: E, F, N, S.', visual: { kind: 'cards', items: ['FIVE', 'SIX', 'EIGHT', 'NINE'], mark: 1 } },
          { say: 'E comes first, so EIGHT leads.', visual: { kind: 'cards', items: ['EIGHT', 'FIVE', 'NINE', 'SIX'], mark: 1 } },
          { say: 'So FIVE comes second.', visual: { kind: 'cards', items: ['EIGHT', 'FIVE', 'NINE', 'SIX'], win: 1 } }
        ] },
      { id: 'c1i', type: 'order', skill: 'AB', qid: 'G3-C1-Q07-V',
        task: 'Put these in dictionary order.',
        items: ['TWO', 'THREE', 'TEN'], answer: ['TEN', 'THREE', 'TWO'],
        vo: 'All three start with T. So look at the next letter.',
        hint: 'Compare the second letters: E, H, W.' },
      { id: 'c1m', type: 'ido', skill: 'DE',
        task: 'Keep only the circle letters.',
        vo: 'Some shapes hide letters. Watch me keep only the circle letters and build a word.',
        steps: [
          { say: 'Six shapes hide six letters.', visual: { kind: 'shapes', tiles: [['O','circle'],['B','square'],['N','circle'],['K','triangle'],['E','circle'],['M','square']] } },
          { say: 'I keep the circles: O, N, E.', visual: { kind: 'cards', items: ['O', 'N', 'E'] } },
          { say: 'O, N, E spell ONE!', visual: { kind: 'cards', items: ['ONE'], win: 0 } }
        ] },
      { id: 'c1j', type: 'filter', skill: 'DE', qid: 'G3-C1-Q08-V',
        task: 'Tap circles only, then build TWO.',
        tiles: [['T','circle'],['A','square'],['W','circle'],['R','triangle'],['O','circle'],['E','square']],
        word: 'TWO',
        vo: 'Some shapes hide letters. Keep only the letters in circles. Then build the word two.',
        hint: 'Tap each round shape. Then build the word.' },
      { id: 'c1k', type: 'pick', scored: true, skill: 'DE', bloom: 'Apply', qid: 'G3-C1-Q08',
        task: 'Which number can the circle letters spell?',
        visual: { kind: 'shapes', tiles: [['E','circle'],['F','squircle'],['V','octagon'],['X','drop'],['I','circle'],['S','drop'],['N','circle'],['O','octagon'],['N','circle']] },
        opts: ['1 ONE', '5 FIVE', '9 NINE', '6 SIX'], a: 2,
        vo: 'Your turn. Which number name can you build with the circle letters only?',
        hint: 'Tap the round shapes to collect their letters.',
        wrong: ['Is the O inside a circle? Look again.', 'F and V are not in circles.', '', 'S and X are not in circles.'],
        step: 'Collect the circle letters: E, I, N, N.',
        work: ['Circles hold E, I, N and N.', 'Drop all other shapes.', 'E, I, N, N spell NINE.'] },
      { id: 'c1End', type: 'end', task: 'Word Woods is complete!',
        text: 'You found codes and hidden words.', vo: 'Great work! Three lanterns are shining in Word Woods.' }
    ]
  });

  /* ---------------- C2 : Rule Workshop ---------------- */
  S.push({
    id: 'C2', name: 'Rule Workshop', sub: 'Rules, clues and odd ones', colour: '#f6a800', scene: 'workshop',
    levels: [
      { id: 'L4', n: 4, name: 'Rule Keys', first: 'c2a', last: 'c2c' },
      { id: 'L5', n: 5, name: 'Clues and Tags', first: 'c2d', last: 'c2i' },
      { id: 'L6', n: 6, name: 'Odd Ones Out', first: 'c2j', last: 'c2n' }
    ],
    screens: [
      { id: 'c2a', type: 'teach', skill: 'AL',
        task: 'A rule works the same every time.',
        visual: { kind: 'codepair', plain: 'DA', coded: 'FC', key: 2 },
        note: 'Count from D to F to find the key.',
        vo: 'Welcome to the Rule Workshop. A rule is something that works the same every time. To find a missing key, count the steps from one letter to the other.',
        check: { q: 'B became E. What is the key?', opts: ['2', '3', '4'], a: 1,
          why: ['Count: C, D, E. That is more than 2.', 'Yes! C, D, E is 3 steps.', 'Count: C, D, E. That is less than 4.'] } },
      { id: 'c2b', type: 'ido', skill: 'AL', qid: 'G3-C1-A3',
        task: 'Find the key of a secret.',
        vo: 'Here is a secret message with no key. Watch me find it.',
        steps: [
          { say: 'THIS became ESTD. Key?', visual: { kind: 'codepair', plain: 'THIS', coded: 'ESTD', key: '?' } },
          { say: 'Count T to E, going round after Z.', visual: { kind: 'count', from: 'T', to: 'E' } },
          { say: 'It takes 11 steps.', visual: { kind: 'codepair', plain: 'THIS', coded: 'ESTD', key: 11 } },
          { say: 'Check: H plus 11 is S. Yes!', visual: { kind: 'count', from: 'H', to: 'S' } }
        ] },
      { id: 'c2c', type: 'dial', scored: true, skill: 'AL', bloom: 'Analyse', qid: 'G3-C1-A3-V',
        task: 'Find the key. Turn the dial.',
        plain: 'BIRD', coded: 'GNWI', a: 5,
        vo: 'Your turn. Bird became G N W I. Find the key.',
        hint: 'Count the steps from B to G.',
        step: 'Count C, D, E, F, G.',
        work: ['B to G is 5 steps.', 'I to N is also 5 steps.', 'The key is 5.'] },
      { id: 'c2d', type: 'ido', skill: 'DE', qid: 'G3-C1-Q02',
        task: "Solve Roy's number clues.",
        vo: 'A, E, I, O and U are vowels. All other letters are consonants. Watch me solve the clues.',
        steps: [
          { say: 'Clue 1: the name has 3 letters.', visual: { kind: 'cards', items: ['ONE', 'TWO', 'SIX', 'TEN'] } },
          { say: 'Clue 2: vowels are double the consonants.', visual: { kind: 'vowels', words: ['ONE'] } },
          { say: 'TWO, SIX, TEN have just 1 vowel.', visual: { kind: 'vowels', words: ['TWO', 'SIX', 'TEN'] } },
          { say: "ONE fits! Roy's number is 1.", visual: { kind: 'vowels', words: ['ONE'] } }
        ] },
      { id: 'c2e', type: 'pick', scored: true, skill: 'DE', bloom: 'Apply', qid: 'G3-C1-Q08-V2',
        task: 'Which name can the circle letters spell?',
        visual: { kind: 'shapes', tiles: [['S','circle'],['T','square'],['N','triangle'],['I','circle'],['O','squircle'],['X','circle'],['W','triangle'],['E','circle'],['V','square']] },
        opts: ['10 TEN', '6 SIX', '1 ONE', '2 TWO'], a: 1,
        vo: 'Which number name can you build with the circle letters only?',
        hint: 'Tap the round shapes first.',
        wrong: ['T and N are not in circles.', '', 'O and N are not in circles.', 'T, W and O are not in circles.'],
        step: 'Circle letters are S, I, X and E.',
        work: ['Circles hold S, I, X and E.', 'SIX uses S, I and X.'] },
      { id: 'c2f', type: 'ido', skill: 'PR', qid: 'G3-C1-Q03',
        task: 'Find the lantern tag rule.',
        vo: 'These tags follow a rule. Watch the dark ball and the white ball.',
        steps: [
          { say: 'Look at the balls and the tags.', visual: { kind: 'balls', items: [[8,0,5,1,'FIVE8'],[4,1,2,0,'FOUR2'],[6,1,7,0,'SIX7']] } },
          { say: 'The dark ball is written as a word.', visual: { kind: 'balls', items: [[8,0,5,1,'FIVE8'],[4,1,2,0,'FOUR2'],[6,1,7,0,'SIX7']] } },
          { say: 'The white ball stays a digit.', visual: { kind: 'balls', items: [[8,0,5,1,'FIVE8'],[4,1,2,0,'FOUR2'],[6,1,7,0,'SIX7']] } },
          { say: 'So 9 and dark 3 make THREE9.', visual: { kind: 'balls', items: [[9,0,3,1,'THREE9']] } }
        ] },
      { id: 'c2g', type: 'pick', scored: true, skill: 'PR', bloom: 'Apply', qid: 'G3-C1-Q03-V',
        task: 'Which tag comes next?',
        visual: { kind: 'balls', items: [[7,0,4,1,'FOUR7'],[2,1,6,0,'TWO6'],[8,0,1,1,'?']] },
        opts: ['EIGHT1', 'ONE8', 'ONE1', '8ONE'], a: 1,
        vo: 'Your turn. Which tag belongs under the last two balls?',
        hint: 'Dark ball: word. White ball: digit.',
        wrong: ['8 is white, so it stays a digit.', '', 'The digit must come from the white ball.', 'The word comes first.'],
        step: 'The dark ball is 1. Write it as a word.',
        work: ['Dark ball 1 becomes ONE.', 'White ball stays 8.', 'Word first: ONE8.'] },
      { id: 'c2h', type: 'ido', skill: 'AL', qid: 'G3-C1-Q04',
        task: 'The counting machine.',
        vo: 'This machine counts. The word says where to start. The number says how many to say.',
        steps: [
          { say: 'ONE-3: start at 1, say 3 numbers.', visual: { kind: 'machine', in: 'ONE-3', out: '1  2  3' } },
          { say: 'SIX-4: start at 6, say 4 numbers.', visual: { kind: 'machine', in: 'SIX-4', out: '6  7  8  9' } },
          { say: 'THREE-5: start at 3, say 5 numbers.', visual: { kind: 'machine', in: 'THREE-5', out: '3  4  5  6  7' } },
          { say: 'So FOUR-3 gives 4 5 6.', visual: { kind: 'machine', in: 'FOUR-3', out: '4  5  6' } }
        ] },
      { id: 'c2i', type: 'pick', scored: true, skill: 'AL', bloom: 'Apply', qid: 'G3-C1-Q04-V',
        task: 'What comes out of the machine?',
        visual: { kind: 'machine', in: 'FIVE-3', out: '?' },
        opts: ['3 4 5', '6 7 8', '5 6 7', '5 6 7 8'], a: 2,
        vo: 'Your turn. What comes out for five dash three?',
        hint: 'Start at FIVE. Say 3 numbers.',
        wrong: ['Start at the word, not at the number.', 'Count the start number too.', '', 'Say only 3 numbers.'],
        step: 'The first number out is 5.',
        work: ['Start at 5.', 'Say 3 numbers: 5, 6, 7.'] },
      { id: 'c2j', type: 'pick', skill: 'AB', qid: 'G3-C1-Q06',
        task: 'Find the odd one out.',
        opts: ['icon:bike', 'icon:plane', 'icon:scooter', 'icon:car'], a: 1,
        labels: ['Motorbike', 'Airplane', 'Scooter', 'Car'],
        vo: 'Three of these share something. One is different. Think about where they travel.',
        hint: 'Which one flies in the sky?',
        wrong: ['A motorbike runs on the road, like two others.', '', 'A scooter runs on the road, like two others.', 'A car runs on the road, like two others.'],
        right: 'Yes! The airplane flies. The others use roads.' },
      { id: 'c2k', type: 'pick', scored: true, skill: 'AB', bloom: 'Analyse', qid: 'G3-C1-Q06-V',
        task: 'Find the odd one out.',
        opts: ['icon:bus', 'icon:train', 'icon:car', 'icon:boat'], a: 3,
        labels: ['Bus', 'Train', 'Car', 'Boat'],
        vo: 'Which one is different from the others?',
        hint: 'Where does each one travel?',
        wrong: ['A bus travels on land.', 'A train travels on land.', 'A car travels on land.', ''],
        step: 'Three travel on land. One does not.',
        work: ['Bus, train and car travel on land.', 'A boat travels on water.'] },
      { id: 'c2l', type: 'multi', skill: 'DE', qid: 'G3-C1-Q13',
        task: 'Tap digits with 5-letter names.',
        opts: ['1', '2', '3', '4', '5', '6', '7', '8', '9'], a: [2, 6, 7],
        vo: 'Spell each digit. Tap all the digits whose names have exactly five letters.',
        hint: 'Count each letter, even repeats. NINE has 4.',
        right: 'THREE, SEVEN, EIGHT. That is 3 numbers!' },
      { id: 'c2m', type: 'pick', skill: 'DE', qid: 'G3-C1-Q12',
        task: 'Which name has just one vowel?',
        opts: ['1 ONE', '2 TWO', '5 FIVE', '9 NINE'], a: 1,
        vo: 'Which number name has exactly one vowel?',
        hint: 'Count A, E, I, O, U in each name.',
        wrong: ['ONE has O and E.', '', 'FIVE has I and E.', 'NINE has I and E.'],
        right: 'Yes! TWO has only O.' },
      { id: 'c2n', type: 'pick', scored: true, skill: 'DE', bloom: 'Apply', qid: 'G3-C1-Q12-V',
        task: 'Which name has just one vowel?',
        opts: ['3 THREE', '7 SEVEN', '10 TEN', '9 NINE'], a: 2,
        vo: 'Your turn. Which of these has exactly one vowel?',
        hint: 'Count the vowels. Count repeats too.',
        wrong: ['THREE has two Es.', 'SEVEN has two Es.', '', 'NINE has I and E.'],
        step: 'Say each letter and count the vowels.',
        work: ['THREE, SEVEN and NINE have 2 vowels.', 'TEN has only E.'] },
      { id: 'c2End', type: 'end', task: 'Rule Workshop is complete!',
        text: 'You used rules and clues.', vo: 'Wonderful! All six lanterns are shining.' }
    ]
  });

  /* ---------------- Cc : Festival Square ---------------- */
  S.push({
    id: 'Cc', name: 'Festival Square', sub: 'Put it all together', colour: '#ee2d73', scene: 'square',
    screens: [
      { id: 'cca', type: 'teach', skill: 'AL',
        task: 'Good detectives follow steps in order.',
        visual: { kind: 'cards', items: ['Look at examples', 'Spot the rule', 'Use the rule', 'Check'], arrows: true },
        note: 'Codes, words, rules, clues: go step by step.',
        vo: 'Welcome to Festival Square. You solved codes, words, rules and clues. Good detectives follow steps in order.',
        check: { q: 'What is the last step?', opts: ['Check', 'Guess'], a: 0,
          why: ['Yes! Always check.', 'Detectives do not guess. They check.'] } },
      { id: 'ccb', type: 'order', skill: 'AL', qid: 'G3-C1-CC-V1',
        task: 'Put the code steps in order.',
        items: ['Wrap after Z', 'Find the key', 'Check', 'Move each letter'],
        answer: ['Find the key', 'Move each letter', 'Wrap after Z', 'Check'],
        vo: 'Build the code method. Put the four steps in order.',
        hint: 'First you need to know how many steps.' },
      { id: 'ccc', type: 'ido', skill: 'PR', qid: 'G3-C1-Q05',
        task: 'Which piece does the box choose?',
        vo: 'This box picks one piece. Watch me count the matching pieces.',
        steps: [
          { say: 'The box holds many pieces.', visual: { kind: 'tray', items: ['fsq','ftrid','opentrid','fsq','ftrid','ftrid'], out: '?' } },
          { say: 'Count same outer and same inner shape.', visual: { kind: 'tray', items: ['fsq','ftrid','opentrid','fsq','ftrid','ftrid'], out: '?' } },
          { say: 'The black triangle with dot: 3 times.', visual: { kind: 'tray', items: ['fsq','ftrid','opentrid','fsq','ftrid','ftrid'], out: 'ftrid', hi: 'ftrid' } },
          { say: 'The most common piece comes out!', visual: { kind: 'tray', items: ['fpent','otri','fpent','fdia','otri','otri'], out: 'otri', hi: 'otri' } }
        ] },
      { id: 'ccd', type: 'pick', scored: true, skill: 'PR', bloom: 'Analyse', qid: 'G3-C1-Q05-V',
        task: 'Which piece comes out of this box?',
        visual: { kind: 'tray', items: ['ocirc','fsqd','pent','fsqd','ocirc','fsqd','fsqd','pent'], out: '?' },
        opts: ['shape:ocirc', 'shape:pent', 'shape:fsqd', 'shape:fdia'], a: 2,
        labels: ['Circle with dot', 'Pentagon with diamond', 'Black square with dot', 'Black diamond with dot'],
        vo: 'Your turn. Which piece comes out of this box?',
        hint: 'Count each kind of piece.',
        wrong: ['There are only 2 of those.', 'There are only 2 of those.', '', 'That piece is not in the box.'],
        step: 'Count the black squares with a dot.',
        work: ['Circle with dot: 2.', 'Pentagon: 2.', 'Black square: 4. It wins!'] },
      { id: 'cce', type: 'multi', skill: 'DE', qid: 'G3-C1-TS', bonus: true,
        task: 'Bonus: tap every day Raj could go.',
        note: 'Raj did not go Monday, Wednesday or Thursday. Aryan went Friday. Rahul went Sunday. All went on different days.',
        opts: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], a: [1, 5],
        vo: 'Thinking spot! Raj, Aryan and Rahul went on different days. Tap every day Raj could have gone.',
        hint: 'Cross out days Raj did not go, then taken days.',
        right: 'Tuesday or Saturday. Super thinking!' },
      { id: 'ccr', type: 'reflect', skill: 'AL', task: 'Think about what you learnt.',
        items: ['I can hide a word with a key and get it back.', 'I can find a number name hiding in letters.', 'I can spell with the circle letters only.', 'I can find a rule and use it.', 'I can use clues to find the odd one.'],
        vo: 'Think about what you can do now. Tap each sentence you feel sure about.' },
      { id: 'ccf', type: 'confidence', task: 'How sure do you feel now?',
        vo: 'How sure do you feel about these puzzles? Pick one face. There is no wrong answer.' },
      { id: 'ccEnd', type: 'end', task: 'Festival Square is complete!',
        text: 'You are ready for the Grand Gate.',
        extra: 'Sorting by a rule helps at home too, like arranging books.',
        vo: 'Fantastic! Your recap is done. Only the Grand Gate is left.' }
    ]
  });

  /* ---------------- IA : Grand Lantern Gate ---------------- */
  S.push({
    id: 'IA', name: 'Grand Gate', sub: '10 final missions', colour: '#8a3fc4', scene: 'gate', assess: true,
    screens: [
      { id: 'ia0', type: 'iaIntro', task: '10 missions open the Grand Gate.',
        vo: 'This is the Grand Gate. Finish ten missions on your own. You may change any answer before you open the gate. There are no hints here.' },
      { id: 'ia1', type: 'dial', mission: 'The Locked Chest', skill: 'AL', bloom: 'Analyse', qid: 'G3-C1-A3-V2',
        task: 'Turn the dial to the key.',
        plain: 'MOON', coded: 'TVVU', a: 7, prop: 'chest',
        vo: 'Mission one. Moon became T V V U. Set the dial to the key.',
        work: ['M to T is 7 steps.', 'O to V is also 7 steps.', 'The key is 7.'] },
      { id: 'ia2', type: 'pick', mission: 'Balloon Clues', skill: 'DE', bloom: 'Analyse', qid: 'G3-C1-Q02-V',
        task: 'Pick the balloon that fits both clues.',
        note: '4 letters. Two vowels sit side by side.',
        style: 'balloon', opts: ['FIVE', 'NINE', 'FOUR', 'THREE'], a: 2,
        vo: 'Mission two. Pick the balloon whose name has four letters, with two vowels side by side.',
        work: ['THREE has 5 letters, so drop it.', 'FIVE and NINE keep their vowels apart.', 'FOUR has O and U together.'] },
      { id: 'ia3', type: 'span', mission: 'The Letter Train', skill: 'DE', bloom: 'Analyse', qid: 'G3-C1-Q09-V',
        task: 'Tap first and last letter of the name.',
        note: 'One number name hides here. Its letters touch.',
        letters: 'TWXOSVENSEVENOGH', word: 'SEVEN',
        vo: 'Mission three. One number name hides in the train. Its letters touch. Tap its first letter, then its last.',
        work: ['Read the train left to right.', 'S, E, V, E, N sit side by side.', 'SVEN is missing an E.'] },
      { id: 'ia4', type: 'pick', mission: 'Broken Signboard', skill: 'DE', bloom: 'Analyse', qid: 'G3-C1-Q10-V',
        task: 'Which sign CANNOT be lit?',
        note: 'You may use a letter again and again.',
        visual: { kind: 'jumble', letters: ['T','W','O','N','E','H','R'] },
        style: 'sign', opts: ['1 ONE', '2 TWO', '9 NINE', '3 THREE'], a: 2,
        vo: 'Mission four. Which number name cannot be spelt with these letters? You may use a letter again.',
        work: ['The letters are T, W, O, N, E, H, R.', 'NINE needs the letter I.', 'There is no I.'] },
      { id: 'ia5', type: 'pick', mission: 'The Rule Tower', skill: 'PR', bloom: 'Analyse', qid: 'G3-C1-Q11-V',
        task: 'Choose the next block of the tower.',
        visual: { kind: 'series', items: [['2','THREE','5','bot'],['4','FIVE','NINE','top'],['6','SEVEN','13','bot'],['8','NINE','SEVENTEEN','top'],null] },
        style: 'block', opts: ['block:10|ELEVEN|21|bot', 'block:10|ELEVEN|19|bot', 'block:TEN|11|21|bot', 'block:10|ELEVEN|21|top'], a: 0,
        labels: ['10, ELEVEN, 21 below', '10, ELEVEN, 19 below', 'TEN, 11, 21 below', '10, ELEVEN, 21 above'],
        vo: 'Mission five. Look at the tower. Choose the block that comes next.',
        work: ['The numbers go on: 10, then ELEVEN.', '10 and 11 add to 21.', 'The diamond goes below, as a digit.'] },
      { id: 'ia6', type: 'multi', mission: 'Firefly Jars', skill: 'DE', bloom: 'Apply', qid: 'G3-C1-Q13-V',
        task: 'Tap every jar with a 4-letter name.',
        note: 'Spell each digit. Count every letter.',
        style: 'jar', opts: ['1', '2', '3', '4', '5', '6', '7', '8', '9'], a: [3, 4, 8],
        vo: 'Mission six. Tap every jar whose number name has exactly four letters.',
        work: ['FOUR, FIVE and NINE have 4 letters.', 'ONE, TWO, SIX have 3.', 'THREE, SEVEN, EIGHT have 5.'] },
      { id: 'ia7', type: 'pick', mission: 'Number Treasure', skill: 'DE', bloom: 'Analyse', qid: 'G3-C1-Q01-V2',
        task: 'Pick the biggest hidden number.',
        note: 'The letters of a name must touch.',
        visual: { kind: 'strip', s: 'KPNINEMTHIRTEENRSIXQLFIVEDTWOB', hi: [] },
        style: 'sign', opts: ['9', '13', '30', '6'], a: 1,
        vo: 'Mission seven. Number names are hiding in these letters. Pick the biggest one.',
        work: ['NINE, THIRTEEN, SIX, FIVE and TWO hide here.', 'THIRTY is not there.', '13 is the biggest.'] },
      { id: 'ia8', type: 'pick', mission: 'Lantern Tags', skill: 'PR', bloom: 'Apply', qid: 'G3-C1-Q03-V2',
        task: 'Which tag comes next?',
        visual: { kind: 'balls', items: [[3,1,9,0,'THREE9'],[5,0,8,1,'EIGHT5'],[6,0,2,1,'?']] },
        opts: ['SIX2', 'TWO6', '2SIX', 'TWO2'], a: 1,
        vo: 'Mission eight. Look at the balls and tags. Which tag comes next?',
        work: ['The dark ball is written as a word.', 'The white ball stays a digit.', 'Dark 2 and white 6 make TWO6.'] },
      { id: 'ia9', type: 'pick', mission: 'The Shape Box', skill: 'PR', bloom: 'Analyse', qid: 'G3-C1-Q05-V2',
        task: 'Which piece comes out of this box?',
        visual: { kind: 'tray', items: ['otri','fpent','ocirc','otri','fpent','otri','ocirc'], out: '?' },
        opts: ['shape:ocirc', 'shape:otri', 'shape:fpent', 'shape:ftrid'], a: 1,
        labels: ['Circle with dot', 'Circle with triangle', 'Black pentagon', 'Black triangle with dot'],
        vo: 'Mission nine. Which piece comes out of this box?',
        work: ['Circle with dot: 2.', 'Black pentagon: 2.', 'Circle with triangle: 3. It comes out.'] },
      { id: 'ia10', type: 'pick', mission: 'The Library Shelf', skill: 'AB', bloom: 'Analyse', qid: 'G3-C1-Q07-V2',
        task: 'Which word comes FIRST in A B C?',
        note: 'Say A, B, C... Which yellow letter do you say first?',
        visual: { kind: 'strip', s: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', hi: ['T', 'F', 'O'] },
        style: 'sign', opts: ['<span><em>T</em>EN</span>', '<span><em>F</em>OUR</span>', '<span><em>O</em>NE</span>'], labels: ['TEN', 'FOUR', 'ONE'], a: 1,
        vo: 'Mission ten. Say your A B C. Which yellow letter comes first? Tap the word that starts with it.',
        work: ['The words start with T, F and O.', 'Say A, B, C. You reach F before O and T.', 'So FOUR comes first.'] },
      { id: 'iaGate', type: 'gate', task: 'Check your missions, then open the gate.',
        vo: 'Look at your missions. When you are ready, open the gate.' },
      { id: 'iaReport', type: 'report', task: 'The Grand Gate is open!',
        vo: 'The gate is open and all the lanterns are glowing. Thank you, Name Detective.' }
    ]
  });

  App.STATIONS = S;

  /* voice list: screen clips are named after the screen id */
  App.VO = [];
  S.forEach(function (st) {
    st.screens.forEach(function (sc) {
      if (sc.vo) App.VO.push({ id: sc.id, voice: 'guide', text: sc.vo });
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
