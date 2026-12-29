/**
 * Table World – 20 Magical Multiplication Worlds Dataset
 * Brand: KiddoPlay.in | Tagline: Don't Just Memorize. Play, Sing and Remember!
 * Zero paid APIs, 100% local data, English + Hindi table wordings.
 */
(function () {
  "use strict";

  const WORLDS = [
    {
      num: 1, name: "Sunny Seed Meadow", emoji: "🌻", item: "🌱", itemName: "seed",
      buddy: "Pip the Sprout", buddyEmoji: "🐣",
      desc: "Every pot gets 1 bright seed!",
      c1: "#16a34a", c2: "#facc15", bg1: "#fef9c3", bg2: "#dcfce7", badge: "#15803d",
      patternTip: "Multiplying by 1 keeps every number the same!"
    },
    {
      num: 2, name: "Twin Island", emoji: "🏝️", item: "🥥", itemName: "coconut",
      buddy: "Kiki the Twin Crab", buddyEmoji: "🦀",
      desc: "Double the fun in pairs of two!",
      c1: "#0284c7", c2: "#38bdf8", bg1: "#e0f2fe", bg2: "#fef3c7", badge: "#0369a1",
      patternTip: "Table of 2 is just doubling — every answer is even!"
    },
    {
      num: 3, name: "Dinosaur Jungle", emoji: "🦕", item: "🦖", itemName: "dinosaur",
      buddy: "Rexy the Dino", buddyEmoji: "🦕",
      desc: "Stomp by threes through dino land!",
      c1: "#15803d", c2: "#f97316", bg1: "#dcfce7", bg2: "#fef9c3", badge: "#166534",
      patternTip: "Add 3 each step — the digits always add up to 3, 6, or 9!"
    },
    {
      num: 4, name: "Magical Train", emoji: "🚂", item: "🚃", itemName: "carriage",
      buddy: "Choo-Choo Charlie", buddyEmoji: "🧑‍✈️",
      desc: "All aboard the 4-wheel express!",
      c1: "#dc2626", c2: "#facc15", bg1: "#fee2e2", bg2: "#fef3c7", badge: "#b91c1c",
      patternTip: "Double a number, then double it again to get ×4!"
    },
    {
      num: 5, name: "Candy Kingdom", emoji: "🍭", item: "🍬", itemName: "candy",
      buddy: "Lulu the Lollipop", buddyEmoji: "🧁",
      desc: "Sweet jumps ending in 5 or 0!",
      c1: "#db2777", c2: "#f472b6", bg1: "#fce7f3", bg2: "#fff7ed", badge: "#be185d",
      patternTip: "Table of 5 always ends in 5 or 0 — super easy to spot!"
    },
    {
      num: 6, name: "Ocean Adventure", emoji: "🐳", item: "🐠", itemName: "fish",
      buddy: "Finley the Dolphin", buddyEmoji: "🐬",
      desc: "Splash with groups of six sea friends!",
      c1: "#0369a1", c2: "#14b8a6", bg1: "#cffafe", bg2: "#dbeafe", badge: "#0e7490",
      patternTip: "Table of 6 is Table of 3 doubled — every answer is even!"
    },
    {
      num: 7, name: "Space Galaxy", emoji: "🚀", item: "⭐", itemName: "star",
      buddy: "Nova the Astro-Pup", buddyEmoji: "🐶",
      desc: "Blast off by sevens across the stars!",
      c1: "#4f46e5", c2: "#a855f7", bg1: "#e0e7ff", bg2: "#f3e8ff", badge: "#4338ca",
      patternTip: "Think of days in a week! 2 weeks = 14 days, 3 weeks = 21!"
    },
    {
      num: 8, name: "Animal Safari", emoji: "🦁", item: "🦒", itemName: "giraffe",
      buddy: "Simba the Cub", buddyEmoji: "🦁",
      desc: "Spot eight safari pals at every stop!",
      c1: "#d97706", c2: "#65a30d", bg1: "#fef3c7", bg2: "#ecfccb", badge: "#b45309",
      patternTip: "Double three times! Or add 10 and take away 2 each step!"
    },
    {
      num: 9, name: "Treasure Island", emoji: "🗺️", item: "💎", itemName: "gem",
      buddy: "Captain Goldie", buddyEmoji: "🦜",
      desc: "Unlock nine sparkling gems per chest!",
      c1: "#b45309", c2: "#0891b2", bg1: "#fef9c3", bg2: "#cffafe", badge: "#92400e",
      patternTip: "Secret trick! Digits of 9 × 1 to 9 × 10 always add up to 9!"
    },
    {
      num: 10, name: "Robot City", emoji: "🤖", item: "⚙️", itemName: "gear",
      buddy: "Beep the Bot", buddyEmoji: "🤖",
      desc: "Power up gleaming robots by tens!",
      c1: "#2563eb", c2: "#06b6d4", bg1: "#dbeafe", bg2: "#e0f2fe", badge: "#1d4ed8",
      patternTip: "Just pop a zero on the end — 10 × 6 is simply 60!"
    },
    {
      num: 11, name: "Twin Peaks", emoji: "🏔️", item: "⛺", itemName: "tent",
      buddy: "Echo the Yeti", buddyEmoji: "🐻‍❄️",
      desc: "Climb mirrored mountain peaks!",
      c1: "#0f766e", c2: "#3b82f6", bg1: "#ccfbf1", bg2: "#dbeafe", badge: "#115e59",
      patternTip: "Up to ×9, just repeat the digit: 11 × 4 = 44, 11 × 7 = 77!"
    },
    {
      num: 12, name: "Clockwork Castle", emoji: "🏰", item: "⏰", itemName: "clock",
      buddy: "Tock the Owl", buddyEmoji: "🦉",
      desc: "Count dozens around the castle tower!",
      c1: "#7c3aed", c2: "#eab308", bg1: "#ede9fe", bg2: "#fef9c3", badge: "#6d28d9",
      patternTip: "12 is a dozen! Do Table of 10 plus Table of 2!"
    },
    {
      num: 13, name: "Rainbow Forest", emoji: "🌈", item: "🍄", itemName: "mushroom",
      buddy: "Foxy the Sprite", buddyEmoji: "🦊",
      desc: "Follow glowing trails of thirteen!",
      c1: "#e11d48", c2: "#16a34a", bg1: "#ffe4e6", bg2: "#dcfce7", badge: "#be123c",
      patternTip: "Split 13 into 10 + 3! So 13 × 4 = 40 + 12 = 52!"
    },
    {
      num: 14, name: "Cloud Bakery", emoji: "🧁", item: "🥐", itemName: "pastry",
      buddy: "Chef Berry", buddyEmoji: "🐼",
      desc: "Bake fluffy trays of fourteen treats!",
      c1: "#ea580c", c2: "#ec4899", bg1: "#ffedd5", bg2: "#fce7f3", badge: "#c2410c",
      patternTip: "Table of 14 is double the Table of 7!"
    },
    {
      num: 15, name: "Cricket Stadium", emoji: "🏏", item: "🏆", itemName: "trophy",
      buddy: "Sunny the Skipper", buddyEmoji: "🐯",
      desc: "Score big leaps of fifteen runs!",
      c1: "#16a34a", c2: "#2563eb", bg1: "#dcfce7", bg2: "#dbeafe", badge: "#15803d",
      patternTip: "Table of 15 always ends in 5 or 0 — add 10, then 5!"
    },
    {
      num: 16, name: "Starlight Carnival", emoji: "🎡", item: "🎈", itemName: "balloon",
      buddy: "Bobo the Bear", buddyEmoji: "🐻",
      desc: "Spin sixteen sparkling carnival lights!",
      c1: "#c026d3", c2: "#f59e0b", bg1: "#fae8ff", bg2: "#fef3c7", badge: "#a21caf",
      patternTip: "Table of 16 is double Table of 8! Every answer is even!"
    },
    {
      num: 17, name: "Butterfly Garden", emoji: "🦋", item: "🌸", itemName: "flower",
      buddy: "Flutter the Guide", buddyEmoji: "🦋",
      desc: "Flutter past seventeen blooming petals!",
      c1: "#9333ea", c2: "#10b981", bg1: "#f3e8ff", bg2: "#d1fae5", badge: "#7e22ce",
      patternTip: "Break 17 into 10 + 7 — multiply each part and add!"
    },
    {
      num: 18, name: "Arctic Igloo", emoji: "🐧", item: "❄️", itemName: "snowflake",
      buddy: "Waddle the Penguin", buddyEmoji: "🐧",
      desc: "Slide by eighteens across icy blocks!",
      c1: "#0284c7", c2: "#6366f1", bg1: "#e0f2fe", bg2: "#e0e7ff", badge: "#0369a1",
      patternTip: "Think of 18 as 20 − 2! So 18 × 3 = 60 − 6 = 54!"
    },
    {
      num: 19, name: "Sky Lantern Valley", emoji: "🏮", item: "✨", itemName: "lantern",
      buddy: "Glow the Firefly", buddyEmoji: "🐝",
      desc: "Float nineteen lanterns into the dusk!",
      c1: "#e11d48", c2: "#f59e0b", bg1: "#ffe4e6", bg2: "#fef9c3", badge: "#be123c",
      patternTip: "Easy trick! 19 = 20 − 1! For 19 × 4: 80 − 4 = 76!"
    },
    {
      num: 20, name: "Champion Citadel", emoji: "👑", item: "🥇", itemName: "medal",
      buddy: "King Leo", buddyEmoji: "👑",
      desc: "Conquer the grand table of twenty!",
      c1: "#b81d62", c2: "#fbc42f", bg1: "#fce7f3", bg2: "#fef9c3", badge: "#9d174d",
      patternTip: "Do the Table of 2 and add a zero at the end!"
    }
  ];

  // Hindi words for numbers 1..20 (multipliers & tables)
  const HI_NUM = {
    1: "एक", 2: "दो", 3: "तीन", 4: "चार", 5: "पाँच",
    6: "छह", 7: "सात", 8: "आठ", 9: "नौ", 10: "दस",
    11: "ग्यारह", 12: "बारह", 13: "तेरह", 14: "चौदह", 15: "पंद्रह",
    16: "सोलह", 17: "सत्रह", 18: "अठारह", 19: "उन्नीस", 20: "बीस"
  };

  // Traditional Hindi table chant words for ×1 to ×10
  const HI_MULT = {
    1: "एकम", 2: "दूनी", 3: "तीया", 4: "चौके", 5: "पंजे",
    6: "छक्के", 7: "सत्ते", 8: "अट्ठे", 9: "नवे", 10: "दाहिए"
  };

  // English rhythmic words for ×1..×10
  const EN_NUM = {
    1: "one", 2: "two", 3: "three", 4: "four", 5: "five",
    6: "six", 7: "seven", 8: "eight", 9: "nine", 10: "ten",
    11: "eleven", 12: "twelve", 13: "thirteen", 14: "fourteen", 15: "fifteen",
    16: "sixteen", 17: "seventeen", 18: "eighteen", 19: "nineteen", 20: "twenty"
  };

  const EN_MULT_SING = {
    1: "ones are", 2: "twos are", 3: "threes are", 4: "fours are", 5: "fives are",
    6: "sixes are", 7: "sevens are", 8: "eights are", 9: "nines are", 10: "tens are"
  };

  // Predefined friendly buddy phrases (zero paid AI APIs)
  const BUDDY_LINES = {
    en: {
      welcome: [
        "Welcome to {world}! Let's play, sing, and remember the table of {n}!",
        "Ready to explore {world}? Tap any equation and watch the magic!",
        "Hi friend! I'm {buddy}. Together, the table of {n} is going to be super fun!"
      ],
      tapEq: [
        "Awesome! {m} groups of {n} make {ans}!",
        "Look closely! {n} times {m} equals {ans}!",
        "Great tap! Count them up — that's {ans}!"
      ],
      step: [
        "Great! Let's add {n} more!",
        "Jump! Now we are at {ans}!",
        "Nice climb! {n} more makes {ans}!"
      ],
      correct: [
        "Amazing! You remembered the answer!",
        "Woohoo! Spot on! Keep going!",
        "Brilliant thinking! That's {ans}!",
        "High five! You're a table superstar!"
      ],
      wrong: [
        "Try again. I know you can do it!",
        "Almost there! Count {n} more and try once more!",
        "Good try! Let's look at the pattern together."
      ],
      singStart: [
        "Let's sing the table of {n} together! Clap along!",
        "Feel the beat! Ready, set, sing table {n}!"
      ],
      bossWin: [
        "Hooray! You unlocked the Treasure Chest for Table {n}!",
        "Incredible! You mastered {world}!"
      ],
      posterWin: [
        "Look at that masterpiece! You built the whole table of {n}!",
        "Stamp earned! You are a Table {n} Champion!"
      ]
    },
    hi: {
      welcome: [
        "{world} में स्वागत है! चलो {n} का पहाड़ा मज़े से याद करें!",
        "नमस्ते दोस्त! मैं हूँ {buddy}। चलो शुरू करते हैं!"
      ],
      tapEq: [
        "शाबाश! {n} गुना {m} बराबर {ans}!",
        "बहुत बढ़िया! कुल मिलाकर हुए {ans}!"
      ],
      step: [
        "वाह! चलो {n} और जोड़ें!",
        "उछलो! अब हम {ans} पर पहुँच गए!"
      ],
      correct: [
        "वाह! आपको सही जवाब याद था!",
        "शानदार! बिल्कुल सही जवाब!",
        "कमाल कर दिया! आगे बढ़ते रहो!"
      ],
      wrong: [
        "फिर से कोशिश करो। मुझे पता है आप कर सकते हो!",
        "बस थोड़ा और! {n} और जोड़कर देखो।"
      ],
      singStart: [
        "चलो ताल के साथ {n} का पहाड़ा गाते हैं!",
        "तैयार हो जाओ! शुरू करें पहाड़ा {n}!"
      ],
      bossWin: [
        "वाह! आपने {n} का खज़ाना खोल लिया!",
        "बधाई हो! आप बन गए टेबल {n} चैंपियन!"
      ],
      posterWin: [
        "शानदार पोस्टर! आपने पूरा पहाड़ा {n} बना लिया!",
        "शाबाश! नया स्टार जीत लिया!"
      ]
    }
  };

  function getEquationSpeech(n, m, lang) {
    const ans = n * m;
    if (lang === "hi") {
      const a = HI_NUM[n] || String(n);
      const b = HI_MULT[m] || String(m);
      return `${a} ${b} ${ans}`;
    }
    const enN = EN_NUM[n] || String(n);
    const enM = EN_MULT_SING[m] || `times ${m} is`;
    return `${enN} ${enM} ${ans}`;
  }

  function getEquationDisplayHi(n, m) {
    const ans = n * m;
    const a = HI_NUM[n] || String(n);
    const b = HI_MULT[m] || String(m);
    return `${a} ${b} ${ans}`;
  }

  function getBuddyMessage(lang, kind, ctx) {
    const pool = (BUDDY_LINES[lang] && BUDDY_LINES[lang][kind]) || BUDDY_LINES.en[kind] || ["Keep going!"];
    let msg = pool[Math.floor(Math.random() * pool.length)];
    if (ctx) {
      Object.keys(ctx).forEach((k) => {
        msg = msg.replace(new RegExp(`\\{${k}\\}`, "g"), ctx[k]);
      });
    }
    return msg;
  }

  function getWorld(num) {
    const n = Math.max(1, Math.min(20, parseInt(num, 10) || 2));
    return WORLDS[n - 1];
  }

  window.TableWorldData = {
    WORLDS,
    HI_NUM,
    HI_MULT,
    getWorld,
    getEquationSpeech,
    getEquationDisplayHi,
    getBuddyMessage,
  };
})();
