/**
 * Little Learners (Ages 2–5) – Structured Learning Data & Inline SVG Art
 * 100% local, zero external assets or tracking.
 */
(function () {
  "use strict";

  const SVGS = {
    xylophone: `
      <svg viewBox="0 0 120 100" aria-hidden="true">
        <rect x="8" y="66" width="104" height="10" rx="5" fill="#92400e" stroke="#0f1c38" stroke-width="3.5"/>
        <rect x="16" y="18" width="14" height="62" rx="6" fill="#ef4444" stroke="#0f1c38" stroke-width="3.5"/>
        <rect x="33" y="24" width="14" height="56" rx="6" fill="#f97316" stroke="#0f1c38" stroke-width="3.5"/>
        <rect x="50" y="30" width="14" height="50" rx="6" fill="#facc15" stroke="#0f1c38" stroke-width="3.5"/>
        <rect x="67" y="36" width="14" height="44" rx="6" fill="#22c55e" stroke="#0f1c38" stroke-width="3.5"/>
        <rect x="84" y="42" width="14" height="38" rx="6" fill="#3b82f6" stroke="#0f1c38" stroke-width="3.5"/>
        <circle cx="23" cy="28" r="2.5" fill="#fff"/>
        <circle cx="40" cy="34" r="2.5" fill="#fff"/>
        <circle cx="57" cy="40" r="2.5" fill="#fff"/>
        <circle cx="74" cy="46" r="2.5" fill="#fff"/>
        <circle cx="91" cy="52" r="2.5" fill="#fff"/>
        <line x1="88" y1="14" x2="54" y2="38" stroke="#0f1c38" stroke-width="4" stroke-linecap="round"/>
        <circle cx="90" cy="14" r="7" fill="#ec4899" stroke="#0f1c38" stroke-width="3"/>
      </svg>`,
    yoyo: `
      <svg viewBox="0 0 120 100" aria-hidden="true">
        <path d="M60 6 C72 20, 46 28, 60 44" fill="none" stroke="#0f1c38" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="60" cy="60" r="30" fill="#ec4899" stroke="#0f1c38" stroke-width="4"/>
        <circle cx="60" cy="60" r="18" fill="#fde047" stroke="#0f1c38" stroke-width="3.5"/>
        <circle cx="60" cy="60" r="6" fill="#3b82f6" stroke="#0f1c38" stroke-width="2.5"/>
        <path d="M40 44c5-5 12-7 18-7" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" opacity="0.8"/>
      </svg>`,
    peas: `
      <svg viewBox="0 0 120 100" aria-hidden="true">
        <path d="M14 58 C24 26, 94 22, 108 42 C96 78, 30 82, 14 58 Z" fill="#16a34a" stroke="#0f1c38" stroke-width="4" stroke-linejoin="round"/>
        <circle cx="38" cy="54" r="13" fill="#86efac" stroke="#0f1c38" stroke-width="3"/>
        <circle cx="62" cy="50" r="13" fill="#86efac" stroke="#0f1c38" stroke-width="3"/>
        <circle cx="85" cy="46" r="12" fill="#86efac" stroke="#0f1c38" stroke-width="3"/>
        <circle cx="34" cy="52" r="2" fill="#0f1c38"/><circle cx="42" cy="52" r="2" fill="#0f1c38"/>
        <path d="M35 58q3 3 6 0" fill="none" stroke="#0f1c38" stroke-width="2" stroke-linecap="round"/>
        <circle cx="58" cy="48" r="2" fill="#0f1c38"/><circle cx="66" cy="48" r="2" fill="#0f1c38"/>
        <path d="M59 54q3 3 6 0" fill="none" stroke="#0f1c38" stroke-width="2" stroke-linecap="round"/>
        <circle cx="81" cy="44" r="1.8" fill="#0f1c38"/><circle cx="89" cy="44" r="1.8" fill="#0f1c38"/>
        <path d="M82 50q3 3 6 0" fill="none" stroke="#0f1c38" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
    blueberry: `
      <svg viewBox="0 0 120 100" aria-hidden="true">
        <path d="M58 26 C44 10, 26 16, 28 28 C40 30, 50 30, 58 26Z" fill="#22c55e" stroke="#0f1c38" stroke-width="3"/>
        <circle cx="46" cy="56" r="26" fill="#2563eb" stroke="#0f1c38" stroke-width="4"/>
        <circle cx="76" cy="58" r="24" fill="#3b82f6" stroke="#0f1c38" stroke-width="4"/>
        <path d="M40 32l4 5 5-4 4 5 4-4" fill="none" stroke="#0f1c38" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="36" cy="48" r="5" fill="#93c5fd" opacity="0.85"/>
        <circle cx="67" cy="48" r="4.5" fill="#bfdbfe" opacity="0.85"/>
      </svg>`,
  };

  function makeShapeSvg(shapeId, color) {
    const face = (cx, cy, r = 1) => `
      <circle cx="${cx - 10 * r}" cy="${cy - 3 * r}" r="${3.4 * r}" fill="#0f1c38"/>
      <circle cx="${cx + 10 * r}" cy="${cy - 3 * r}" r="${3.4 * r}" fill="#0f1c38"/>
      <circle cx="${cx - 15 * r}" cy="${cy + 3 * r}" r="${3.5 * r}" fill="#ff9ebb" opacity="0.72"/>
      <circle cx="${cx + 15 * r}" cy="${cy + 3 * r}" r="${3.5 * r}" fill="#ff9ebb" opacity="0.72"/>
      <path d="M${cx - 8 * r} ${cy + 5 * r} Q${cx} ${cy + 13 * r} ${cx + 8 * r} ${cy + 5 * r}" fill="none" stroke="#0f1c38" stroke-width="${3 * r}" stroke-linecap="round"/>`;
    switch (shapeId) {
      case "circle":
        return `<svg viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="44" fill="${color}" stroke="#0f1c38" stroke-width="5"/>${face(55, 56)}</svg>`;
      case "square":
        return `<svg viewBox="0 0 110 110" aria-hidden="true"><rect x="14" y="14" width="82" height="82" rx="14" fill="${color}" stroke="#0f1c38" stroke-width="5"/>${face(55, 56)}</svg>`;
      case "triangle":
        return `<svg viewBox="0 0 110 110" aria-hidden="true"><path d="M55 12 L98 94 L12 94 Z" stroke-linejoin="round" fill="${color}" stroke="#0f1c38" stroke-width="5"/>${face(55, 68, 0.88)}</svg>`;
      case "rectangle":
        return `<svg viewBox="0 0 120 100" aria-hidden="true"><rect x="8" y="22" width="104" height="58" rx="12" fill="${color}" stroke="#0f1c38" stroke-width="5"/>${face(60, 52)}</svg>`;
      case "star":
        return `<svg viewBox="0 0 110 110" aria-hidden="true"><path d="M55 9 L68.5 37 L99 41 L76.5 62.5 L82 93 L55 78 L28 93 L33.5 62.5 L11 41 L41.5 37 Z" stroke-linejoin="round" fill="${color}" stroke="#0f1c38" stroke-width="5"/>${face(55, 56, 0.82)}</svg>`;
      case "oval":
        return `<svg viewBox="0 0 110 110" aria-hidden="true"><ellipse cx="55" cy="55" rx="33" ry="46" fill="${color}" stroke="#0f1c38" stroke-width="5"/>${face(55, 56, 0.9)}</svg>`;
      case "heart":
        return `<svg viewBox="0 0 110 110" aria-hidden="true"><path d="M55 94 C20 70 10 46 16 28 C22 12 42 12 55 29 C68 12 88 12 94 28 C100 46 90 70 55 94 Z" fill="${color}" stroke="#0f1c38" stroke-width="5" stroke-linejoin="round"/>${face(55, 50, 0.88)}</svg>`;
      case "diamond":
        return `<svg viewBox="0 0 110 110" aria-hidden="true"><path d="M55 10 L95 55 L55 100 L15 55 Z" fill="${color}" stroke="#0f1c38" stroke-width="5" stroke-linejoin="round"/>${face(55, 55, 0.82)}</svg>`;
      default:
        return "";
    }
  }

  function makeSplashSvg(hex, strokeColor) {
    const stroke = strokeColor || "#0f1c38";
    return `<svg viewBox="0 0 110 100" aria-hidden="true">
      <path d="M56 12 C74 8, 92 20, 96 36 C104 54, 94 74, 78 82 C62 92, 42 92, 26 80 C10 68, 8 46, 20 30 C28 18, 40 14, 56 12 Z" fill="${hex}" stroke="${stroke}" stroke-width="5"/>
      <ellipse cx="38" cy="36" rx="10" ry="6" transform="rotate(-24 38 36)" fill="#ffffff" opacity="0.55"/>
      <circle cx="94" cy="18" r="8" fill="${hex}" stroke="${stroke}" stroke-width="4"/>
      <circle cx="15" cy="76" r="6" fill="${hex}" stroke="${stroke}" stroke-width="3.5"/>
    </svg>`;
  }

  function makeBodyKidSvg() {
    return `
      <svg class="ll-body-svg" viewBox="0 0 260 360" role="img" aria-label="Friendly cartoon child showing body parts">
        <!-- Legs & Feet -->
        <g class="bp-hit" data-part="legs" role="button" aria-label="Legs">
          <rect x="92" y="232" width="30" height="74" rx="14" fill="#38bdf8" stroke="#0f1c38" stroke-width="4"/>
          <rect x="138" y="232" width="30" height="74" rx="14" fill="#38bdf8" stroke="#0f1c38" stroke-width="4"/>
        </g>
        <g class="bp-hit" data-part="feet" role="button" aria-label="Feet">
          <ellipse cx="101" cy="316" rx="22" ry="13" fill="#ef4444" stroke="#0f1c38" stroke-width="4"/>
          <ellipse cx="159" cy="316" rx="22" ry="13" fill="#ef4444" stroke="#0f1c38" stroke-width="4"/>
          <ellipse cx="98" cy="312" rx="6" ry="3" fill="#ffffff" opacity="0.6"/>
          <ellipse cx="156" cy="312" rx="6" ry="3" fill="#ffffff" opacity="0.6"/>
        </g>

        <!-- Arms -->
        <g class="bp-hit" data-part="arms" role="button" aria-label="Arms">
          <path d="M84 166 L44 214" stroke="#0f1c38" stroke-width="26" stroke-linecap="round"/>
          <path d="M84 166 L44 214" stroke="#fde68a" stroke-width="18" stroke-linecap="round"/>
          <path d="M176 166 L216 214" stroke="#0f1c38" stroke-width="26" stroke-linecap="round"/>
          <path d="M176 166 L216 214" stroke="#fde68a" stroke-width="18" stroke-linecap="round"/>
        </g>

        <!-- Hands -->
        <g class="bp-hit" data-part="hands" role="button" aria-label="Hands">
          <circle cx="38" cy="222" r="16" fill="#fed7aa" stroke="#0f1c38" stroke-width="4"/>
          <circle cx="222" cy="222" r="16" fill="#fed7aa" stroke="#0f1c38" stroke-width="4"/>
        </g>

        <!-- Tummy / Shirt -->
        <g class="bp-hit" data-part="tummy" role="button" aria-label="Tummy">
          <rect x="82" y="148" width="96" height="92" rx="28" fill="#facc15" stroke="#0f1c38" stroke-width="4"/>
          <path d="M130 176l4.6 9.5 10.4 1.5-7.6 7.3 1.8 10.3-9.2-4.9-9.2 4.9 1.8-10.3-7.6-7.3 10.4-1.5z" fill="#ff6b6b" stroke="#0f1c38" stroke-width="2.5"/>
        </g>

        <!-- Neck -->
        <rect x="118" y="132" width="24" height="22" rx="8" fill="#fed7aa" stroke="#0f1c38" stroke-width="4"/>

        <!-- Ears -->
        <g class="bp-hit" data-part="ears" role="button" aria-label="Ears">
          <circle cx="64" cy="88" r="16" fill="#fed7aa" stroke="#0f1c38" stroke-width="4"/>
          <circle cx="196" cy="88" r="16" fill="#fed7aa" stroke="#0f1c38" stroke-width="4"/>
          <circle cx="64" cy="88" r="7" fill="#fca5a5"/>
          <circle cx="196" cy="88" r="7" fill="#fca5a5"/>
        </g>

        <!-- Head & Hair -->
        <g class="bp-hit" data-part="head" role="button" aria-label="Head">
          <circle cx="130" cy="86" r="62" fill="#fed7aa" stroke="#0f1c38" stroke-width="4"/>
          <path d="M72 72 C70 28, 190 22, 188 72 C172 48, 148 44, 130 50 C112 44, 88 48, 72 72 Z" fill="#7c2d12" stroke="#0f1c38" stroke-width="4" stroke-linejoin="round"/>
          <path d="M126 24 C132 10, 146 14, 140 28" fill="#7c2d12" stroke="#0f1c38" stroke-width="3.5" stroke-linecap="round"/>
        </g>

        <!-- Rosy cheeks -->
        <circle cx="94" cy="102" r="9" fill="#ff9ebb" opacity="0.7"/>
        <circle cx="166" cy="102" r="9" fill="#ff9ebb" opacity="0.7"/>

        <!-- Eyes -->
        <g class="bp-hit" data-part="eyes" role="button" aria-label="Eyes">
          <circle cx="106" cy="86" r="11" fill="#ffffff" stroke="#0f1c38" stroke-width="3"/>
          <circle cx="154" cy="86" r="11" fill="#ffffff" stroke="#0f1c38" stroke-width="3"/>
          <circle cx="106" cy="87" r="6" fill="#0f1c38"/>
          <circle cx="154" cy="87" r="6" fill="#0f1c38"/>
          <circle cx="104" cy="84" r="2.2" fill="#ffffff"/>
          <circle cx="152" cy="84" r="2.2" fill="#ffffff"/>
        </g>

        <!-- Nose -->
        <g class="bp-hit" data-part="nose" role="button" aria-label="Nose">
          <ellipse cx="130" cy="99" rx="7" ry="6" fill="#fb923c" stroke="#0f1c38" stroke-width="3"/>
        </g>

        <!-- Mouth -->
        <g class="bp-hit" data-part="mouth" role="button" aria-label="Mouth">
          <path d="M108 113 Q130 135 152 113 Z" fill="#f43f5e" stroke="#0f1c38" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M118 122 Q130 128 142 122" fill="none" stroke="#fda4af" stroke-width="4" stroke-linecap="round"/>
        </g>
      </svg>`;
  }

  const CATEGORIES = [
    { id: "abc", title: "ABC Alphabet", emoji: "🔤", tag: "A to Z", age: "2-5", bg: "#fff0b3" },
    { id: "numbers", title: "123 Numbers", emoji: "🔢", tag: "1 to 10", age: "2-5", bg: "#dbeafe" },
    { id: "animals", title: "Animals", emoji: "🦁", tag: "Sounds!", age: "2-3", bg: "#dcfce7" },
    { id: "fruits", title: "Fruits & Veggies", emoji: "🍎", tag: "Yummy!", age: "2-3", bg: "#fee2e2" },
    { id: "colours", title: "Colours", emoji: "🎨", tag: "Rainbow!", age: "2-3", bg: "#fce7f3" },
    { id: "shapes", title: "Shapes", emoji: "⭐", tag: "8 Shapes", age: "2-5", bg: "#ede9fe" },
    { id: "body", title: "Body Parts", emoji: "😊", tag: "Tap Me!", age: "2-3", bg: "#ffedd5" },
    { id: "vehicles", title: "Vehicles", emoji: "🚗", tag: "Beep Beep!", age: "2-3", bg: "#cffafe" },
    { id: "feelings", title: "Feelings", emoji: "🥳", tag: "Emotions", age: "2-5", bg: "#fef9c3" },
    { id: "phonics", title: "Letter Sounds", emoji: "🗣️", tag: "Ages 4–5", age: "4-5", bg: "#e0f2fe" },
    { id: "words", title: "Simple Words", emoji: "📖", tag: "Ages 4–5", age: "4-5", bg: "#fce7f3" },
    { id: "numbers20", title: "Numbers 11–20", emoji: "🔟", tag: "Ages 4–5", age: "4-5", bg: "#d1fae5" },
    { id: "opposites", title: "Opposites", emoji: "🔄", tag: "Ages 4–5", age: "4-5", bg: "#ffedd5" },
    { id: "calendar", title: "Days & Seasons", emoji: "📅", tag: "Ages 4–5", age: "4-5", bg: "#f3e8ff" },
  ];

  const MINI_GAMES = [
    { id: "find_letter", title: "Find the Letter", emoji: "🅰️", tag: "ABC Game", age: "2-5", bg: "#fef3c7" },
    { id: "match_pictures", title: "Match Pictures", emoji: "🃏", tag: "Memory", age: "2-5", bg: "#e0e7ff" },
    { id: "count_objects", title: "Count Objects", emoji: "🧮", tag: "1 to 10", age: "2-5", bg: "#d1fae5" },
    { id: "find_colour", title: "Find the Colour", emoji: "🖌️", tag: "Colours", age: "2-3", bg: "#fce7f3" },
    { id: "find_shape", title: "Find the Shape", emoji: "🔺", tag: "Shapes", age: "2-5", bg: "#f3e8ff" },
    { id: "find_animal", title: "Guess the Animal", emoji: "🐮", tag: "Sounds!", age: "2-3", bg: "#ecfccb" },
    { id: "find_fruit", title: "Choose the Fruit", emoji: "🍓", tag: "Fruits!", age: "2-3", bg: "#ffe4e6" },
    { id: "find_phonics", title: "Starting Letter", emoji: "🔤", tag: "Ages 4–5", age: "4-5", bg: "#cffafe" },
    { id: "spell_word", title: "Spell the Word", emoji: "✏️", tag: "Ages 4–5", age: "4-5", bg: "#fef9c3" },
    { id: "find_pattern", title: "Pattern Magic", emoji: "🧩", tag: "Ages 4–5", age: "4-5", bg: "#ede9fe" },
    { id: "simple_add", title: "Add It Up!", emoji: "➕", tag: "Ages 4–5", age: "4-5", bg: "#dcfce7" },
    { id: "compare_size", title: "Which Has More?", emoji: "⚖️", tag: "Ages 4–5", age: "4-5", bg: "#ffedd5" },
    { id: "find_opposite", title: "Find Opposite", emoji: "↔️", tag: "Ages 4–5", age: "4-5", bg: "#ffe4e6" },
  ];

  const ALPHABET = [
    { letter: "A", word: "Apple", emoji: "🍎", color: "#ff6b6b", bg: "#fee2e2" },
    { letter: "B", word: "Ball", emoji: "⚽", color: "#3b82f6", bg: "#dbeafe" },
    { letter: "C", word: "Cat", emoji: "🐱", color: "#f59e0b", bg: "#fef3c7" },
    { letter: "D", word: "Dog", emoji: "🐶", color: "#a16207", bg: "#fef9c3" },
    { letter: "E", word: "Elephant", emoji: "🐘", color: "#64748b", bg: "#e2e8f0" },
    { letter: "F", word: "Fish", emoji: "🐟", color: "#06b6d4", bg: "#cffafe" },
    { letter: "G", word: "Grapes", emoji: "🍇", color: "#8b5cf6", bg: "#ede9fe" },
    { letter: "H", word: "House", emoji: "🏠", color: "#ec4899", bg: "#fce7f3" },
    { letter: "I", word: "Ice Cream", emoji: "🍦", color: "#f472b6", bg: "#fdf2f8" },
    { letter: "J", word: "Juice", emoji: "🧃", color: "#fb923c", bg: "#ffedd5" },
    { letter: "K", word: "Kite", emoji: "🪁", color: "#14b8a6", bg: "#ccfbf1" },
    { letter: "L", word: "Lion", emoji: "🦁", color: "#eab308", bg: "#fef9c3" },
    { letter: "M", word: "Monkey", emoji: "🐒", color: "#b45309", bg: "#fde68a" },
    { letter: "N", word: "Nose", emoji: "👃", color: "#f97316", bg: "#ffedd5" },
    { letter: "O", word: "Orange", emoji: "🍊", color: "#ea580c", bg: "#fed7aa" },
    { letter: "P", word: "Penguin", emoji: "🐧", color: "#2563eb", bg: "#dbeafe" },
    { letter: "Q", word: "Queen", emoji: "👑", color: "#d946ef", bg: "#fae8ff" },
    { letter: "R", word: "Rainbow", emoji: "🌈", color: "#22c55e", bg: "#dcfce7" },
    { letter: "S", word: "Sun", emoji: "☀️", color: "#facc15", bg: "#fef9c3" },
    { letter: "T", word: "Tree", emoji: "🌳", color: "#16a34a", bg: "#dcfce7" },
    { letter: "U", word: "Umbrella", emoji: "☂️", color: "#9333ea", bg: "#f3e8ff" },
    { letter: "V", word: "Van", emoji: "🚐", color: "#0ea5e9", bg: "#e0f2fe" },
    { letter: "W", word: "Whale", emoji: "🐳", color: "#0284c7", bg: "#e0f2fe" },
    { letter: "X", word: "Xylophone", svg: SVGS.xylophone, color: "#ef4444", bg: "#fee2e2" },
    { letter: "Y", word: "Yo-yo", svg: SVGS.yoyo, color: "#ec4899", bg: "#fce7f3" },
    { letter: "Z", word: "Zebra", emoji: "🦓", color: "#334155", bg: "#e2e8f0" },
  ];

  const NUMBERS = [
    { num: 1, word: "One", itemName: "sun", emoji: "☀️", color: "#facc15", bg: "#fef9c3" },
    { num: 2, word: "Two", itemName: "bears", emoji: "🐻", color: "#d97706", bg: "#fde68a" },
    { num: 3, word: "Three", itemName: "apples", emoji: "🍎", color: "#ef4444", bg: "#fee2e2" },
    { num: 4, word: "Four", itemName: "stars", emoji: "⭐", color: "#f59e0b", bg: "#fef3c7" },
    { num: 5, word: "Five", itemName: "butterflies", emoji: "🦋", color: "#3b82f6", bg: "#dbeafe" },
    { num: 6, word: "Six", itemName: "ducks", emoji: "🦆", color: "#22c55e", bg: "#dcfce7" },
    { num: 7, word: "Seven", itemName: "flowers", emoji: "🌸", color: "#ec4899", bg: "#fce7f3" },
    { num: 8, word: "Eight", itemName: "balloons", emoji: "🎈", color: "#8b5cf6", bg: "#ede9fe" },
    { num: 9, word: "Nine", itemName: "strawberries", emoji: "🍓", color: "#f43f5e", bg: "#ffe4e6" },
    { num: 10, word: "Ten", itemName: "ladybugs", emoji: "🐞", color: "#14b8a6", bg: "#ccfbf1" },
  ];

  const ANIMALS = [
    { id: "cow", name: "Cow", soundText: "Moo!", emoji: "🐮", bg: "#fef9c3" },
    { id: "dog", name: "Dog", soundText: "Woof woof!", emoji: "🐶", bg: "#ffedd5" },
    { id: "cat", name: "Cat", soundText: "Meow!", emoji: "🐱", bg: "#fce7f3" },
    { id: "duck", name: "Duck", soundText: "Quack quack!", emoji: "🦆", bg: "#dbeafe" },
    { id: "lion", name: "Lion", soundText: "Roar!", emoji: "🦁", bg: "#fde68a" },
    { id: "sheep", name: "Sheep", soundText: "Baa!", emoji: "🐑", bg: "#f1f5f9" },
    { id: "pig", name: "Pig", soundText: "Oink oink!", emoji: "🐷", bg: "#fbcfe8" },
    { id: "frog", name: "Frog", soundText: "Ribbit!", emoji: "🐸", bg: "#dcfce7" },
    { id: "elephant", name: "Elephant", soundText: "Trumpet!", emoji: "🐘", bg: "#e2e8f0" },
    { id: "rooster", name: "Rooster", soundText: "Cock-a-doodle-doo!", emoji: "🐓", bg: "#fee2e2" },
    { id: "horse", name: "Horse", soundText: "Neigh!", emoji: "🐴", bg: "#fef3c7" },
    { id: "monkey", name: "Monkey", soundText: "Ooh ooh ah ah!", emoji: "🐒", bg: "#ffedd5" },
  ];

  const FRUITS_VEGGIES = [
    { id: "apple", name: "Apple", kind: "fruit", emoji: "🍎", say: "Crunchy and sweet!", bg: "#fee2e2" },
    { id: "banana", name: "Banana", kind: "fruit", emoji: "🍌", say: "Yellow and yummy!", bg: "#fef9c3" },
    { id: "orange", name: "Orange", kind: "fruit", emoji: "🍊", say: "Juicy and bright!", bg: "#ffedd5" },
    { id: "strawberry", name: "Strawberry", kind: "fruit", emoji: "🍓", say: "Red and sweet!", bg: "#ffe4e6" },
    { id: "grapes", name: "Grapes", kind: "fruit", emoji: "🍇", say: "Little purple bunch!", bg: "#ede9fe" },
    { id: "watermelon", name: "Watermelon", kind: "fruit", emoji: "🍉", say: "Big and juicy!", bg: "#dcfce7" },
    { id: "mango", name: "Mango", kind: "fruit", emoji: "🥭", say: "Soft and sweet!", bg: "#fef3c7" },
    { id: "pear", name: "Pear", kind: "fruit", emoji: "🍐", say: "Green and tasty!", bg: "#ecfccb" },
    { id: "carrot", name: "Carrot", kind: "veggie", emoji: "🥕", say: "Rabbits love carrots!", bg: "#ffedd5" },
    { id: "broccoli", name: "Broccoli", kind: "veggie", emoji: "🥦", say: "Looks like a tiny tree!", bg: "#dcfce7" },
    { id: "tomato", name: "Tomato", kind: "veggie", emoji: "🍅", say: "Round and red!", bg: "#fee2e2" },
    { id: "corn", name: "Corn", kind: "veggie", emoji: "🌽", say: "Yellow and crunchy!", bg: "#fef9c3" },
    { id: "potato", name: "Potato", kind: "veggie", emoji: "🥔", say: "Great for yummy fries!", bg: "#fef3c7" },
    { id: "cucumber", name: "Cucumber", kind: "veggie", emoji: "🥒", say: "Cool and crunchy!", bg: "#d1fae5" },
    { id: "peas", name: "Peas", kind: "veggie", svg: SVGS.peas, say: "Three happy green peas!", bg: "#dcfce7" },
    { id: "pumpkin", name: "Pumpkin", kind: "veggie", emoji: "🎃", say: "Big and round!", bg: "#fed7aa" },
  ];

  const COLOURS = [
    {
      id: "red", name: "Red", hex: "#ef4444", bg: "#fee2e2",
      objects: [
        { emoji: "🍎", label: "Red apple" },
        { emoji: "🚒", label: "Red fire truck" },
        { emoji: "❤️", label: "Red heart" },
      ],
    },
    {
      id: "blue", name: "Blue", hex: "#3b82f6", bg: "#dbeafe",
      objects: [
        { emoji: "🐳", label: "Blue whale" },
        { emoji: "💧", label: "Blue drop" },
        { svg: SVGS.blueberry, label: "Blueberry" },
      ],
    },
    {
      id: "green", name: "Green", hex: "#22c55e", bg: "#dcfce7",
      objects: [
        { emoji: "🐸", label: "Green frog" },
        { emoji: "🍃", label: "Green leaf" },
        { emoji: "🥦", label: "Green broccoli" },
      ],
    },
    {
      id: "yellow", name: "Yellow", hex: "#facc15", bg: "#fef9c3",
      objects: [
        { emoji: "☀️", label: "Yellow sun" },
        { emoji: "🍌", label: "Yellow banana" },
        { emoji: "🐥", label: "Yellow chick" },
      ],
    },
    {
      id: "orange", name: "Orange", hex: "#f97316", bg: "#ffedd5",
      objects: [
        { emoji: "🍊", label: "Orange fruit" },
        { emoji: "🥕", label: "Orange carrot" },
        { emoji: "🎃", label: "Orange pumpkin" },
      ],
    },
    {
      id: "pink", name: "Pink", hex: "#ec4899", bg: "#fce7f3",
      objects: [
        { emoji: "🦩", label: "Pink flamingo" },
        { emoji: "🌸", label: "Pink flower" },
        { emoji: "💗", label: "Pink heart" },
      ],
    },
    {
      id: "purple", name: "Purple", hex: "#8b5cf6", bg: "#ede9fe",
      objects: [
        { emoji: "🍇", label: "Purple grapes" },
        { emoji: "🍆", label: "Purple eggplant" },
        { emoji: "☂️", label: "Purple umbrella" },
      ],
    },
    {
      id: "brown", name: "Brown", hex: "#92400e", bg: "#fde68a",
      objects: [
        { emoji: "🐻", label: "Brown bear" },
        { emoji: "🍪", label: "Brown cookie" },
        { emoji: "🍫", label: "Brown chocolate" },
      ],
    },
    {
      id: "black", name: "Black", hex: "#1e293b", bg: "#e2e8f0",
      objects: [
        { emoji: "🐈‍⬛", label: "Black cat" },
        { emoji: "🎩", label: "Black hat" },
        { emoji: "🐧", label: "Black penguin" },
      ],
    },
    {
      id: "white", name: "White", hex: "#ffffff", bg: "#f8fafc",
      objects: [
        { emoji: "☁️", label: "White cloud" },
        { emoji: "⛄", label: "White snowman" },
        { emoji: "🐑", label: "White sheep" },
      ],
    },
  ];

  const SHAPES = [
    { id: "circle", name: "Circle", color: "#ff6b6b", bg: "#fee2e2", say: "Round and round like a ball!", examples: "⚽ 🕐" },
    { id: "square", name: "Square", color: "#3b82f6", bg: "#dbeafe", say: "Four equal sides!", examples: "🎁 🪟" },
    { id: "triangle", name: "Triangle", color: "#22c55e", bg: "#dcfce7", say: "Three pointy corners!", examples: "🍕 ⛰️" },
    { id: "rectangle", name: "Rectangle", color: "#f97316", bg: "#ffedd5", say: "Two long sides and two short sides!", examples: "📕 🚪" },
    { id: "star", name: "Star", color: "#facc15", bg: "#fef9c3", say: "Twinkle, twinkle in the sky!", examples: "⭐ ✨" },
    { id: "oval", name: "Oval", color: "#8b5cf6", bg: "#ede9fe", say: "Shaped like a smooth egg!", examples: "🥚 🍉" },
    { id: "heart", name: "Heart", color: "#ec4899", bg: "#fce7f3", say: "A happy shape for love!", examples: "❤️ 💗" },
    { id: "diamond", name: "Diamond", color: "#06b6d4", bg: "#cffafe", say: "Like a flying kite!", examples: "🪁 💎" },
  ];

  const BODY_PARTS = [
    { id: "head", name: "Head", emoji: "🧑", say: "I think with my head!" },
    { id: "eyes", name: "Eyes", emoji: "👀", say: "I see with my eyes!" },
    { id: "ears", name: "Ears", emoji: "👂", say: "I hear sounds with my ears!" },
    { id: "nose", name: "Nose", emoji: "👃", say: "I smell flowers with my nose!" },
    { id: "mouth", name: "Mouth", emoji: "👄", say: "I smile and talk with my mouth!" },
    { id: "arms", name: "Arms", emoji: "💪", say: "I give big hugs with my arms!" },
    { id: "hands", name: "Hands", emoji: "🙌", say: "I clap and wave with my hands!" },
    { id: "tummy", name: "Tummy", emoji: "😊", say: "Yummy food goes in my tummy!" },
    { id: "legs", name: "Legs", emoji: "🦵", say: "I jump and run with my legs!" },
    { id: "feet", name: "Feet", emoji: "🦶", say: "I walk and dance with my feet!" },
  ];

  const VEHICLES = [
    { id: "car", name: "Car", soundText: "Beep beep!", emoji: "🚗", bg: "#fee2e2" },
    { id: "bus", name: "Bus", soundText: "Honk honk!", emoji: "🚌", bg: "#fef9c3" },
    { id: "train", name: "Train", soundText: "Choo choo!", emoji: "🚂", bg: "#dbeafe" },
    { id: "plane", name: "Aeroplane", soundText: "Whoosh!", emoji: "✈️", bg: "#e0f2fe" },
    { id: "bicycle", name: "Bicycle", soundText: "Ring ring!", emoji: "🚲", bg: "#dcfce7" },
    { id: "firetruck", name: "Fire Truck", soundText: "Nee-naw!", emoji: "🚒", bg: "#ffe4e6" },
    { id: "police", name: "Police Car", soundText: "Wee-woo!", emoji: "🚓", bg: "#e0e7ff" },
    { id: "boat", name: "Boat", soundText: "Toot toot!", emoji: "⛵", bg: "#cffafe" },
    { id: "helicopter", name: "Helicopter", soundText: "Whir whir!", emoji: "🚁", bg: "#ffedd5" },
    { id: "rocket", name: "Rocket", soundText: "Zoom!", emoji: "🚀", bg: "#ede9fe" },
  ];

  const MATCH_POOL = [
    { id: "apple", word: "Apple", emoji: "🍎" },
    { id: "cat", word: "Cat", emoji: "🐱" },
    { id: "dog", word: "Dog", emoji: "🐶" },
    { id: "car", word: "Car", emoji: "🚗" },
    { id: "sun", word: "Sun", emoji: "☀️" },
    { id: "star", word: "Star", emoji: "⭐" },
    { id: "duck", word: "Duck", emoji: "🦆" },
    { id: "banana", word: "Banana", emoji: "🍌" },
    { id: "frog", word: "Frog", emoji: "🐸" },
    { id: "lion", word: "Lion", emoji: "🦁" },
    { id: "flower", word: "Flower", emoji: "🌸" },
    { id: "train", word: "Train", emoji: "🚂" },
  ];

  const PRAISES = [
    { text: "Great Job!", emoji: "🌟" },
    { text: "Well Done!", emoji: "🎉" },
    { text: "Yay! You Did It!", emoji: "🥳" },
    { text: "Awesome!", emoji: "⭐" },
    { text: "Super Star!", emoji: "✨" },
    { text: "Hooray!", emoji: "🎈" },
    { text: "Wonderful!", emoji: "🌈" },
  ];

  const STICKERS = ["🦄", "🌈", "🐻", "🚀", "🦋", "🍭", "🐼", "🦖", "🌻", "🎈", "👑", "🐶"];

  /* ── Ages 4–5 Pre-K Readiness Data ────────────────────────────── */
  const PHONICS = [
    { letter: "A", sound: "ah", word: "Apple", emoji: "🍎", color: "#ef4444", bg: "#fee2e2", say: "A makes the ah sound, like Apple!" },
    { letter: "B", sound: "buh", word: "Bear", emoji: "🐻", color: "#2563eb", bg: "#dbeafe", say: "B makes the buh sound, like Bear!" },
    { letter: "C", sound: "kuh", word: "Cat", emoji: "🐱", color: "#f59e0b", bg: "#fef3c7", say: "C makes the kuh sound, like Cat!" },
    { letter: "D", sound: "duh", word: "Dog", emoji: "🐶", color: "#a16207", bg: "#fef9c3", say: "D makes the duh sound, like Dog!" },
    { letter: "E", sound: "eh", word: "Egg", emoji: "🥚", color: "#64748b", bg: "#e2e8f0", say: "E makes the eh sound, like Egg!" },
    { letter: "F", sound: "fuh", word: "Frog", emoji: "🐸", color: "#16a34a", bg: "#dcfce7", say: "F makes the fuh sound, like Frog!" },
    { letter: "G", sound: "guh", word: "Goat", emoji: "🐐", color: "#8b5cf6", bg: "#ede9fe", say: "G makes the guh sound, like Goat!" },
    { letter: "H", sound: "huh", word: "Hat", emoji: "🎩", color: "#ec4899", bg: "#fce7f3", say: "H makes the huh sound, like Hat!" },
    { letter: "I", sound: "ih", word: "Igloo", emoji: "🧊", color: "#0ea5e9", bg: "#e0f2fe", say: "I makes the ih sound, like Igloo!" },
    { letter: "J", sound: "juh", word: "Jam", emoji: "🍓", color: "#f97316", bg: "#ffedd5", say: "J makes the juh sound, like Jam!" },
    { letter: "K", sound: "kuh", word: "Kite", emoji: "🪁", color: "#14b8a6", bg: "#ccfbf1", say: "K makes the kuh sound, like Kite!" },
    { letter: "L", sound: "luh", word: "Lion", emoji: "🦁", color: "#eab308", bg: "#fef9c3", say: "L makes the luh sound, like Lion!" },
    { letter: "M", sound: "muh", word: "Moon", emoji: "🌙", color: "#4f46e5", bg: "#e0e7ff", say: "M makes the muh sound, like Moon!" },
    { letter: "N", sound: "nuh", word: "Nut", emoji: "🥜", color: "#b45309", bg: "#fde68a", say: "N makes the nuh sound, like Nut!" },
    { letter: "O", sound: "aw", word: "Octopus", emoji: "🐙", color: "#ea580c", bg: "#fed7aa", say: "O makes the aw sound, like Octopus!" },
    { letter: "P", sound: "puh", word: "Pig", emoji: "🐷", color: "#ec4899", bg: "#fce7f3", say: "P makes the puh sound, like Pig!" },
    { letter: "Q", sound: "kwuh", word: "Queen", emoji: "👑", color: "#a855f7", bg: "#f3e8ff", say: "Q makes the kwuh sound, like Queen!" },
    { letter: "R", sound: "ruh", word: "Rabbit", emoji: "🐰", color: "#f43f5e", bg: "#ffe4e6", say: "R makes the ruh sound, like Rabbit!" },
    { letter: "S", sound: "sss", word: "Sun", emoji: "☀️", color: "#eab308", bg: "#fef9c3", say: "S makes the sss sound, like Sun!" },
    { letter: "T", sound: "tuh", word: "Turtle", emoji: "🐢", color: "#15803d", bg: "#dcfce7", say: "T makes the tuh sound, like Turtle!" },
    { letter: "U", sound: "uh", word: "Umbrella", emoji: "☂️", color: "#7c3aed", bg: "#ede9fe", say: "U makes the uh sound, like Umbrella!" },
    { letter: "V", sound: "vuh", word: "Van", emoji: "🚐", color: "#0284c7", bg: "#e0f2fe", say: "V makes the vuh sound, like Van!" },
    { letter: "W", sound: "wuh", word: "Whale", emoji: "🐳", color: "#2563eb", bg: "#dbeafe", say: "W makes the wuh sound, like Whale!" },
    { letter: "X", sound: "ks", word: "Box", emoji: "📦", color: "#dc2626", bg: "#fee2e2", say: "X makes the ks sound, like Box!" },
    { letter: "Y", sound: "yuh", word: "Yarn", emoji: "🧶", color: "#db2777", bg: "#fce7f3", say: "Y makes the yuh sound, like Yarn!" },
    { letter: "Z", sound: "zzz", word: "Zebra", emoji: "🦓", color: "#334155", bg: "#e2e8f0", say: "Z makes the zzz sound, like Zebra!" },
  ];

  const CVC_WORDS = [
    { word: "CAT", emoji: "🐱", bg: "#fef3c7", say: "C, A, T. Cat!" },
    { word: "DOG", emoji: "🐶", bg: "#ffedd5", say: "D, O, G. Dog!" },
    { word: "SUN", emoji: "☀️", bg: "#fef9c3", say: "S, U, N. Sun!" },
    { word: "HAT", emoji: "🎩", bg: "#ede9fe", say: "H, A, T. Hat!" },
    { word: "BUS", emoji: "🚌", bg: "#fef08a", say: "B, U, S. Bus!" },
    { word: "CUP", emoji: "☕", bg: "#dbeafe", say: "C, U, P. Cup!" },
    { word: "PIG", emoji: "🐷", bg: "#fce7f3", say: "P, I, G. Pig!" },
    { word: "BED", emoji: "🛏️", bg: "#e0f2fe", say: "B, E, D. Bed!" },
    { word: "BAT", emoji: "🦇", bg: "#e2e8f0", say: "B, A, T. Bat!" },
    { word: "FOX", emoji: "🦊", bg: "#fed7aa", say: "F, O, X. Fox!" },
    { word: "JAM", emoji: "🍓", bg: "#ffe4e6", say: "J, A, M. Jam!" },
    { word: "MAP", emoji: "🗺️", bg: "#dcfce7", say: "M, A, P. Map!" },
  ];

  const OPPOSITES = [
    {
      id: "big_small",
      a: { word: "Big", emoji: "🐘", say: "Big elephant!" },
      b: { word: "Small", emoji: "🐜", say: "Small ant!" },
      bg: "#dbeafe",
    },
    {
      id: "hot_cold",
      a: { word: "Hot", emoji: "🔥", say: "Hot fire!" },
      b: { word: "Cold", emoji: "❄️", say: "Cold snow!" },
      bg: "#fee2e2",
    },
    {
      id: "fast_slow",
      a: { word: "Fast", emoji: "🐆", say: "Fast cheetah!" },
      b: { word: "Slow", emoji: "🐢", say: "Slow turtle!" },
      bg: "#dcfce7",
    },
    {
      id: "happy_sad",
      a: { word: "Happy", emoji: "😊", say: "Happy smile!" },
      b: { word: "Sad", emoji: "😢", say: "Sad face!" },
      bg: "#fef9c3",
    },
    {
      id: "day_night",
      a: { word: "Day", emoji: "☀️", say: "Bright day!" },
      b: { word: "Night", emoji: "🌙", say: "Dark night!" },
      bg: "#ede9fe",
    },
    {
      id: "tall_short",
      a: { word: "Tall", emoji: "🦒", say: "Tall giraffe!" },
      b: { word: "Short", emoji: "🐥", say: "Short chick!" },
      bg: "#ffedd5",
    },
    {
      id: "loud_quiet",
      a: { word: "Loud", emoji: "📢", say: "Loud sound!" },
      b: { word: "Quiet", emoji: "🤫", say: "Quiet whisper!" },
      bg: "#fce7f3",
    },
    {
      id: "open_closed",
      a: { word: "Open", emoji: "📖", say: "Open book!" },
      b: { word: "Closed", emoji: "📕", say: "Closed book!" },
      bg: "#cffafe",
    },
  ];

  const DAYS = [
    { name: "Sunday", short: "Sun", emoji: "☀️", bg: "#fef9c3", say: "Sunday! A sunny fun day!" },
    { name: "Monday", short: "Mon", emoji: "🌈", bg: "#fee2e2", say: "Monday! Start a bright new week!" },
    { name: "Tuesday", short: "Tue", emoji: "🎨", bg: "#ffedd5", say: "Tuesday! Time to learn and play!" },
    { name: "Wednesday", short: "Wed", emoji: "⭐", bg: "#dcfce7", say: "Wednesday! Halfway through the week!" },
    { name: "Thursday", short: "Thu", emoji: "🎵", bg: "#dbeafe", say: "Thursday! Sing a happy song!" },
    { name: "Friday", short: "Fri", emoji: "🎉", bg: "#ede9fe", say: "Friday! Yay for the weekend!" },
    { name: "Saturday", short: "Sat", emoji: "🎈", bg: "#fce7f3", say: "Saturday! Play with family and friends!" },
  ];

  const SEASONS = [
    { name: "Spring", emoji: "🌸", bg: "#fce7f3", say: "Spring! Flowers bloom and birds sing!" },
    { name: "Summer", emoji: "☀️", bg: "#fef9c3", say: "Summer! Warm and sunny days!" },
    { name: "Autumn", emoji: "🍂", bg: "#ffedd5", say: "Autumn! Colourful leaves fall down!" },
    { name: "Winter", emoji: "❄️", bg: "#e0f2fe", say: "Winter! Cool and cozy days!" },
  ];

  const FEELINGS = [
    { id: "happy", name: "Happy", emoji: "😊", bg: "#fef9c3", say: "Happy! I feel smiley and glad!" },
    { id: "sad", name: "Sad", emoji: "😢", bg: "#dbeafe", say: "Sad. It is okay to ask for a hug!" },
    { id: "excited", name: "Excited", emoji: "🤩", bg: "#fce7f3", say: "Excited! I cannot wait to play!" },
    { id: "sleepy", name: "Sleepy", emoji: "😴", bg: "#ede9fe", say: "Sleepy. Time for a cozy rest!" },
    { id: "surprised", name: "Surprised", emoji: "😮", bg: "#ffedd5", say: "Surprised! Oh, wow!" },
    { id: "proud", name: "Proud", emoji: "🥳", bg: "#dcfce7", say: "Proud! I tried my very best!" },
    { id: "silly", name: "Silly", emoji: "😜", bg: "#cffafe", say: "Silly! Time for a happy giggle!" },
    { id: "angry", name: "Angry", emoji: "😠", bg: "#fee2e2", say: "Angry. Take a deep breath and count to three." },
  ];

  const NUMBERS_20 = [
    { num: 11, word: "Eleven", itemName: "stars", emoji: "⭐", color: "#f59e0b", bg: "#fef9c3" },
    { num: 12, word: "Twelve", itemName: "hearts", emoji: "❤️", color: "#ef4444", bg: "#fee2e2" },
    { num: 13, word: "Thirteen", itemName: "flowers", emoji: "🌸", color: "#ec4899", bg: "#fce7f3" },
    { num: 14, word: "Fourteen", itemName: "apples", emoji: "🍎", color: "#dc2626", bg: "#ffe4e6" },
    { num: 15, word: "Fifteen", itemName: "frogs", emoji: "🐸", color: "#16a34a", bg: "#dcfce7" },
    { num: 16, word: "Sixteen", itemName: "ducks", emoji: "🦆", color: "#0284c7", bg: "#dbeafe" },
    { num: 17, word: "Seventeen", itemName: "balloons", emoji: "🎈", color: "#8b5cf6", bg: "#ede9fe" },
    { num: 18, word: "Eighteen", itemName: "cookies", emoji: "🍪", color: "#b45309", bg: "#fde68a" },
    { num: 19, word: "Nineteen", itemName: "butterflies", emoji: "🦋", color: "#2563eb", bg: "#e0f2fe" },
    { num: 20, word: "Twenty", itemName: "gems", emoji: "💎", color: "#06b6d4", bg: "#cffafe" },
  ];

  const PATTERNS = [
    { id: "p1", seq: ["🍎", "🍌", "🍎", "🍌"], answer: { emoji: "🍎", label: "Apple" }, pool: [{ emoji: "🍎", label: "Apple" }, { emoji: "🍌", label: "Banana" }, { emoji: "🍇", label: "Grapes" }, { emoji: "🍓", label: "Strawberry" }] },
    { id: "p2", seq: ["⭐", "🌙", "⭐", "🌙"], answer: { emoji: "⭐", label: "Star" }, pool: [{ emoji: "⭐", label: "Star" }, { emoji: "🌙", label: "Moon" }, { emoji: "☀️", label: "Sun" }, { emoji: "☁️", label: "Cloud" }] },
    { id: "p3", seq: ["🐶", "🐱", "🐶", "🐱"], answer: { emoji: "🐶", label: "Dog" }, pool: [{ emoji: "🐶", label: "Dog" }, { emoji: "🐱", label: "Cat" }, { emoji: "🐸", label: "Frog" }, { emoji: "🐮", label: "Cow" }] },
    { id: "p4", seq: ["🔴", "🔵", "🔴", "🔵"], answer: { emoji: "🔴", label: "Red" }, pool: [{ emoji: "🔴", label: "Red" }, { emoji: "🔵", label: "Blue" }, { emoji: "🟢", label: "Green" }, { emoji: "🟡", label: "Yellow" }] },
    { id: "p5", seq: ["🚗", "🚗", "🚌", "🚗", "🚗"], answer: { emoji: "🚌", label: "Bus" }, pool: [{ emoji: "🚌", label: "Bus" }, { emoji: "🚗", label: "Car" }, { emoji: "🚂", label: "Train" }, { emoji: "✈️", label: "Plane" }] },
    { id: "p6", seq: ["🌸", "🌻", "🌸", "🌻"], answer: { emoji: "🌸", label: "Pink Flower" }, pool: [{ emoji: "🌸", label: "Pink Flower" }, { emoji: "🌻", label: "Sunflower" }, { emoji: "🍃", label: "Leaf" }, { emoji: "🌳", label: "Tree" }] },
    { id: "p7", seq: ["🍎", "🍊", "🍌", "🍎", "🍊"], answer: { emoji: "🍌", label: "Banana" }, pool: [{ emoji: "🍌", label: "Banana" }, { emoji: "🍎", label: "Apple" }, { emoji: "🍊", label: "Orange" }, { emoji: "🍐", label: "Pear" }] },
    { id: "p8", seq: ["🐸", "🐸", "🦆", "🐸", "🐸"], answer: { emoji: "🦆", label: "Duck" }, pool: [{ emoji: "🦆", label: "Duck" }, { emoji: "🐸", label: "Frog" }, { emoji: "🦁", label: "Lion" }, { emoji: "🐻", label: "Bear" }] },
  ];

  const ADD_POOL = [
    { id: "a1", emoji: "🍎", item: "apples", x: 1, y: 1 },
    { id: "a2", emoji: "🍎", item: "apples", x: 2, y: 1 },
    { id: "a3", emoji: "⭐", item: "stars", x: 2, y: 2 },
    { id: "a4", emoji: "🦆", item: "ducks", x: 3, y: 1 },
    { id: "a5", emoji: "🍪", item: "cookies", x: 3, y: 2 },
    { id: "a6", emoji: "🎈", item: "balloons", x: 2, y: 3 },
    { id: "a7", emoji: "🌸", item: "flowers", x: 4, y: 1 },
    { id: "a8", emoji: "🍓", item: "strawberries", x: 4, y: 2 },
    { id: "a9", emoji: "🚗", item: "cars", x: 3, y: 3 },
    { id: "a10", emoji: "🐻", item: "bears", x: 5, y: 1 },
    { id: "a11", emoji: "🦋", item: "butterflies", x: 4, y: 3 },
    { id: "a12", emoji: "🍌", item: "bananas", x: 5, y: 2 },
    { id: "a13", emoji: "🐸", item: "frogs", x: 5, y: 3 },
    { id: "a14", emoji: "❤️", item: "hearts", x: 4, y: 4 },
    { id: "a15", emoji: "💎", item: "gems", x: 5, y: 4 },
    { id: "a16", emoji: "☀️", item: "suns", x: 5, y: 5 },
  ];

  const COMPARE_POOL = [
    { id: "c1", emoji: "🍎", item: "apples", left: 2, right: 5 },
    { id: "c2", emoji: "🦆", item: "ducks", left: 6, right: 3 },
    { id: "c3", emoji: "⭐", item: "stars", left: 4, right: 1 },
    { id: "c4", emoji: "🍪", item: "cookies", left: 3, right: 7 },
    { id: "c5", emoji: "🎈", item: "balloons", left: 5, right: 2 },
    { id: "c6", emoji: "🍓", item: "strawberries", left: 1, right: 4 },
    { id: "c7", emoji: "🐸", item: "frogs", left: 6, right: 4 },
    { id: "c8", emoji: "🌸", item: "flowers", left: 2, right: 6 },
    { id: "c9", emoji: "🐻", item: "bears", left: 7, right: 3 },
    { id: "c10", emoji: "🚗", item: "cars", left: 3, right: 5 },
  ];

  window.LittleLearnersData = {
    CATEGORIES,
    MINI_GAMES,
    ALPHABET,
    NUMBERS,
    NUMBERS_20,
    ANIMALS,
    FRUITS_VEGGIES,
    COLOURS,
    SHAPES,
    BODY_PARTS,
    VEHICLES,
    PHONICS,
    CVC_WORDS,
    OPPOSITES,
    DAYS,
    SEASONS,
    FEELINGS,
    PATTERNS,
    ADD_POOL,
    COMPARE_POOL,
    MATCH_POOL,
    PRAISES,
    STICKERS,
    SVGS,
    makeShapeSvg,
    makeSplashSvg,
    makeBodyKidSvg,
  };
})();
