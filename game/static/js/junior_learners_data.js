/**
 * Junior Learners (Ages 6–9) – Curated Educational Dataset (Easy / Medium / Hard)
 * 100% local, zero paid APIs, zero external assets.
 */
(function () {
  "use strict";

  const GAMES = [
    { id: "number_catcher", title: "Number Catcher", icon: "🫧", desc: "Pop falling bubbles to hit the target!", tag: "Maths", bg: "#dbeafe" },
    { id: "math_duel", title: "Math Duel", icon: "⚡", desc: "Race the friendly Quiz Bot with fast maths!", tag: "Maths", bg: "#fef3c7" },
    { id: "word_scramble", title: "Word Scramble", icon: "🔀", desc: "Rearrange letter tiles to spell the word.", tag: "English", bg: "#fae8ff" },
    { id: "spell_master", title: "Spell Master", icon: "📝", desc: "Spot the exact correct spelling!", tag: "English", bg: "#fce7f3" },
    { id: "science_explorer", title: "Science Explorer", icon: "🔬", desc: "Discover space, body, nature & physics!", tag: "Science", bg: "#dcfce7" },
    { id: "memory_match", title: "Memory Match", icon: "🃏", desc: "Flip and match pairs with fewer moves!", tag: "Logic", bg: "#e0e7ff" },
    { id: "pattern_detective", title: "Pattern Detective", icon: "🔍", desc: "Crack number & shape sequence clues.", tag: "Logic", bg: "#ede9fe" },
    { id: "geography_quest", title: "Geography Quest", icon: "🌍", desc: "Countries, Indian states & landmarks!", tag: "GK", bg: "#cffafe" },
    { id: "grammar_builder", title: "Grammar Builder", icon: "🧱", desc: "Build correct sentences from word tiles!", tag: "English", bg: "#ffedd5" },
    { id: "brain_challenge", title: "Brain Challenge", icon: "🧠", desc: "Odd one out, differences & riddles!", tag: "Logic", bg: "#fee2e2" },
  ];

  const CATEGORIES = [
    { id: "math", title: "Mathematics", icon: "➕", desc: "Add, multiply, divide, fractions & word problems", bg: "#dbeafe" },
    { id: "english", title: "English Learning", icon: "📖", desc: "Spelling, synonyms, grammar & sentence building", bg: "#fce7f3" },
    { id: "science", title: "Science & Nature", icon: "🌱", desc: "Body, solar system, food chains, weather & physics", bg: "#dcfce7" },
    { id: "gk", title: "General Knowledge", icon: "🌏", desc: "Countries, Indian states, landmarks & inventions", bg: "#fef3c7" },
    { id: "logic", title: "Logical Thinking", icon: "🧩", desc: "Patterns, odd one out, differences & brain teasers", bg: "#ede9fe" },
    { id: "computer", title: "Computer Learning", icon: "💻", desc: "Parts, keyboard keys, mouse, safety & sorting", bg: "#cffafe" },
  ];

  const BADGES = [
    { id: "first_win", icon: "✨", title: "First Spark", desc: "Finish your first game!" },
    { id: "math_wiz", icon: "🧮", title: "Math Whiz", desc: "Score 3+ in a Math game." },
    { id: "word_hero", icon: "📚", title: "Word Hero", desc: "Finish Scramble, Spelling, or Grammar." },
    { id: "sci_star", icon: "🚀", title: "Science Star", desc: "Complete Science Explorer." },
    { id: "geo_ace", icon: "🗺️", title: "Globe Trotter", desc: "Complete Geography Quest." },
    { id: "logic_pro", icon: "🧠", title: "Puzzle Master", desc: "Complete Pattern Detective or Brain Challenge." },
    { id: "tech_kid", icon: "💻", title: "Tech Smart", desc: "Finish Input vs Output sorting!" },
    { id: "streak_5", icon: "🔥", title: "Hot Streak", desc: "Get 5 right answers in a row!" },
  ];

  const PRAISE = [
    "Awesome work!", "Brilliant thinking!", "Spot on!", "You nailed it!",
    "Super smart!", "Way to go!", "Keep shining!", "Fantastic!"
  ];

  /* ── SVG Fraction Pie Helper ──────────────────────────────────── */
  function makeFractionSvg(num, den, color = "#3b82f6") {
    const cx = 60, cy = 60, r = 50;
    if (num >= den) {
      return `<svg viewBox="0 0 120 120" width="110" height="110" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="${color}" stroke="#0f1c38" stroke-width="4"/></svg>`;
    }
    let paths = "";
    for (let i = 0; i < den; i++) {
      const a1 = (i / den) * Math.PI * 2 - Math.PI / 2;
      const a2 = ((i + 1) / den) * Math.PI * 2 - Math.PI / 2;
      const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
      const large = 1 / den > 0.5 ? 1 : 0;
      const fill = i < num ? color : "#f1f5f9";
      paths += `<path d="M${cx} ${cy} L${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${fill}" stroke="#0f1c38" stroke-width="3"/>`;
    }
    return `<svg viewBox="0 0 120 120" width="110" height="110" aria-hidden="true">${paths}</svg>`;
  }

  /* ── English Data ─────────────────────────────────────────────── */
  const SCRAMBLE = {
    easy: [
      { word: "APPLE", hint: "Crunchy red or green fruit", emoji: "🍎" },
      { word: "WATER", hint: "We drink it every day", emoji: "💧" },
      { word: "TRAIN", hint: "Runs on railway tracks", emoji: "🚂" },
      { word: "HAPPY", hint: "Opposite of sad", emoji: "😊" },
      { word: "PLANT", hint: "Grows with sun and water", emoji: "🌱" },
      { word: "TIGER", hint: "Big striped wild cat", emoji: "🐯" },
      { word: "CHAIR", hint: "You sit on it", emoji: "🪑" },
      { word: "SMILE", hint: "Happy curve on your face", emoji: "😄" },
    ],
    medium: [
      { word: "PLANET", hint: "Orbits around the Sun", emoji: "🪐" },
      { word: "GARDEN", hint: "Place full of flowers", emoji: "🌷" },
      { word: "SCHOOL", hint: "Where we learn together", emoji: "🏫" },
      { word: "BRIDGE", hint: "Crosses over a river", emoji: "🌉" },
      { word: "FRIEND", hint: "Someone you love playing with", emoji: "🤝" },
      { word: "ORANGE", hint: "A fruit and a colour", emoji: "🍊" },
      { word: "RIVER", hint: "Flowing body of water", emoji: "🏞️" },
      { word: "PENCIL", hint: "Tool for writing and drawing", emoji: "✏️" },
    ],
    hard: [
      { word: "RAINBOW", hint: "Seven colours in the sky", emoji: "🌈" },
      { word: "SCIENCE", hint: "Study of how the world works", emoji: "🔬" },
      { word: "LIBRARY", hint: "Room full of books to read", emoji: "📚" },
      { word: "GIRAFFE", hint: "Tallest animal on Earth", emoji: "🦒" },
      { word: "COMPASS", hint: "Shows North, South, East, West", emoji: "🧭" },
      { word: "VOLCANO", hint: "Mountain with hot lava", emoji: "🌋" },
      { word: "OCTOPUS", hint: "Sea animal with eight arms", emoji: "🐙" },
      { word: "DIAMOND", hint: "Sparkling gem or shape", emoji: "💎" },
    ],
  };

  const SPELLING = {
    easy: [
      { correct: "Friend", opts: ["Friend", "Freind", "Frend", "Frind"], hint: "Someone you play with" },
      { correct: "Apple", opts: ["Aple", "Apple", "Appel", "Applle"], hint: "A crunchy fruit" },
      { correct: "School", opts: ["Schol", "Skool", "School", "Shcool"], hint: "Place to learn" },
      { correct: "Happy", opts: ["Hapy", "Happi", "Happy", "Happee"], hint: "Feeling glad" },
      { correct: "Water", opts: ["Watar", "Water", "Watter", "Wotr"], hint: "We drink this" },
      { correct: "Green", opts: ["Gren", "Grean", "Green", "Grine"], hint: "Colour of leaves" },
    ],
    medium: [
      { correct: "Because", opts: ["Becuse", "Beacuse", "Because", "Becos"], hint: "Gives a reason" },
      { correct: "Butterfly", opts: ["Buterfly", "Butterfly", "Butterflie", "Buterflly"], hint: "Colourful flying insect" },
      { correct: "Elephant", opts: ["Eliphant", "Elefant", "Elephant", "Elephent"], hint: "Has a long trunk" },
      { correct: "Tomorrow", opts: ["Tomorow", "Tommorow", "Tomorrow", "Tomorrew"], hint: "The day after today" },
      { correct: "Balloon", opts: ["Baloon", "Balloon", "Ballon", "Balloone"], hint: "Floats at parties" },
      { correct: "Library", opts: ["Libary", "Librery", "Library", "Librairy"], hint: "Full of books" },
    ],
    hard: [
      { correct: "Beautiful", opts: ["Beutiful", "Beatiful", "Beautiful", "Beautifull"], hint: "Very pretty" },
      { correct: "Calendar", opts: ["Calender", "Calendar", "Calandar", "Calinder"], hint: "Shows days and months" },
      { correct: "Dinosaur", opts: ["Dinosor", "Dinosuar", "Dinosaur", "Dinosour"], hint: "Giant ancient reptile" },
      { correct: "Adventure", opts: ["Adventur", "Advanture", "Adventure", "Adventrue"], hint: "An exciting journey" },
      { correct: "Vegetable", opts: ["Vegtable", "Vegetabel", "Vegetable", "Vegitable"], hint: "Carrot or broccoli" },
      { correct: "Knowledge", opts: ["Knowlege", "Knolwedge", "Knowledge", "Knowlidge"], hint: "What you learn" },
    ],
  };

  const MISSING_LETTERS = {
    easy: [
      { word: "TIGER", mask: "T _ G _ R", ans: "I, E", opts: ["I, E", "A, O", "E, I", "U, E"] },
      { word: "SMILE", mask: "S M _ L _", ans: "I, E", opts: ["I, E", "O, A", "E, A", "I, O"] },
      { word: "CLOUD", mask: "C L _ _ D", ans: "O, U", opts: ["O, U", "U, O", "A, E", "E, O"] },
      { word: "HOUSE", mask: "H _ U S _", ans: "O, E", opts: ["O, E", "A, E", "E, O", "I, E"] },
      { word: "TRAIN", mask: "T R _ _ N", ans: "A, I", opts: ["A, I", "E, I", "I, A", "O, U"] },
    ],
    medium: [
      { word: "PLANET", mask: "P L _ N _ T", ans: "A, E", opts: ["A, E", "E, A", "O, E", "A, I"] },
      { word: "GARDEN", mask: "G _ R D _ N", ans: "A, E", opts: ["A, E", "E, A", "O, A", "A, I"] },
      { word: "DOCTOR", mask: "D _ C T _ R", ans: "O, O", opts: ["O, O", "O, E", "E, O", "A, O"] },
      { word: "PENCIL", mask: "P _ N C _ L", ans: "E, I", opts: ["E, I", "I, E", "A, I", "E, A"] },
      { word: "SUMMER", mask: "S _ M M _ R", ans: "U, E", opts: ["U, E", "O, E", "U, A", "A, E"] },
    ],
    hard: [
      { word: "SCIENCE", mask: "S C _ _ N C E", ans: "I, E", opts: ["I, E", "E, I", "I, A", "E, A"] },
      { word: "COMPASS", mask: "C _ M P _ S S", ans: "O, A", opts: ["O, A", "A, O", "O, E", "U, A"] },
      { word: "VOLCANO", mask: "V _ L C _ N O", ans: "O, A", opts: ["O, A", "A, O", "O, E", "U, A"] },
      { word: "RAINBOW", mask: "R _ _ N B O W", ans: "A, I", opts: ["A, I", "I, A", "E, I", "A, E"] },
      { word: "HISTORY", mask: "H _ S T _ R Y", ans: "I, O", opts: ["I, O", "O, I", "E, O", "I, A"] },
    ],
  };

  const SYNONYMS_ANTONYMS = {
    easy: [
      { q: "Synonym (same meaning) for BIG:", ans: "Large", opts: ["Large", "Tiny", "Cold", "Slow"], note: "Big and Large mean the same!" },
      { q: "Opposite (antonym) of HOT:", ans: "Cold", opts: ["Warm", "Cold", "Bright", "Dry"], note: "Cold is the opposite of Hot." },
      { q: "Synonym for HAPPY:", ans: "Glad", opts: ["Sad", "Glad", "Angry", "Loud"], note: "Happy and Glad both mean joyful." },
      { q: "Opposite of FAST:", ans: "Slow", opts: ["Quick", "Slow", "Tall", "High"], note: "Slow is the opposite of Fast." },
      { q: "Synonym for TINY:", ans: "Small", opts: ["Huge", "Small", "Wide", "Heavy"], note: "Tiny and Small mean little." },
    ],
    medium: [
      { q: "Synonym for BRAVE:", ans: "Courageous", opts: ["Scared", "Courageous", "Sleepy", "Quiet"], note: "Brave means showing courage." },
      { q: "Opposite of ANCIENT:", ans: "Modern", opts: ["Old", "Modern", "Heavy", "Sharp"], note: "Ancient = very old; Modern = new." },
      { q: "Synonym for BEGIN:", ans: "Start", opts: ["Finish", "Stop", "Start", "Close"], note: "Begin and Start mean the same." },
      { q: "Opposite of POLITE:", ans: "Rude", opts: ["Kind", "Rude", "Gentle", "Neat"], note: "Rude is the opposite of polite." },
      { q: "Synonym for SILENT:", ans: "Quiet", opts: ["Noisy", "Loud", "Quiet", "Fast"], note: "Silent means very quiet." },
    ],
    hard: [
      { q: "Synonym for ENORMOUS:", ans: "Gigantic", opts: ["Gigantic", "Miniature", "Fragile", "Narrow"], note: "Enormous means super big!" },
      { q: "Opposite of SCARCE:", ans: "Plentiful", opts: ["Rare", "Plentiful", "Empty", "Weak"], note: "Scarce = hard to find; Plentiful = lots!" },
      { q: "Synonym for CURIOUS:", ans: "Inquisitive", opts: ["Bored", "Inquisitive", "Tired", "Careless"], note: "Curious means eager to learn." },
      { q: "Opposite of VICTORY:", ans: "Defeat", opts: ["Trophy", "Defeat", "Success", "Medal"], note: "Defeat is the opposite of victory." },
      { q: "Synonym for GENTLE:", ans: "Tender", opts: ["Harsh", "Fierce", "Tender", "Rough"], note: "Gentle and Tender both mean soft and kind." },
    ],
  };

  const GRAMMAR_MCQ = {
    easy: [
      { q: "Which word is a NOUN (naming word)?", ans: "Dog", opts: ["Run", "Dog", "Happy", "Fast"], note: "A noun names a person, place, animal, or thing." },
      { q: "Which word is a VERB (action word)?", ans: "Jump", opts: ["Table", "Blue", "Jump", "Apple"], note: "Jump is something you DO!" },
      { q: "Choose the right ending mark: 'Where is my hat__'", ans: "?", opts: [".", "?", ",", "!"], note: "Questions end with a question mark (?)." },
      { q: "Fill in: 'The sun ___ bright.'", ans: "is", opts: ["is", "are", "were", "am"], note: "One sun uses 'is'." },
    ],
    medium: [
      { q: "Which word is an ADJECTIVE (describing word)?", ans: "Sparkling", opts: ["Sparkling", "River", "Swim", "Quickly"], note: "Adjectives describe nouns!" },
      { q: "Plural of 'box' is:", ans: "Boxes", opts: ["Boxs", "Boxes", "Boxies", "Boxen"], note: "Words ending in x add -es." },
      { q: "Fill in: 'She ___ to school every morning.'", ans: "walks", opts: ["walk", "walks", "walking", "walked"], note: "She/he takes 'walks'." },
      { q: "Past tense of 'go' is:", ans: "went", opts: ["goed", "goes", "went", "going"], note: "Yesterday I went!" },
    ],
    hard: [
      { q: "Which word is an ADVERB?", ans: "Quickly", opts: ["Quick", "Quickly", "Cheetah", "Race"], note: "Adverbs tell HOW an action happens." },
      { q: "Choose the pronoun: 'Maya lost ___ notebook.'", ans: "her", opts: ["her", "she", "hers", "him"], note: "Use 'her' before a noun." },
      { q: "Choose the correct sentence:", ans: "They are playing outside.", opts: ["They is playing outside.", "They are playing outside.", "Them are playing outside.", "They playing outside."], note: "'They' pairs with 'are'." },
      { q: "Which is a conjunction (joining word)?", ans: "Because", opts: ["Green", "Because", "Chair", "Sing"], note: "Conjunctions join ideas together." },
    ],
  };

  const SENTENCES = {
    easy: [
      { words: ["The", "cat", "is", "happy."], hint: "Start with 'The'" },
      { words: ["I", "love", "reading", "books."], hint: "Start with 'I'" },
      { words: ["Birds", "fly", "in", "the", "sky."], hint: "Start with 'Birds'" },
      { words: ["The", "sun", "shines", "bright."], hint: "Start with 'The'" },
      { words: ["We", "play", "with", "a", "ball."], hint: "Start with 'We'" },
      { words: ["My", "dog", "runs", "very", "fast."], hint: "Start with 'My'" },
      { words: ["The", "frog", "jumps", "high."], hint: "Start with 'The'" },
      { words: ["I", "drink", "fresh", "water."], hint: "Start with 'I'" },
      { words: ["Bees", "make", "sweet", "honey."], hint: "Start with 'Bees'" },
      { words: ["Apples", "grow", "on", "trees."], hint: "Start with 'Apples'" },
      { words: ["Fish", "swim", "in", "water."], hint: "Start with 'Fish'" },
      { words: ["The", "moon", "glows", "at", "night."], hint: "Start with 'The'" },
    ],
    medium: [
      { words: ["She", "waters", "the", "green", "plants."], hint: "Who is doing the action?" },
      { words: ["My", "friend", "shared", "a", "sweet", "apple."], hint: "Start with 'My friend'" },
      { words: ["The", "train", "moves", "along", "the", "track."], hint: "Start with 'The train'" },
      { words: ["Stars", "twinkle", "in", "the", "night", "sky."], hint: "Start with 'Stars'" },
      { words: ["Always", "wash", "your", "hands", "well."], hint: "Start with 'Always'" },
      { words: ["We", "painted", "a", "bright", "rainbow", "today."], hint: "Start with 'We'" },
      { words: ["The", "clever", "fox", "ran", "home", "quickly."], hint: "Start with 'The clever'" },
      { words: ["Our", "teacher", "told", "a", "funny", "story."], hint: "Start with 'Our teacher'" },
      { words: ["Clean", "air", "keeps", "our", "lungs", "healthy."], hint: "Start with 'Clean air'" },
      { words: ["Dolphins", "love", "swimming", "in", "the", "ocean."], hint: "Start with 'Dolphins'" },
      { words: ["I", "keep", "my", "room", "neat", "everyday."], hint: "Start with 'I keep'" },
      { words: ["Books", "open", "doors", "to", "new", "worlds."], hint: "Start with 'Books'" },
    ],
    hard: [
      { words: ["The", "curious", "child", "explored", "the", "big", "museum."], hint: "Start with 'The curious'" },
      { words: ["Earth", "travels", "around", "the", "bright", "Sun."], hint: "Start with 'Earth'" },
      { words: ["Practice", "every", "day", "makes", "learning", "fun."], hint: "Start with 'Practice'" },
      { words: ["Kind", "words", "can", "make", "someone", "smile."], hint: "Start with 'Kind words'" },
      { words: ["Rain", "helps", "tall", "trees", "grow", "strong."], hint: "Start with 'Rain'" },
      { words: ["Magnets", "pull", "metal", "objects", "closer", "together."], hint: "Start with 'Magnets'" },
      { words: ["Never", "share", "your", "secret", "password", "online."], hint: "Start with 'Never'" },
      { words: ["A", "compass", "always", "points", "towards", "the", "north."], hint: "Start with 'A compass'" },
      { words: ["Green", "leaves", "make", "food", "using", "warm", "sunlight."], hint: "Start with 'Green leaves'" },
      { words: ["Hard", "work", "and", "patience", "lead", "to", "success."], hint: "Start with 'Hard work'" },
      { words: ["The", "brave", "astronaut", "floated", "inside", "the", "spaceship."], hint: "Start with 'The brave'" },
      { words: ["Sharing", "good", "ideas", "helps", "the", "whole", "team."], hint: "Start with 'Sharing'" },
    ],
  };

  /* ── Science & Nature Data ────────────────────────────────────── */
  const SOLAR_SYSTEM = [
    { name: "Sun", emoji: "☀️", color: "#facc15", fact: "Our giant star! It gives Earth light and warmth." },
    { name: "Mercury", emoji: "⚪", color: "#94a3b8", fact: "Smallest planet and closest to the Sun." },
    { name: "Venus", emoji: "🟡", color: "#eab308", fact: "The hottest planet in our solar system!" },
    { name: "Earth", emoji: "🌍", color: "#3b82f6", fact: "Our home planet — full of water and life." },
    { name: "Mars", emoji: "🔴", color: "#ef4444", fact: "Called the Red Planet because of rusty dust." },
    { name: "Jupiter", emoji: "🟠", color: "#f97316", fact: "The largest planet — a giant gas world!" },
    { name: "Saturn", emoji: "🪐", color: "#d97706", fact: "Famous for its shiny icy rings." },
    { name: "Uranus", emoji: "🔵", color: "#06b6d4", fact: "An ice giant that spins on its side!" },
    { name: "Neptune", emoji: "💠", color: "#2563eb", fact: "Farthest planet with super fast winds." },
  ];

  const BODY_ORGANS = [
    { icon: "🧠", name: "Brain", role: "Helps you think, remember, feel, and move!" },
    { icon: "❤️", name: "Heart", role: "Pumps blood all around your body every second." },
    { icon: "🫁", name: "Lungs", role: "Help you breathe fresh oxygen in and out." },
    { icon: "🍽️", name: "Stomach", role: "Breaks down yummy food into energy." },
    { icon: "🦴", name: "Skeleton", role: "206 bones that hold up and protect your body." },
    { icon: "👀", name: "Eyes", role: "Let you see colours, shapes, and the world!" },
  ];

  const LIVING_SORT = [
    { id: "dog", label: "Dog", icon: "🐶", bin: "living" },
    { id: "tree", label: "Tree", icon: "🌳", bin: "living" },
    { id: "rock", label: "Rock", icon: "🪨", bin: "nonliving" },
    { id: "chair", label: "Chair", icon: "🪑", bin: "nonliving" },
    { id: "bird", label: "Bird", icon: "🐦", bin: "living" },
    { id: "car", label: "Toy Car", icon: "🚗", bin: "nonliving" },
    { id: "flower", label: "Flower", icon: "🌸", bin: "living" },
    { id: "pencil", label: "Pencil", icon: "✏️", bin: "nonliving" },
  ];

  const FOOD_CHAINS = [
    { title: "Meadow Chain", steps: [{ e: "🌱", n: "Grass" }, { e: "🐇", n: "Rabbit" }, { e: "🦊", n: "Fox" }] },
    { title: "Pond Chain", steps: [{ e: "🌿", n: "Algae" }, { e: "🐟", n: "Small Fish" }, { e: "🦅", n: "Eagle" }] },
    { title: "Garden Chain", steps: [{ e: "🍃", n: "Leaf" }, { e: "🐛", n: "Caterpillar" }, { e: "🐦", n: "Bird" }] },
  ];

  const SCIENCE_QUIZ = {
    easy: [
      { q: "Which planet do we live on?", ans: "Earth", opts: ["Mars", "Earth", "Saturn", "Venus"], fact: "Earth is the only known planet with liquid water and life!" },
      { q: "Which organ pumps blood in your body?", ans: "Heart", opts: ["Heart", "Stomach", "Brain", "Ear"], fact: "Your heart beats about 100,000 times a day!" },
      { q: "What do plants need to grow?", ans: "Sunlight & water", opts: ["Candy", "Sunlight & water", "Toys", "Rocks"], fact: "Plants use sunlight, water, and air to make food!" },
      { q: "Which season is the coldest?", ans: "Winter", opts: ["Summer", "Spring", "Winter", "Autumn"], fact: "In winter, days are shorter and temperatures drop." },
      { q: "Which of these is a living thing?", ans: "Butterfly", opts: ["Spoon", "Rock", "Butterfly", "Book"], fact: "Living things grow, breathe, and need food!" },
      { q: "What pulls things down to the ground?", ans: "Gravity", opts: ["Gravity", "Clouds", "Paint", "Paper"], fact: "Earth's gravity keeps us safely on the ground." },
    ],
    medium: [
      { q: "Which planet is known as the Red Planet?", ans: "Mars", opts: ["Jupiter", "Mars", "Venus", "Neptune"], fact: "Iron dust makes Mars look reddish-orange." },
      { q: "Which organ helps us breathe air?", ans: "Lungs", opts: ["Heart", "Lungs", "Liver", "Bones"], fact: "Your lungs take in oxygen and let out carbon dioxide." },
      { q: "Which planet has the brightest rings?", ans: "Saturn", opts: ["Mercury", "Saturn", "Earth", "Mars"], fact: "Saturn's rings are made of ice and rock!" },
      { q: "In a food chain: Grass → Rabbit → ___", ans: "Fox", opts: ["Apple", "Fox", "Cloud", "Stone"], fact: "Energy moves from plants to plant-eaters to meat-eaters." },
      { q: "What are the 3 main states of matter?", ans: "Solid, Liquid, Gas", opts: ["Hot, Warm, Cold", "Solid, Liquid, Gas", "Big, Medium, Small", "Light, Sound, Heat"], fact: "Water can be ice (solid), water (liquid), or steam (gas)!" },
      { q: "What tool attracts iron paperclips?", ans: "Magnet", opts: ["Eraser", "Magnet", "Feather", "Cotton"], fact: "Magnets have a North and South pole." },
    ],
    hard: [
      { q: "Which is the largest planet in our solar system?", ans: "Jupiter", opts: ["Saturn", "Jupiter", "Earth", "Uranus"], fact: "More than 1,300 Earths could fit inside Jupiter!" },
      { q: "How do green plants make their own food?", ans: "Photosynthesis", opts: ["Evaporation", "Photosynthesis", "Friction", "Hibernation"], fact: "Leaves turn sunlight + water + CO₂ into food." },
      { q: "Which force slows down a rolling ball on grass?", ans: "Friction", opts: ["Friction", "Magnetism", "Echo", "Shadow"], fact: "Friction happens when two surfaces rub together." },
      { q: "Water turning into vapour in the sun is called:", ans: "Evaporation", opts: ["Condensation", "Evaporation", "Freezing", "Melting"], fact: "Warm water evaporates up to form clouds!" },
      { q: "Which animals eat BOTH plants and meat?", ans: "Omnivores", opts: ["Herbivores", "Carnivores", "Omnivores", "Decomposers"], fact: "Bears and humans are omnivores!" },
      { q: "Which part of the plant absorbs water from soil?", ans: "Roots", opts: ["Petals", "Roots", "Seeds", "Leaves"], fact: "Roots also anchor the plant firmly in the ground." },
    ],
  };

  /* ── General Knowledge & Geography Data ───────────────────────── */
  const GK_QUIZ = {
    easy: [
      { q: "What is the capital of India?", ans: "New Delhi", opts: ["Mumbai", "New Delhi", "Chennai", "Kolkata"], fact: "New Delhi is the capital city of India." },
      { q: "Which famous white marble monument is in Agra?", ans: "Taj Mahal", opts: ["Eiffel Tower", "Taj Mahal", "Big Ben", "Statue of Liberty"], fact: "The Taj Mahal is one of the Seven Wonders of the World!" },
      { q: "What is the national animal of India?", ans: "Bengal Tiger", opts: ["Lion", "Bengal Tiger", "Elephant", "Horse"], fact: "The Royal Bengal Tiger stands for strength and grace." },
      { q: "What is the national bird of India?", ans: "Peacock", opts: ["Crow", "Parrot", "Peacock", "Sparrow"], fact: "The peacock shows gorgeous colourful feathers!" },
      { q: "What is the capital of France?", ans: "Paris", opts: ["London", "Paris", "Rome", "Tokyo"], fact: "Paris is home to the famous Eiffel Tower." },
      { q: "Who invented the light bulb?", ans: "Thomas Edison", opts: ["Thomas Edison", "Isaac Newton", "Albert Einstein", "Galileo"], fact: "Edison made electric light practical for homes!" },
    ],
    medium: [
      { q: "What is the capital of Maharashtra?", ans: "Mumbai", opts: ["Pune", "Mumbai", "Jaipur", "Lucknow"], fact: "Mumbai is India's bustling coastal capital of Maharashtra." },
      { q: "What is the capital of Japan?", ans: "Tokyo", opts: ["Beijing", "Seoul", "Tokyo", "Bangkok"], fact: "Tokyo is famous for bullet trains and cherry blossoms!" },
      { q: "What is the capital of Tamil Nadu?", ans: "Chennai", opts: ["Kochi", "Chennai", "Hyderabad", "Bengaluru"], fact: "Chennai sits right on the Bay of Bengal coast." },
      { q: "Which landmark is in London?", ans: "Big Ben", opts: ["Pyramids of Giza", "Big Ben", "Colosseum", "Qutub Minar"], fact: "Big Ben is the nickname of the giant clock bell." },
      { q: "What is the capital of Karnataka?", ans: "Bengaluru", opts: ["Bengaluru", "Mysuru", "Bhopal", "Surat"], fact: "Bengaluru is known as the Garden City of India!" },
      { q: "Who invented the telephone?", ans: "Alexander Graham Bell", opts: ["Wright Brothers", "Alexander Graham Bell", "Marie Curie", "Tesla"], fact: "Bell patented the telephone in 1876." },
    ],
    hard: [
      { q: "What is the capital of Rajasthan?", ans: "Jaipur", opts: ["Udaipur", "Jaipur", "Jodhpur", "Patna"], fact: "Jaipur is famous as the Pink City!" },
      { q: "Which is the largest continent on Earth?", ans: "Asia", opts: ["Africa", "Asia", "Europe", "Australia"], fact: "Asia is home to over half of the world's people." },
      { q: "Who flew the first powered airplane in 1903?", ans: "Wright Brothers", opts: ["Wright Brothers", "Neil Armstrong", "Columbus", "Edison"], fact: "Orville and Wilbur Wright flew at Kitty Hawk!" },
      { q: "What is the capital of Australia?", ans: "Canberra", opts: ["Sydney", "Melbourne", "Canberra", "Perth"], fact: "Many guess Sydney, but Canberra is the capital!" },
      { q: "Which ocean is the biggest in the world?", ans: "Pacific Ocean", opts: ["Indian Ocean", "Atlantic Ocean", "Pacific Ocean", "Arctic Ocean"], fact: "The Pacific Ocean covers about a third of Earth!" },
      { q: "Who was the first person to walk on the Moon?", ans: "Neil Armstrong", opts: ["Neil Armstrong", "Yuri Gagarin", "Kalpana Chawla", "Buzz Lightyear"], fact: "Neil Armstrong stepped onto the Moon in 1969." },
    ],
  };

  const GK_CARDS = {
    states: [
      { icon: "🏛️", title: "Delhi (NCT)", text: "Capital of India — Red Fort & India Gate." },
      { icon: "🌊", title: "Maharashtra → Mumbai", text: "Gateway of India & Arabian Sea." },
      { icon: "🏰", title: "Rajasthan → Jaipur", text: "Known as the Pink City with grand forts." },
      { icon: "🌳", title: "Karnataka → Bengaluru", text: "Garden City & technology hub." },
      { icon: "🌴", title: "Kerala → Thiruvananthapuram", text: "Famous for backwaters & green nature." },
      { icon: "🎵", title: "West Bengal → Kolkata", text: "Howrah Bridge & rich culture." },
    ],
    landmarks: [
      { icon: "🕌", title: "Taj Mahal", text: "Agra, India — built of gleaming white marble." },
      { icon: "🗼", title: "Eiffel Tower", text: "Paris, France — tall iron tower." },
      { icon: "🗽", title: "Statue of Liberty", text: "New York, USA — symbol of freedom." },
      { icon: "🏜️", title: "Great Pyramids", text: "Egypt — ancient stone tombs." },
      { icon: "🧱", title: "Great Wall of China", text: "Longest wall ever built." },
      { icon: "🏟️", title: "Colosseum", text: "Rome, Italy — ancient oval arena." },
    ],
    people: [
      { icon: "🕊️", title: "Mahatma Gandhi", text: "Known for peace, truth, and non-violence." },
      { icon: "🚀", title: "Dr. A.P.J. Abdul Kalam", text: "Missile Man of India & beloved teacher." },
      { icon: "⚛️", title: "Marie Curie", text: "Won two Nobel Prizes in science!" },
      { icon: "✈️", title: "Wright Brothers", text: "Built and flew the first airplane." },
      { icon: "💡", title: "Thomas Edison", text: "Developed the practical electric light bulb." },
      { icon: "🍎", title: "Isaac Newton", text: "Explained gravity and laws of motion." },
    ],
  };

  /* ── Logic & Pattern Data ─────────────────────────────────────── */
  const PATTERNS = {
    easy: [
      { q: "Complete the pattern: 2, 4, 6, 8, ___", ans: "10", opts: ["9", "10", "11", "12"], note: "Count by 2s!" },
      { q: "Complete the pattern: 5, 10, 15, ___", ans: "20", opts: ["18", "19", "20", "25"], note: "Add 5 each time!" },
      { q: "What comes next: 🔴 🔵 🔴 🔵 ___", ans: "🔴", opts: ["🔴", "🔵", "🟢", "🟡"], note: "Red, Blue repeats!" },
      { q: "Complete the pattern: 1, 2, 3, 4, ___", ans: "5", opts: ["5", "6", "3", "7"], note: "Counting up by 1." },
      { q: "What comes next: ⭐ 🌙 ⭐ 🌙 ___", ans: "⭐", opts: ["⭐", "🌙", "☀️", "☁️"], note: "Star, Moon repeats!" },
    ],
    medium: [
      { q: "Complete: 3, 6, 9, 12, ___", ans: "15", opts: ["14", "15", "16", "18"], note: "Skip count by 3s!" },
      { q: "Complete: 20, 18, 16, 14, ___", ans: "12", opts: ["13", "12", "11", "10"], note: "Subtract 2 each time!" },
      { q: "What comes next: 🔺 🔺 ⬛ 🔺 🔺 ___", ans: "⬛", opts: ["🔺", "⬛", "🔵", "⭐"], note: "Two triangles, one square!" },
      { q: "Complete: 10, 20, 30, 40, ___", ans: "50", opts: ["45", "50", "55", "60"], note: "Add 10 each step." },
      { q: "Complete: 1, 4, 7, 10, ___", ans: "13", opts: ["12", "13", "14", "15"], note: "Add 3 each time!" },
    ],
    hard: [
      { q: "Complete: 2, 4, 8, 16, ___", ans: "32", opts: ["24", "30", "32", "36"], note: "Each number doubles (×2)!" },
      { q: "Complete: 1, 1, 2, 3, 5, ___", ans: "8", opts: ["7", "8", "9", "10"], note: "Fibonacci! Add the last two: 3 + 5 = 8." },
      { q: "Complete: 1, 4, 9, 16, ___", ans: "25", opts: ["20", "24", "25", "28"], note: "Square numbers: 5 × 5 = 25!" },
      { q: "Complete: 100, 90, 81, 73, ___", ans: "66", opts: ["64", "65", "66", "67"], note: "Subtract 10, then 9, then 8, then 7!" },
      { q: "What comes next: 🔷 🔶 🟢 🔷 🔶 ___", ans: "🟢", opts: ["🔷", "🔶", "🟢", "🔴"], note: "3-item repeating pattern." },
    ],
  };

  const ODD_ONE_OUT = {
    easy: [
      { items: ["🍎 Apple", "🍌 Banana", "🚗 Car", "🍇 Grapes"], ans: "🚗 Car", note: "A car is a vehicle — the rest are fruits!" },
      { items: ["🐶 Dog", "🐱 Cat", "🦁 Lion", "🪑 Chair"], ans: "🪑 Chair", note: "A chair is furniture — the rest are animals!" },
      { items: ["🔴 Red", "🔵 Blue", "🟢 Green", "🍕 Pizza"], ans: "🍕 Pizza", note: "Pizza is food — the rest are colours!" },
      { items: ["☀️ Sun", "🌙 Moon", "⭐ Star", "👟 Shoe"], ans: "👟 Shoe", note: "Shoes go on feet — the rest are in the sky!" },
    ],
    medium: [
      { items: ["🐬 Dolphin", "🦈 Shark", "🐋 Whale", "🦅 Eagle"], ans: "🦅 Eagle", note: "An eagle flies — the rest live in the sea!" },
      { items: ["🔺 Triangle", "⬛ Square", "⚪ Circle", "🥕 Carrot"], ans: "🥕 Carrot", note: "A carrot is a vegetable — the rest are shapes!" },
      { items: ["✏️ Pencil", "📘 Book", "🖍️ Crayon", "🧊 Ice"], ans: "🧊 Ice", note: "The others are school supplies!" },
      { items: ["4", "8", "12", "7"], ans: "7", note: "7 is odd — the rest are even numbers!" },
    ],
    hard: [
      { items: ["Earth", "Mars", "Jupiter", "Moon"], ans: "Moon", note: "The Moon orbits Earth — the others are planets!" },
      { items: ["Keyboard", "Mouse", "Scanner", "Speaker"], ans: "Speaker", note: "A speaker is OUTPUT — the rest are INPUT devices!" },
      { items: ["9", "15", "21", "16"], ans: "16", note: "16 isn't divisible by 3 — the rest are multiples of 3!" },
      { items: ["Copper", "Iron", "Gold", "Plastic"], ans: "Plastic", note: "Plastic isn't a metal!" },
    ],
  };

  const RIDDLES = {
    easy: [
      { q: "I have hands, but I cannot clap. What am I?", ans: "A Clock", opts: ["A Clock", "A Cat", "A Tree", "A Ball"], note: "Clocks have hour and minute hands!" },
      { q: "I am yellow, bright, and shine in the day sky. What am I?", ans: "The Sun", opts: ["The Moon", "The Sun", "A Banana", "A Lamp"], note: "The Sun lights up our daytime!" },
      { q: "What has legs but cannot walk?", ans: "A Table", opts: ["A Table", "A Dog", "A Frog", "A Horse"], note: "Tables stand still on 4 legs." },
    ],
    medium: [
      { q: "The more you take away from me, the bigger I get!", ans: "A Hole", opts: ["A Hole", "A Cake", "A Balloon", "A Box"], note: "Digging makes a hole bigger!" },
      { q: "I have pages and words, but I cannot talk. What am I?", ans: "A Book", opts: ["A Book", "A Phone", "A Radio", "A Door"], note: "Books share stories when you read them!" },
      { q: "What goes up when rain comes down?", ans: "An Umbrella", opts: ["A Hat", "An Umbrella", "A Cloud", "A River"], note: "We open umbrellas when it rains!" },
    ],
    hard: [
      { q: "I have keys that open no locks. What am I?", ans: "A Keyboard", opts: ["A Keyboard", "A Car", "A House", "A Map"], note: "Computer keyboards and pianos have keys!" },
      { q: "What has one eye but cannot see?", ans: "A Needle", opts: ["A Needle", "A Cyclops", "A Bat", "A Fish"], note: "Thread goes through the eye of a needle." },
      { q: "What gets wetter the more it dries?", ans: "A Towel", opts: ["A Towel", "The Sun", "A Sponge", "A Fan"], note: "A towel absorbs water as it dries you!" },
    ],
  };

  const DIFF_GRIDS = [
    { base: "😀", odd: "😃" },
    { base: "🐶", odd: "🐺" },
    { base: "🍎", odd: "🍅" },
    { base: "⭐", odd: "🌟" },
    { base: "🐱", odd: "🐯" },
    { base: "🌸", odd: "🌺" },
    { base: "🔵", odd: "🟣" },
    { base: "🦆", odd: "🦢" },
  ];

  /* ── Computer Learning Data ───────────────────────────────────── */
  const COMP_PARTS = [
    { icon: "🖥️", name: "Monitor", role: "Shows pictures, words, and videos (Output)." },
    { icon: "⌨️", name: "Keyboard", role: "Used to type letters, numbers, and symbols (Input)." },
    { icon: "🖱️", name: "Mouse", role: "Moves the pointer to click and drag (Input)." },
    { icon: "🧠", name: "CPU (Brain)", role: "Processes all instructions and maths!" },
    { icon: "🔊", name: "Speakers", role: "Play music and sounds (Output)." },
    { icon: "🖨️", name: "Printer", role: "Prints words and pictures on paper (Output)." },
  ];

  const COMP_SORT = [
    { id: "kbd", label: "Keyboard", icon: "⌨️", bin: "input" },
    { id: "mouse", label: "Mouse", icon: "🖱️", bin: "input" },
    { id: "mic", label: "Microphone", icon: "🎤", bin: "input" },
    { id: "cam", label: "Webcam", icon: "📷", bin: "input" },
    { id: "mon", label: "Monitor", icon: "🖥️", bin: "output" },
    { id: "spk", label: "Speakers", icon: "🔊", bin: "output" },
    { id: "prt", label: "Printer", icon: "🖨️", bin: "output" },
    { id: "hp", label: "Headphones", icon: "🎧", bin: "output" },
  ];

  const KEYBOARD_KEYS = [
    { key: "Enter", info: "Starts a new line or submits your answer!" },
    { key: "Space", info: "Adds a blank space between words." },
    { key: "Backspace", info: "Erases the letter to the left." },
    { key: "Shift", info: "Makes CAPITAL letters while held down." },
    { key: "Caps Lock", info: "Turns ALL CAPITAL LETTERS on or off." },
    { key: "Esc", info: "Closes a popup or cancels an action." },
    { key: "↑", info: "Moves cursor or character UP." },
    { key: "↓", info: "Moves cursor or character DOWN." },
    { key: "←", info: "Moves cursor LEFT." },
    { key: "→", info: "Moves cursor RIGHT." },
  ];

  const SAFETY_TIPS = [
    { icon: "🤫", name: "Keep Info Private", role: "Never share your full name, address, school, or password online." },
    { icon: "🧑‍🤝‍🧑", name: "Ask a Grown-Up", role: "Always check with a parent or teacher before clicking popups." },
    { icon: "💬", name: "Be Kind Online", role: "Use friendly, respectful words just like in real life." },
    { icon: "⏰", name: "Healthy Screen Time", role: "Take breaks to stretch, rest your eyes, and play outside!" },
  ];

  const COMP_QUIZ = {
    easy: [
      { q: "Which part lets you type letters and numbers?", ans: "Keyboard", opts: ["Monitor", "Keyboard", "Speaker", "Printer"], fact: "The keyboard is an input device." },
      { q: "Which part is called the 'brain' of the computer?", ans: "CPU", opts: ["CPU", "Mouse", "Cable", "Screen"], fact: "CPU stands for Central Processing Unit!" },
      { q: "To open a folder on a computer, you usually:", ans: "Double-click", opts: ["Double-click", "Shake it", "Unplug it", "Turn it off"], fact: "Two quick left clicks open files and apps." },
      { q: "Should you share your password with strangers online?", ans: "Never!", opts: ["Yes, always", "Never!", "Only in games", "If they ask nicely"], fact: "Passwords stay secret with you and your parents." },
    ],
    medium: [
      { q: "Which key erases the letter before the cursor?", ans: "Backspace", opts: ["Space", "Shift", "Backspace", "Enter"], fact: "Backspace deletes to the left!" },
      { q: "Which of these is an OUTPUT device?", ans: "Printer", opts: ["Keyboard", "Mouse", "Microphone", "Printer"], fact: "Output devices show or play results for us." },
      { q: "What does dragging with a mouse do?", ans: "Moves an item", opts: ["Prints paper", "Moves an item", "Turns off sound", "Closes the PC"], fact: "Hold the left button, move, then let go!" },
      { q: "If a strange popup appears online, what should you do?", ans: "Tell a grown-up", opts: ["Click it fast", "Tell a grown-up", "Type your name", "Share it"], fact: "Always ask a trusted adult before clicking!" },
    ],
    hard: [
      { q: "Which key combination is used to COPY something?", ans: "Ctrl + C", opts: ["Ctrl + V", "Ctrl + C", "Ctrl + P", "Ctrl + Z"], fact: "Ctrl + C copies and Ctrl + V pastes!" },
      { q: "Which key combination undoes your last mistake?", ans: "Ctrl + Z", opts: ["Ctrl + S", "Ctrl + X", "Ctrl + Z", "Ctrl + A"], fact: "Undo is a huge time saver!" },
      { q: "What does 'URL' refer to?", ans: "A website address", opts: ["A computer fan", "A website address", "A type of mouse", "A keyboard row"], fact: "Every webpage has its own web address." },
      { q: "What makes a password strong and safe?", ans: "Letters, numbers & symbols", opts: ["Your name", "123456", "Letters, numbers & symbols", "Your pet's name"], fact: "Hard-to-guess passwords keep accounts safe." },
    ],
  };

  /* ── Memory Match Pools ───────────────────────────────────────── */
  const MEMORY_PAIRS = [
    { id: "earth", emoji: "🌍", word: "Earth" },
    { id: "rocket", emoji: "🚀", word: "Rocket" },
    { id: "atom", emoji: "⚛️", word: "Atom" },
    { id: "bulb", emoji: "💡", word: "Idea" },
    { id: "book", emoji: "📚", word: "Books" },
    { id: "laptop", emoji: "💻", word: "Laptop" },
    { id: "compass", emoji: "🧭", word: "Compass" },
    { id: "micro", emoji: "🔬", word: "Science" },
    { id: "trophy", emoji: "🏆", word: "Trophy" },
    { id: "palette", emoji: "🎨", word: "Art" },
  ];

  const WORD_PROBLEMS = {
    easy: [
      { q: "Maya has 6 apples and gets 5 more. How many apples does she have?", ans: "11", opts: ["10", "11", "12", "13"], note: "6 + 5 = 11!" },
      { q: "A bus has 12 kids. 4 get off. How many kids are left?", ans: "8", opts: ["6", "7", "8", "9"], note: "12 − 4 = 8!" },
      { q: "There are 3 bags with 2 balls in each. How many balls in all?", ans: "6", opts: ["5", "6", "7", "8"], note: "3 × 2 = 6!" },
      { q: "Sam had 9 stickers and lost 3. How many stickers remain?", ans: "6", opts: ["5", "6", "7", "4"], note: "9 − 3 = 6!" },
    ],
    medium: [
      { q: "A baker packs 6 cupcakes in each of 4 boxes. How many cupcakes total?", ans: "24", opts: ["20", "22", "24", "28"], note: "6 × 4 = 24!" },
      { q: "18 mangoes are shared equally among 3 friends. How many does each get?", ans: "6", opts: ["5", "6", "7", "9"], note: "18 ÷ 3 = 6!" },
      { q: "A book has 45 pages. Arjun read 19 pages. How many pages are left?", ans: "26", opts: ["24", "25", "26", "28"], note: "45 − 19 = 26!" },
      { q: "Riya buys a pen for ₹15 and a ruler for ₹12. Total cost?", ans: "₹27", opts: ["₹25", "₹26", "₹27", "₹29"], note: "15 + 12 = 27!" },
    ],
    hard: [
      { q: "A farmer plants 8 rows of 7 trees. How many trees in all?", ans: "56", opts: ["48", "54", "56", "64"], note: "8 × 7 = 56!" },
      { q: "72 marbles are put into 8 equal jars. How many marbles per jar?", ans: "9", opts: ["8", "9", "10", "7"], note: "72 ÷ 8 = 9!" },
      { q: "A train carries 125 people. 48 leave and 20 board. How many now?", ans: "97", opts: ["95", "97", "99", "103"], note: "125 − 48 = 77; 77 + 20 = 97!" },
      { q: "A rectangle is 6 cm long and 4 cm wide. What is its perimeter?", ans: "20 cm", opts: ["10 cm", "18 cm", "20 cm", "24 cm"], note: "Perimeter = 6 + 4 + 6 + 4 = 20 cm!" },
    ],
  };

  window.JuniorLearnersData = {
    GAMES, CATEGORIES, BADGES, PRAISE, makeFractionSvg,
    SCRAMBLE, SPELLING, MISSING_LETTERS, SYNONYMS_ANTONYMS, GRAMMAR_MCQ, SENTENCES,
    SOLAR_SYSTEM, BODY_ORGANS, LIVING_SORT, FOOD_CHAINS, SCIENCE_QUIZ,
    GK_QUIZ, GK_CARDS,
    PATTERNS, ODD_ONE_OUT, RIDDLES, DIFF_GRIDS,
    COMP_PARTS, COMP_SORT, KEYBOARD_KEYS, SAFETY_TIPS, COMP_QUIZ,
    MEMORY_PAIRS, WORD_PROBLEMS,
  };
})();
