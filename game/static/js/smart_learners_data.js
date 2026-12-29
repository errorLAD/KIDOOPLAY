/**
 * Smart Learners (Ages 9–12) – Local Verified Educational Dataset
 * Three levels: beginner (9–10), intermediate (10–11), advanced (11–12)
 */
(function () {
  "use strict";

  const GAMES = [
    { id: "math_master", title: "Math Master", icon: "📐", tag: "Maths", stage: 1, desc: "Progressive algebra, percentages, geometry & mental maths." },
    { id: "sudoku_junior", title: "Sudoku Junior", icon: "🔢", tag: "Logic", stage: 1, desc: "Solve 4×4 and 6×6 number logic grids." },
    { id: "code_breaker", title: "Code Breaker", icon: "🔐", tag: "Logic", stage: 1, desc: "Crack the secret combination using clue pegs." },
    { id: "word_detective", title: "Word Detective", icon: "🔎", tag: "English", stage: 1, desc: "Advanced spelling, idioms, meanings & synonyms." },
    { id: "science_lab", title: "Science Lab Quiz", icon: "⚗️", tag: "Science", stage: 1, desc: "Circuits, space, matter, body systems & motion." },
    { id: "geo_explorer", title: "Geography Explorer", icon: "🧭", tag: "GK", stage: 1, desc: "World capitals, Indian geography, history & landmarks." },
    { id: "logic_master", title: "Logic Master", icon: "🧩", tag: "Logic", stage: 2, desc: "Reasoning puzzles, sequences & grid deductions." },
    { id: "algo_builder", title: "Algorithm Builder", icon: "🤖", tag: "Coding", stage: 2, desc: "Order step-by-step coding & logic instructions." },
    { id: "fraction_challenge", title: "Fraction Challenge", icon: "🥧", tag: "Maths", stage: 2, desc: "Visual fractions, decimals & percentage equivalents." },
    { id: "mystery_detective", title: "Mystery Detective", icon: "🕵️", tag: "Logic", stage: 3, desc: "Read the clues carefully and crack each case." },
    { id: "memory_champion", title: "Memory Champion", icon: "🧠", tag: "Brain", stage: 3, desc: "Repeat growing visual & sequence patterns." },
    { id: "brain_battle", title: "Brain Battle", icon: "⚔️", tag: "Timed", stage: 3, desc: "Brisk mixed problem-solving for personal bests." },
  ];

  const CATEGORIES = [
    { id: "math", title: "Advanced Mathematics", icon: "📊", desc: "Fractions, decimals, %, algebra, geometry & factors." },
    { id: "english", title: "English & Vocabulary", icon: "📚", desc: "Spelling, meanings, idioms, grammar & comprehension." },
    { id: "science", title: "Science & Technology", icon: "🔬", desc: "Body systems, space, circuits, matter & ecosystems." },
    { id: "gk", title: "Geography & GK", icon: "🌍", desc: "World capitals, Indian geography, history & inventors." },
    { id: "logic", title: "Logical Thinking", icon: "♟️", desc: "Sudoku, sequences, code breaking & detective puzzles." },
    { id: "coding", title: "Computer & Coding", icon: "💻", desc: "Binary, hardware/software, safety, HTML & algorithms." },
  ];

  const BADGES = [
    { id: "first_quest", icon: "✨", title: "First Quest", desc: "Complete your first game." },
    { id: "math_pro", icon: "📐", title: "Math Master", desc: "Score 4+ in Math Master or Fractions." },
    { id: "sudoku_ace", icon: "🔢", title: "Grid Guru", desc: "Solve a Sudoku puzzle!" },
    { id: "cracker", icon: "🔐", title: "Code Cracker", desc: "Crack a secret code in Code Breaker." },
    { id: "word_sleuth", icon: "🔎", title: "Word Sleuth", desc: "Finish Word Detective." },
    { id: "lab_genius", icon: "⚗️", title: "Lab Scientist", desc: "Complete Science Lab Quiz." },
    { id: "world_nav", icon: "🧭", title: "World Navigator", desc: "Complete Geography Explorer." },
    { id: "coder_kid", icon: "🤖", title: "Algorithm Ace", desc: "Finish Algorithm Builder or Binary Lab." },
    { id: "detective", icon: "🕵️", title: "Super Sleuth", desc: "Solve Mystery Detective." },
    { id: "daily_hero", icon: "📅", title: "Daily Champion", desc: "Complete a Daily Challenge!" },
  ];

  const PRAISE = ["Sharp thinking!", "Nailed it!", "Brilliant deduction!", "Awesome!", "Well reasoned!", "Level-up answer!"];

  function makeFractionSvg(num, den, color = "#0d9488") {
    const cx = 60, cy = 60, r = 48;
    let paths = "";
    for (let i = 0; i < den; i++) {
      const a1 = (i / den) * Math.PI * 2 - Math.PI / 2;
      const a2 = ((i + 1) / den) * Math.PI * 2 - Math.PI / 2;
      const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
      const large = 1 / den > 0.5 ? 1 : 0;
      paths += `<path d="M${cx} ${cy} L${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${i < num ? color : "#e2e8f0"}" stroke="#0f172a" stroke-width="2.5"/>`;
    }
    return `<svg viewBox="0 0 120 120" width="108" height="108" aria-hidden="true">${paths}</svg>`;
  }

  /* ── English & Vocabulary ─────────────────────────────────────── */
  const WORD_QUIZ = {
    beginner: [
      { q: "Choose the correct spelling:", ans: "Necessary", opts: ["Necesary", "Necessary", "Neccessary", "Necessery"], note: "Remember: one Collar (c), two Sleeves (s)!" },
      { q: "Meaning of 'enormous':", ans: "Extremely large", opts: ["Very tiny", "Extremely large", "Fast moving", "Bright red"], note: "Enormous means gigantic or huge." },
      { q: "Idiom: 'Piece of cake' means:", ans: "Very easy", opts: ["Very easy", "Very hungry", "Very cold", "Very scary"], note: "Saying a quiz was a piece of cake means it was easy!" },
      { q: "Antonym (opposite) of 'generous':", ans: "Selfish", opts: ["Kind", "Selfish", "Cheerful", "Brave"], note: "Generous people share; selfish people keep everything." },
      { q: "Fix the grammar: 'He don't like rain.'", ans: "He doesn't like rain.", opts: ["He don't like rain.", "He doesn't like rain.", "He didn't likes rain.", "He no like rain."], note: "Use 'doesn't' with he/she/it." },
    ],
    intermediate: [
      { q: "Choose the correct spelling:", ans: "Environment", opts: ["Enviroment", "Environment", "Environmant", "Envirnment"], note: "Don't forget the 'n' before 'm': enviroNment!" },
      { q: "Synonym of 'diligent':", ans: "Hard-working", opts: ["Lazy", "Hard-working", "Careless", "Noisy"], note: "Diligent means working with steady effort." },
      { q: "Idiom: 'Break a leg' means:", ans: "Good luck!", opts: ["Good luck!", "Be careful", "Run faster", "Go to sleep"], note: "Performers say this before going on stage!" },
      { q: "Meaning of 'transparent':", ans: "See-through", opts: ["Heavy", "See-through", "Dark", "Rough"], note: "Clear glass is transparent." },
      { q: "Fix the grammar: 'Neither of the books are new.'", ans: "Neither of the books is new.", opts: ["Neither of the books is new.", "Neither of the books are new.", "Neither book were new.", "Neither of book is new."], note: "'Neither' is singular, so use 'is'." },
    ],
    advanced: [
      { q: "Choose the correct spelling:", ans: "Accommodation", opts: ["Accomodation", "Acommodation", "Accommodation", "Acomodation"], note: "Double C and double M: aCCoMModation!" },
      { q: "Synonym of 'resilient':", ans: "Able to bounce back", opts: ["Fragile", "Able to bounce back", "Forgetful", "Quiet"], note: "Resilient people recover quickly from challenges." },
      { q: "Idiom: 'Once in a blue moon' means:", ans: "Very rarely", opts: ["Every night", "Very rarely", "At noon", "Every winter"], note: "It describes something that almost never happens." },
      { q: "Antonym of 'expand':", ans: "Contract", opts: ["Grow", "Contract", "Inflate", "Spread"], note: "Expand means get bigger; contract means get smaller." },
      { q: "Meaning of 'benevolent':", ans: "Kind and helpful", opts: ["Rude", "Kind and helpful", "Confused", "Speedy"], note: "Think of 'bene-' meaning good (like benefit)." },
    ],
  };

  const SENTENCE_FIX = [
    { words: ["Curiosity", "helps", "scientists", "discover", "amazing", "things."], hint: "Subject + verb + object" },
    { words: ["A", "strong", "password", "keeps", "accounts", "safe."], hint: "Start with 'A strong'" },
    { words: ["Plants", "release", "oxygen", "during", "photosynthesis."], hint: "Start with 'Plants'" },
    { words: ["Good", "algorithms", "solve", "problems", "step", "by", "step."], hint: "Start with 'Good algorithms'" },
  ];

  const COMPREHENSION = [
    {
      passage: "Honeybees live in organized colonies called hives. Worker bees fly from flower to flower collecting nectar to make honey. While doing this, they carry pollen between plants, which helps fruits and seeds grow.",
      q: "Why are honeybees important for plants?",
      ans: "They carry pollen so fruits and seeds can grow",
      opts: ["They eat all the leaves", "They carry pollen so fruits and seeds can grow", "They make rocks soft", "They block sunlight"],
      note: "This process is called pollination!",
    },
    {
      passage: "Renewable energy comes from natural sources that never run out, such as sunlight, wind, and flowing water. Unlike coal or oil, solar panels and wind turbines create electricity without polluting the air.",
      q: "Which of these is a renewable energy source?",
      ans: "Wind",
      opts: ["Coal", "Wind", "Petrol", "Plastic"],
      note: "Wind, sunlight, and moving water replenish naturally.",
    },
  ];

  /* ── Science & Technology ─────────────────────────────────────── */
  const SCIENCE_QUIZ = {
    beginner: [
      { q: "Which body system breaks down food into nutrients?", ans: "Digestive system", opts: ["Respiratory system", "Digestive system", "Skeletal system", "Nervous system"], note: "Stomach and intestines are key digestive organs." },
      { q: "Which material conducts electricity well?", ans: "Copper wire", opts: ["Rubber", "Wood", "Copper wire", "Plastic"], note: "Metals like copper let electric current flow." },
      { q: "When ice melts into water, it changes from:", ans: "Solid to liquid", opts: ["Liquid to gas", "Solid to liquid", "Gas to solid", "Liquid to solid"], note: "Heat gives particles more energy to move." },
      { q: "Which planet has the Great Red Spot storm?", ans: "Jupiter", opts: ["Mars", "Saturn", "Jupiter", "Venus"], note: "Jupiter's storm is bigger than Earth!" },
      { q: "What is Newton's force that pulls objects toward Earth?", ans: "Gravity", opts: ["Friction", "Gravity", "Echo", "Static"], note: "Gravity keeps planets orbiting the Sun too!" },
    ],
    intermediate: [
      { q: "What must be complete for a bulb in a circuit to light up?", ans: "A closed loop", opts: ["An open gap", "A closed loop", "Only a switch", "A wooden wire"], note: "Electric current only flows through a closed circuit." },
      { q: "Which gas do plants absorb during photosynthesis?", ans: "Carbon dioxide", opts: ["Oxygen", "Carbon dioxide", "Nitrogen", "Helium"], note: "Plants take in CO₂ and release oxygen!" },
      { q: "In a food web, fungi and bacteria act as:", ans: "Decomposers", opts: ["Producers", "Decomposers", "Predators", "Herbivores"], note: "They recycle dead matter back into rich soil." },
      { q: "Which system carries oxygen in blood across the body?", ans: "Circulatory system", opts: ["Digestive system", "Circulatory system", "Muscular system", "Excretory system"], note: "The heart pumps blood through arteries and veins." },
      { q: "Rough surfaces create MORE:", ans: "Friction", opts: ["Friction", "Gravity", "Light", "Magnetism"], note: "That's why shoe soles have grooves for grip!" },
    ],
    advanced: [
      { q: "Which subatomic particle carries a negative charge?", ans: "Electron", opts: ["Proton", "Neutron", "Electron", "Atom"], note: "Electrons orbit the nucleus and form electric current." },
      { q: "What protects Earth from most harmful UV rays?", ans: "Ozone layer", opts: ["Ozone layer", "Cloud cover", "Ocean tides", "Polar ice"], note: "The ozone layer sits in the stratosphere." },
      { q: "Which simple machine is a ramp?", ans: "Inclined plane", opts: ["Pulley", "Inclined plane", "Lever", "Wheel & axle"], note: "Ramps make lifting heavy loads require less force." },
      { q: "How long does Earth take to orbit the Sun once?", ans: "About 365 days", opts: ["24 hours", "30 days", "About 365 days", "10 years"], note: "Rotation = 24 hours; revolution = 1 year." },
      { q: "Who wrote the first computer algorithm (often called the first programmer)?", ans: "Ada Lovelace", opts: ["Ada Lovelace", "Marie Curie", "Alan Turing", "Thomas Edison"], note: "Ada Lovelace worked on Charles Babbage's Analytical Engine!" },
    ],
  };

  /* ── Geography & General Knowledge ────────────────────────────── */
  const GEO_QUIZ = {
    beginner: [
      { q: "How many continents are there on Earth?", ans: "7", opts: ["5", "6", "7", "8"], note: "Asia, Africa, North America, South America, Antarctica, Europe, Australia." },
      { q: "Which is the longest river in India (by flow in India)?", ans: "Ganga", opts: ["Yamuna", "Ganga", "Kaveri", "Narmada"], note: "The Ganga flows from the Himalayas to the Bay of Bengal." },
      { q: "Which continent is home to Egypt and the Sahara Desert?", ans: "Africa", opts: ["Asia", "Africa", "Europe", "South America"], note: "Africa is the second largest continent." },
      { q: "Capital of the United Kingdom is:", ans: "London", opts: ["Paris", "Dublin", "London", "Berlin"], note: "London stands on the River Thames." },
      { q: "Which mountain range lies to the north of India?", ans: "Himalayas", opts: ["Andes", "Alps", "Himalayas", "Rockies"], note: "Mount Everest is the highest peak in the Himalayas." },
    ],
    intermediate: [
      { q: "What is the capital of Canada?", ans: "Ottawa", opts: ["Toronto", "Vancouver", "Ottawa", "Montreal"], note: "Many guess Toronto, but Ottawa is the capital!" },
      { q: "Which Indian state is famous for its backwaters?", ans: "Kerala", opts: ["Punjab", "Kerala", "Assam", "Gujarat"], note: "Kerala is nicknamed 'God's Own Country'." },
      { q: "Where is Machu Picchu located?", ans: "Peru", opts: ["Mexico", "Peru", "Brazil", "Chile"], note: "Built by the ancient Inca civilization high in the Andes." },
      { q: "Which planet's study inspired Galileo's telescope discoveries?", ans: "Jupiter's moons", opts: ["Pluto", "Jupiter's moons", "Black holes", "Comet Halley"], note: "Galileo discovered 4 large moons orbiting Jupiter in 1610!" },
      { q: "Which imaginary line divides Earth into North and South hemispheres?", ans: "Equator", opts: ["Prime Meridian", "Equator", "Arctic Circle", "Tropic of Cancer"], note: "Places near the equator are warm year-round." },
    ],
    advanced: [
      { q: "What is the capital of South Korea?", ans: "Seoul", opts: ["Tokyo", "Busan", "Seoul", "Bangkok"], note: "Seoul blends ancient palaces with modern technology." },
      { q: "Which strait separates India and Sri Lanka?", ans: "Palk Strait", opts: ["Bering Strait", "Palk Strait", "Strait of Gibraltar", "Hormuz Strait"], note: "It connects the Bay of Bengal and Gulf of Mannar." },
      { q: "Which scientist formulated the three laws of motion?", ans: "Isaac Newton", opts: ["Albert Einstein", "Isaac Newton", "Nikola Tesla", "Louis Pasteur"], note: "Published in 1687 in his famous book Principia." },
      { q: "In which year did India become a Republic?", ans: "1950", opts: ["1947", "1950", "1952", "1962"], note: "India's Constitution came into effect on 26 Jan 1950." },
      { q: "What is the largest desert in the world (cold desert)?", ans: "Antarctica", opts: ["Sahara", "Gobi", "Antarctica", "Thar"], note: "Deserts are defined by very low rainfall/snowfall!" },
    ],
  };

  /* ── Sudoku Puzzles (4x4 & 6x6) ───────────────────────────────── */
  const SUDOKU_PUZZLES = {
    beginner: {
      size: 4,
      puzzle: [
        1, 0, 0, 4,
        0, 4, 1, 0,
        2, 0, 4, 0,
        0, 3, 0, 1,
      ],
      solution: [
        1, 2, 3, 4,
        3, 4, 1, 2,
        2, 1, 4, 3,
        4, 3, 2, 1,
      ],
    },
    intermediate: {
      size: 4,
      puzzle: [
        0, 3, 0, 1,
        4, 0, 2, 0,
        0, 2, 0, 4,
        3, 0, 1, 0,
      ],
      solution: [
        2, 3, 4, 1,
        4, 1, 2, 3,
        1, 2, 3, 4,
        3, 4, 1, 2,
      ],
    },
    advanced: {
      size: 6,
      puzzle: [
        1, 0, 3, 0, 5, 6,
        0, 5, 6, 1, 0, 3,
        3, 1, 0, 5, 6, 0,
        5, 6, 1, 0, 3, 2,
        0, 3, 5, 6, 0, 4,
        6, 4, 0, 3, 1, 0,
      ],
      solution: [
        1, 2, 3, 4, 5, 6,
        4, 5, 6, 1, 2, 3,
        3, 1, 4, 5, 6, 2,
        5, 6, 1, 4, 3, 2, // Note: col check adjusted below!
      ],
    },
  };
  // Verified valid 6x6 Latin/Sudoku grid (2x3 boxes)
  SUDOKU_PUZZLES.advanced = {
    size: 6,
    puzzle: [
      1, 2, 0, 4, 5, 0,
      4, 0, 6, 0, 2, 3,
      2, 3, 1, 5, 0, 4,
      0, 6, 4, 2, 3, 1,
      3, 1, 0, 6, 4, 5,
      6, 4, 5, 3, 0, 2,
    ],
    solution: [
      1, 2, 3, 4, 5, 6,
      4, 5, 6, 1, 2, 3,
      2, 3, 1, 5, 6, 4,
      5, 6, 4, 2, 3, 1,
      3, 1, 2, 6, 4, 5,
      6, 4, 5, 3, 1, 2,
    ],
  };

  /* ── Logic Master ─────────────────────────────────────────────── */
  const LOGIC_QUIZ = {
    beginner: [
      { q: "Sequence: 3, 6, 12, 24, ___", ans: "48", opts: ["36", "40", "48", "50"], note: "Each number doubles (×2)." },
      { q: "Ravi is taller than Mia. Mia is taller than Sam. Who is shortest?", ans: "Sam", opts: ["Ravi", "Mia", "Sam", "Cannot tell"], note: "Order: Ravi > Mia > Sam." },
      { q: "If A=1, B=2, C=3, what is B + D?", ans: "6", opts: ["5", "6", "7", "8"], note: "B=2, D=4 → 2 + 4 = 6!" },
      { q: "Which shape has 6 equal sides?", ans: "Hexagon", opts: ["Pentagon", "Hexagon", "Octagon", "Heptagon"], note: "Hex means six!" },
    ],
    intermediate: [
      { q: "Sequence: 2, 6, 12, 20, 30, ___", ans: "42", opts: ["38", "40", "42", "44"], note: "Gaps grow: +4, +6, +8, +10, +12!" },
      { q: "A bat and a ball together cost 110. The bat costs 100 more than the ball. How much is the ball?", ans: "5", opts: ["10", "5", "15", "20"], note: "Ball = 5, Bat = 105 → total 110!" },
      { q: "If CAT is coded as DBU (each letter +1), how is DOG coded?", ans: "EPH", opts: ["EPH", "COF", "EOH", "DPH"], note: "D→E, O→P, G→H." },
      { q: "3 cats catch 3 mice in 3 minutes. How long for 1 cat to catch 1 mouse?", ans: "3 minutes", opts: ["1 minute", "3 minutes", "9 minutes", "6 minutes"], note: "Each cat works at the same time!" },
    ],
    advanced: [
      { q: "Sequence: 1, 1, 2, 3, 5, 8, 13, ___", ans: "21", opts: ["19", "20", "21", "22"], note: "Fibonacci: add the last two (8 + 13 = 21)." },
      { q: "You pass the person in 2nd place in a race. What place are you in now?", ans: "2nd place", opts: ["1st place", "2nd place", "3rd place", "Last"], note: "You took their 2nd place spot!" },
      { q: "Binary number 1011 in decimal equals:", ans: "11", opts: ["9", "10", "11", "13"], note: "8 + 0 + 2 + 1 = 11!" },
      { q: "All squares are rectangles. Some shapes are squares. Therefore:", ans: "Some shapes are rectangles", opts: ["No shapes are rectangles", "All rectangles are squares", "Some shapes are rectangles", "All shapes are triangles"], note: "If some are squares, those are also rectangles!" },
    ],
  };

  /* ── Algorithm Builder ────────────────────────────────────────── */
  const ALGORITHMS = {
    beginner: [
      {
        title: "Brush Your Teeth",
        steps: ["Pick up toothbrush", "Put toothpaste on brush", "Brush teeth gently", "Rinse mouth with water"],
      },
      {
        title: "Make a Sandwich",
        steps: ["Take two slices of bread", "Spread butter or jam", "Put filling inside", "Close the sandwich and enjoy"],
      },
      {
        title: "Plant a Seed",
        steps: ["Fill a pot with soil", "Put the seed inside", "Water the soil gently", "Place the pot in sunlight"],
      },
    ],
    intermediate: [
      {
        title: "Robot: Move Around a Wall",
        steps: ["Check if wall is ahead", "Turn RIGHT 90 degrees", "Move FORWARD 2 steps", "Turn LEFT to face goal"],
      },
      {
        title: "Login Safely",
        steps: ["Open trusted website", "Enter username & password", "Check lock icon in URL bar", "Log out when finished"],
      },
      {
        title: "Find the Biggest Number in a List",
        steps: ["Set max = first number", "Loop through each remaining number", "If number > max, update max", "Return max as the answer"],
      },
    ],
    advanced: [
      {
        title: "Traffic Light Logic Loop",
        steps: ["Turn GREEN light ON (Go)", "Wait 20 seconds", "Switch to YELLOW (Slow)", "Switch to RED (Stop) and repeat"],
      },
      {
        title: "Simple Web Page Structure (HTML)",
        steps: ["Start with <!DOCTYPE html>", "Open <html> and <head> title", "Add visible content in <body>", "Close </body> and </html>"],
      },
      {
        title: "Binary Search Idea",
        steps: ["Sort items from smallest to biggest", "Look at the MIDDLE item", "Discard the half that can't match", "Repeat until the target is found"],
      },
    ],
  };

  /* ── Mystery Detective Cases ──────────────────────────────────── */
  const MYSTERIES = {
    beginner: [
      {
        title: "The Missing Trophy",
        clues: ["It was NOT taken by someone wearing a red hat.", "The culprit likes reading books.", "Choices: Sam (red hat, books), Ria (blue cap, books), Dev (green cap, football)."],
        ans: "Ria",
        opts: ["Sam", "Ria", "Dev"],
        note: "Sam had a red hat; Dev plays football. Ria matches all clues!",
      },
      {
        title: "Who Ate the Last Mango?",
        clues: ["The culprit has muddy footprints.", "It happened before 4 PM.", "Maya stayed indoors reading. Leo was playing outside. Tia arrived at 5 PM."],
        ans: "Leo",
        opts: ["Maya", "Leo", "Tia"],
        note: "Leo was outside before 4 PM!",
      },
    ],
    intermediate: [
      {
        title: "The Secret Locker Number",
        clues: ["It is a 2-digit even number.", "It is greater than 20 and less than 30.", "The sum of its digits is 6."],
        ans: "24",
        opts: ["22", "24", "26", "28"],
        note: "2 + 4 = 6, even, and between 20 and 30!",
      },
      {
        title: "The Library Code",
        clues: ["The book is on an ODD shelf.", "Its shelf number is a multiple of 3.", "It is NOT shelf 3."],
        ans: "Shelf 9",
        opts: ["Shelf 3", "Shelf 6", "Shelf 9", "Shelf 12"],
        note: "6 & 12 are even; 3 is ruled out → Shelf 9!",
      },
    ],
    advanced: [
      {
        title: "The Observatory Clue",
        clues: ["I am a planet farther from the Sun than Earth.", "I have the largest rings visible from space.", "My name starts with S."],
        ans: "Saturn",
        opts: ["Mars", "Saturn", "Jupiter", "Uranus"],
        note: "Saturn is famous for its icy ring system!",
      },
      {
        title: "The Prime Suspect",
        clues: ["The code is a prime number between 30 and 40.", "Reversing its digits gives another prime number.", "Its digits add up to 10."],
        ans: "37",
        opts: ["31", "33", "37", "39"],
        note: "37 is prime, 73 is prime, and 3 + 7 = 10!",
      },
    ],
  };

  /* ── Computer & Coding Data ───────────────────────────────────── */
  const HW_SW_SORT = [
    { id: "cpu", label: "CPU Chip", bin: "hw" },
    { id: "ram", label: "RAM Stick", bin: "hw" },
    { id: "kbd", label: "Keyboard", bin: "hw" },
    { id: "ssd", label: "Hard Drive", bin: "hw" },
    { id: "browser", label: "Web Browser", bin: "sw" },
    { id: "paint", label: "Drawing App", bin: "sw" },
    { id: "os", label: "Operating System", bin: "sw" },
    { id: "game", label: "Game Program", bin: "sw" },
  ];

  const HTML_CARDS = [
    { tag: "<h1>Hello</h1>", desc: "Big main heading on a webpage." },
    { tag: "<p>Text</p>", desc: "A paragraph of normal readable text." },
    { tag: "<button>Click</button>", desc: "An interactive clickable button." },
    { tag: "<ul><li>Item</li></ul>", desc: "Creates a bulleted list." },
    { tag: "<img alt='pic'>", desc: "Shows an image with a helpful description." },
    { tag: "<strong>Bold</strong>", desc: "Highlights important words in bold." },
  ];

  const CODING_QUIZ = {
    beginner: [
      { q: "What does a LOOP do in coding?", ans: "Repeats instructions", opts: ["Deletes code", "Repeats instructions", "Turns off PC", "Paints text"], note: "Loops save time by repeating steps!" },
      { q: "Which HTML tag creates the biggest heading?", ans: "<h1>", opts: ["<p>", "<h1>", "<br>", "<b>"], note: "<h1> is Heading 1, the largest heading." },
      { q: "Computers store all data using which two digits?", ans: "0 and 1", opts: ["1 and 2", "0 and 1", "5 and 9", "A and B"], note: "That's called the Binary number system!" },
    ],
    intermediate: [
      { q: "What does an IF-ELSE statement help a program do?", ans: "Make decisions", opts: ["Draw shapes", "Make decisions", "Store photos", "Charge battery"], note: "IF a condition is true, do A; ELSE do B." },
      { q: "In binary, what decimal number is '1010'?", ans: "10", opts: ["8", "10", "12", "14"], note: "8 + 0 + 2 + 0 = 10!" },
      { q: "A mistake or flaw inside a program is called a:", ans: "Bug", opts: ["Pixel", "Bug", "Byte", "Loop"], note: "Fixing bugs is called debugging!" },
    ],
    advanced: [
      { q: "What is a variable in programming?", ans: "A named box that stores a value", opts: ["A screen cable", "A named box that stores a value", "A keyboard key", "A printer tray"], note: "Example: let score = 10;" },
      { q: "In binary, what decimal number is '1111'?", ans: "15", opts: ["12", "14", "15", "16"], note: "8 + 4 + 2 + 1 = 15!" },
      { q: "How many bits make 1 byte?", ans: "8 bits", opts: ["4 bits", "8 bits", "10 bits", "16 bits"], note: "8 bits = 1 byte (values 0 to 255)." },
    ],
  };

  window.SmartLearnersData = {
    GAMES, CATEGORIES, BADGES, PRAISE, makeFractionSvg,
    WORD_QUIZ, SENTENCE_FIX, COMPREHENSION,
    SCIENCE_QUIZ, GEO_QUIZ, SUDOKU_PUZZLES,
    LOGIC_QUIZ, ALGORITHMS, MYSTERIES,
    HW_SW_SORT, HTML_CARDS, CODING_QUIZ,
  };
})();
