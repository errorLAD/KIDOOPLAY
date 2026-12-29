"""
Centralized Dynamic SEO, Structured Data & Sitemap Configuration for KiddoPlay.in.

Single source of truth for:
- Every active, indexable educational game & age-group learning hub
- Educational category landing pages (only genuinely populated categories)
- Multiplication Tables Hub (/math-tables/) and Tables 1–20 (/math-tables/1/ .. /20/)
- JSON-LD structured data builders (WebSite, Organization, BreadcrumbList, LearningResource, Game, ItemList, FAQPage)
- Dynamic sitemap.xml entries (excluding redirected/hidden/API/admin routes)
"""

from __future__ import annotations

import json
from typing import Any
from django.conf import settings

LASTMOD = "2026-12-28"
SITE_URL = getattr(settings, "SITE_URL", "https://kiddoplay.in").rstrip("/")
DEFAULT_OG_IMAGE = f"{SITE_URL}/static/images/kiddoplay-og.png"


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Active Indexable Games & Learning Hubs (Verified Existing Routes)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

GAMES_SEO: list[dict[str, Any]] = [
    {
        "id": "table_world",
        "name": "Table World",
        "url_path": "/table-world/",
        "route_name": "game:table_world",
        "seo_title": "Table World – Interactive Multiplication Tables 1–20 | KiddoPlay",
        "meta_description": (
            "Explore 20 colourful multiplication table worlds for kids aged 5–12. "
            "Learn maths tables with animated groups, English & Hindi sing-along beats, "
            "Table Staircase, Magical Train, Memory Magic, Boss Challenge and Learning Passport."
        ),
        "primary_topic": "interactive multiplication tables for kids",
        "secondary_topics": ["maths tables 1 to 20", "sing along tables", "hindi pahada"],
        "age_group": "Ages 5–12",
        "age_min": 5,
        "age_max": 12,
        "categories": ["maths", "brain", "learning"],
        "category_label": "Maths Tables",
        "difficulty": "Beginner to Advanced (Tables 1–20)",
        "emoji": "🧮",
        "summary": "20 magical worlds to play, sing, and remember multiplication tables 1–20.",
        "intro": "Turn traditional multiplication memorization into an adventure across 20 themed worlds with voice, rhythm, and friendly mini-games.",
        "how_to_play": [
            "Pick any world from Table 1 (Sunny Seed Meadow) to Table 20 (Champion Citadel).",
            "Use Learn Tables to tap equations, animate grouped objects, or climb the Table Staircase.",
            "Switch to Sing Along for English or Hindi voice rhymes with synthesized rhythm beats.",
            "Play Magical Table Train, Memory Magic, Build Your Table, and Boss Challenge to earn Passport stamps.",
        ],
        "objectives": [
            "Recall multiplication facts from ×1 to ×10 for tables 1–20.",
            "Understand multiplication as repeated addition and equal groups.",
            "Strengthen skip-counting patterns and number fluency.",
        ],
        "skills": ["Multiplication fluency", "Skip counting", "Pattern recognition", "Auditory memory"],
        "related_ids": ["practice", "number_catcher", "pizza_fractions", "junior_learners"],
        "faqs": [
            ("Is Table World free?", "Yes. All 20 multiplication worlds, sing-along beats, and Passport tracking are free with no account needed."),
            ("Does Table World support Hindi?", "Yes. Sing Along includes both English and traditional Hindi table chant options using your browser's speech engine."),
        ],
    },
    {
        "id": "memory_match",
        "name": "Memory Match",
        "url_path": "/games/memory-match/",
        "route_name": "game:memory_match",
        "seo_title": "Free Memory Match Game for Kids | KiddoPlay",
        "meta_description": (
            "Play a fun memory matching game for kids on KiddoPlay. Practice concentration, "
            "visual recognition and memory skills through interactive card-flipping challenges."
        ),
        "primary_topic": "memory match game for kids",
        "secondary_topics": ["concentration game", "card matching game online", "visual memory"],
        "age_group": "Ages 4–12",
        "age_min": 4,
        "age_max": 12,
        "categories": ["memory", "brain", "learning"],
        "category_label": "Memory & Brain",
        "difficulty": "Easy to Challenging",
        "emoji": "🃏",
        "summary": "Flip cards, remember positions, and match pairs in fewer moves.",
        "intro": "A cheerful browser card-matching challenge that helps kids boost focus, spatial recall, and pattern recognition — including Daily Challenge mode.",
        "how_to_play": [
            "Tap any face-down card to reveal its picture.",
            "Flip a second card and try to find its matching pair.",
            "Remember card locations so you can clear the board in fewer moves and faster time.",
        ],
        "objectives": [
            "Improve short-term working memory and visual recall.",
            "Build sustained attention and calm problem-solving.",
        ],
        "skills": ["Working memory", "Concentration", "Visual recognition", "Spatial recall"],
        "related_ids": ["word_scramble", "higher_or_lower", "little_learners", "smart_learners"],
        "faqs": [
            ("Does Memory Match save best scores?", "Yes. Best moves, times, and sound preferences are stored locally in your browser's localStorage."),
            ("Can younger children play Memory Match?", "Yes. Start with smaller boards to build confidence before trying larger grids or the Daily Challenge."),
        ],
    },
    {
        "id": "pizza_fractions",
        "name": "Pizza Fractions",
        "url_path": "/games/pizza-fractions/",
        "route_name": "game:pizza_fractions",
        "seo_title": "Pizza Fractions Game for Kids – Learn Fractions Visually | KiddoPlay",
        "meta_description": (
            "Learn fractions visually with the free Pizza Fractions game on KiddoPlay. "
            "Slice, tap and serve cartoon pizza orders to master halves, quarters, and numerators."
        ),
        "primary_topic": "fractions game for kids",
        "secondary_topics": ["pizza fractions online", "visual fractions practice", "maths fractions"],
        "age_group": "Ages 6–12",
        "age_min": 6,
        "age_max": 12,
        "categories": ["maths", "learning"],
        "category_label": "Maths Games",
        "difficulty": "Progressive Levels",
        "emoji": "🍕",
        "summary": "Slice, tap, and serve tasty fraction orders to happy customers.",
        "intro": "Make fractions intuitive instead of abstract by building real visual pizza slices matching each order.",
        "how_to_play": [
            "Read the customer's fraction order (for example, 3/4 or 2/6).",
            "Tap the pizza slices to match the requested fraction.",
            "Serve the order to earn stars and progress to trickier fractions.",
        ],
        "objectives": [
            "Understand numerators and denominators visually.",
            "Recognize equal parts of a whole and equivalent fractions.",
        ],
        "skills": ["Visual fractions", "Part-whole reasoning", "Mental maths", "Attention to detail"],
        "related_ids": ["number_catcher", "coin_collector", "table_world", "practice"],
        "faqs": [
            ("What age is Pizza Fractions best for?", "It works best for children aged 6–12 learning halves, thirds, quarters, and fraction comparisons."),
        ],
    },
    {
        "id": "number_catcher",
        "name": "Number Catcher",
        "url_path": "/games/number-catcher/",
        "route_name": "game:number_catcher",
        "seo_title": "Number Catcher Game – Fast Maths Bubble Game for Kids | KiddoPlay",
        "meta_description": (
            "Play Number Catcher free on KiddoPlay! Pop falling bubbles to hit target numbers "
            "and practise quick addition, subtraction, and mental maths for ages 6–11."
        ),
        "primary_topic": "number game for kids",
        "secondary_topics": ["mental maths game", "bubble maths game", "quick arithmetic"],
        "age_group": "Ages 6–11",
        "age_min": 6,
        "age_max": 11,
        "categories": ["maths", "brain", "learning"],
        "category_label": "Maths Games",
        "difficulty": "Multi-World Progressive",
        "emoji": "🫧",
        "summary": "Pop falling number bubbles to hit the exact target value.",
        "intro": "An energetic arcade maths game that strengthens quick mental calculation and hand-eye coordination.",
        "how_to_play": [
            "Check the target number shown at the top of the screen.",
            "Tap falling bubbles that match or combine to hit the target.",
            "Clear levels to earn stars and unlock playful themes locally.",
        ],
        "objectives": [
            "Build speed and accuracy in mental arithmetic.",
            "Practise number sense under gentle arcade momentum.",
        ],
        "skills": ["Mental arithmetic", "Number sense", "Focus", "Reaction speed"],
        "related_ids": ["whack_a_number", "higher_or_lower", "table_world", "pizza_fractions"],
        "faqs": [
            ("Can Number Catcher be played on mobile?", "Yes. Falling bubbles are sized for easy touch tapping on smartphones and tablets."),
        ],
    },
    {
        "id": "coin_collector",
        "name": "Coin Collector",
        "url_path": "/games/coin-collector/",
        "route_name": "game:coin_collector",
        "seo_title": "Coin Collector – Kids Money & Counting Game | KiddoPlay",
        "meta_description": (
            "Practise counting money and adding coins with Coin Collector on KiddoPlay. "
            "Free educational maths arcade game for children aged 5–10."
        ),
        "primary_topic": "money counting game for kids",
        "secondary_topics": ["coin math game", "counting coins online", "addition practice"],
        "age_group": "Ages 5–10",
        "age_min": 5,
        "age_max": 10,
        "categories": ["maths", "learning"],
        "category_label": "Maths Games",
        "difficulty": "Easy to Medium",
        "emoji": "🪙",
        "summary": "Tap coins to match the exact target amount and unlock fun skins.",
        "intro": "A hands-on kids money game that turns everyday coin counting and addition into a rewarding mini-shop challenge.",
        "how_to_play": [
            "Look at the target amount shown on screen.",
            "Tap coins from the bank to add them to your tray.",
            "Match the exact total without going over to clear the round.",
        ],
        "objectives": [
            "Combine coin values to reach exact totals.",
            "Strengthen practical addition and early financial literacy.",
        ],
        "skills": ["Coin counting", "Addition", "Financial awareness", "Problem solving"],
        "related_ids": ["pizza_fractions", "number_catcher", "practice", "junior_learners"],
        "faqs": [
            ("Does Coin Collector use real money?", "No. It uses playful in-game coins and local save progress only — no real purchases or ads."),
        ],
    },
    {
        "id": "higher_or_lower",
        "name": "Higher or Lower",
        "url_path": "/games/higher-or-lower/",
        "route_name": "game:higher_or_lower",
        "seo_title": "Higher or Lower Number Game for Kids | KiddoPlay",
        "meta_description": (
            "Play Higher or Lower free on KiddoPlay! Compare numbers, estimate odds, "
            "and build winning streaks in a quick brain-friendly number game for kids."
        ),
        "primary_topic": "higher or lower number game",
        "secondary_topics": ["comparing numbers game", "probability game for kids", "number sense"],
        "age_group": "Ages 5–12",
        "age_min": 5,
        "age_max": 12,
        "categories": ["maths", "brain", "learning"],
        "category_label": "Brain & Maths",
        "difficulty": "Easy to Hard",
        "emoji": "📈",
        "summary": "Predict whether the next number will be higher or lower and build streaks.",
        "intro": "A snappy number-comparison and estimation game ideal for quick brain warm-ups at home or in class.",
        "how_to_play": [
            "Read the current number displayed on the card.",
            "Tap Higher or Lower to predict the next number.",
            "Keep your streak alive to beat your personal best or Daily Challenge.",
        ],
        "objectives": [
            "Compare greater-than and less-than relationships quickly.",
            "Introduce intuitive estimation and simple probability.",
        ],
        "skills": ["Number comparison", "Estimation", "Logical prediction", "Quick thinking"],
        "related_ids": ["number_catcher", "whack_a_number", "memory_match", "table_world"],
        "faqs": [
            ("Is Higher or Lower good for classrooms?", "Yes. Teachers can project it for quick 3-minute mental maths warm-ups."),
        ],
    },
    {
        "id": "whack_a_number",
        "name": "Whack-a-Number",
        "url_path": "/games/whack-a-number/",
        "route_name": "game:whack_a_number",
        "seo_title": "Whack-a-Number – Fun Arcade Number Reflex Game for Kids | KiddoPlay",
        "meta_description": (
            "Spot it, tap it, and smash your high score in Whack-a-Number on KiddoPlay! "
            "A lively free number recognition and reflex game for kids aged 5–10."
        ),
        "primary_topic": "whack a number game for kids",
        "secondary_topics": ["number recognition game", "kids reflex maths game", "arcade maths"],
        "age_group": "Ages 5–10",
        "age_min": 5,
        "age_max": 10,
        "categories": ["maths", "brain", "learning"],
        "category_label": "Maths Arcade",
        "difficulty": "Classic & Challenge Modes",
        "emoji": "🔨",
        "summary": "Spot the target number quickly and tap it to beat your high score.",
        "intro": "Combines playful arcade reflex action with sharp number scanning and rapid focus.",
        "how_to_play": [
            "Read the target number or rule shown above the board.",
            "Tap matching numbers as they pop up while ignoring distractors.",
            "Build combos to climb your local leaderboard.",
        ],
        "objectives": [
            "Sharpen number recognition and visual scanning.",
            "Practise focused attention and impulse control.",
        ],
        "skills": ["Number recognition", "Attention control", "Hand-eye coordination", "Mental speed"],
        "related_ids": ["number_catcher", "higher_or_lower", "memory_match", "coin_collector"],
        "faqs": [
            ("Does Whack-a-Number work on touchscreens?", "Yes. Buttons are designed for responsive tapping on phones, tablets, and smartboards."),
        ],
    },
    {
        "id": "word_scramble",
        "name": "Word Scramble",
        "url_path": "/games/word-scramble/",
        "route_name": "game:word_scramble",
        "seo_title": "Free Word Scramble Game for Kids – Spelling & Vocabulary | KiddoPlay",
        "meta_description": (
            "Unscramble mixed letters to discover words in KiddoPlay's free Word Scramble game! "
            "Build spelling, phonics, and vocabulary skills with Word of the Day and Daily 10."
        ),
        "primary_topic": "word scramble game for kids",
        "secondary_topics": ["spelling game online", "vocabulary puzzle", "unscramble letters"],
        "age_group": "Ages 6–12",
        "age_min": 6,
        "age_max": 12,
        "categories": ["english", "brain", "learning"],
        "category_label": "English & Word",
        "difficulty": "Multiple Word Lengths",
        "emoji": "🔀",
        "summary": "Unscramble letter tiles to build words and boost vocabulary.",
        "intro": "A joyful word-puzzle game featuring Word of the Day and Daily 10 challenges that strengthen spelling accuracy.",
        "how_to_play": [
            "Look at the scrambled letters and optional clue.",
            "Tap or type letters in order to spell the hidden word.",
            "Submit to check your answer and keep your daily streak growing.",
        ],
        "objectives": [
            "Reinforce spelling patterns and letter sequencing.",
            "Expand everyday English vocabulary naturally through play.",
        ],
        "skills": ["Spelling", "Vocabulary", "Anagram reasoning", "Phonics awareness"],
        "related_ids": ["missing_letters", "memory_match", "junior_learners", "smart_learners"],
        "faqs": [
            ("What modes are inside Word Scramble?", "Includes standard puzzles, Word of the Day, and a Daily 10 Words challenge with local streak tracking."),
        ],
    },
    {
        "id": "missing_letters",
        "name": "Missing Letters – Spelling Race",
        "url_path": "/games/missing-letters/",
        "route_name": "game:missing_letters",
        "seo_title": "Spelling Race – Two-Team Missing Letters Game | KiddoPlay",
        "meta_description": (
            "Race the Rabbit (Red Team) vs Tortoise (Blue Team) in Spelling Race on KiddoPlay! "
            "Free two-team English spelling game for classrooms, smartboards, and families."
        ),
        "primary_topic": "spelling race game for kids",
        "secondary_topics": ["missing letters game", "classroom english game", "two player spelling"],
        "age_group": "Ages 5–12",
        "age_min": 5,
        "age_max": 12,
        "categories": ["english", "multiplayer", "learning"],
        "category_label": "English & Team",
        "difficulty": "Grade-Selectable",
        "emoji": "🏁",
        "summary": "Rabbit vs Tortoise two-team missing-letters spelling sprint.",
        "intro": "Turn classroom spelling practice into an exciting head-to-head sprint where every right letter pushes your racer forward.",
        "how_to_play": [
            "Select grade level, word category, race length, and timer.",
            "Each team sees a word with a missing letter and four letter options.",
            "Pick the correct letter to sprint ahead toward the finish line.",
        ],
        "objectives": [
            "Improve spelling recall under friendly team competition.",
            "Encourage turn-taking, collaboration, and lively reading.",
        ],
        "skills": ["Spelling accuracy", "Letter-sound patterns", "Teamwork", "Reading speed"],
        "related_ids": ["word_scramble", "gk_team_battle", "practice", "junior_learners"],
        "faqs": [
            ("Can two children play on one device?", "Yes. On tablets, laptops, and smartboards both team panels sit side-by-side; on narrow phones they stack cleanly."),
        ],
    },
    {
        "id": "gk_team_battle",
        "name": "GK Team Battle",
        "url_path": "/games/gk-team-battle/",
        "route_name": "game:gk_team_battle",
        "seo_title": "GK Team Battle – General Knowledge Quiz for Kids | KiddoPlay",
        "meta_description": (
            "Play GK Team Battle free on KiddoPlay! Two teams compete in a fun general knowledge "
            "quiz covering science, geography, India, animals, and inventions for ages 2–12."
        ),
        "primary_topic": "general knowledge quiz for kids",
        "secondary_topics": ["gk team game", "classroom quiz game", "kids trivia India"],
        "age_group": "Ages 2–12",
        "age_min": 2,
        "age_max": 12,
        "categories": ["gk", "multiplayer", "brain", "learning"],
        "category_label": "GK & Team",
        "difficulty": "Quick, Standard & Grand",
        "emoji": "🌍",
        "summary": "Red vs Blue general knowledge quiz battle for homes and schools.",
        "intro": "A vibrant zero-ad, locally hosted two-team quiz game spanning science, nature, Indian & world geography, and fun facts.",
        "how_to_play": [
            "Pick Quick, Standard, or Grand Challenge mode and team names.",
            "Take turns answering multiple-choice general knowledge questions.",
            "Celebrate the winning team with a friendly victory finale.",
        ],
        "objectives": [
            "Build curiosity about science, geography, nature, and culture.",
            "Promote cooperative team discussion and listening.",
        ],
        "skills": ["General knowledge", "Reading comprehension", "Team communication", "Curiosity"],
        "related_ids": ["missing_letters", "junior_learners", "smart_learners", "table_world"],
        "faqs": [
            ("Does GK Team Battle load external scripts or ads?", "No. It runs 100% locally with zero ads and zero external third-party URLs."),
        ],
    },
    {
        "id": "coloring_studio",
        "name": "Magic Coloring Studio",
        "url_path": "/games/coloring-studio/",
        "route_name": "game:coloring_studio",
        "seo_title": "Magic Coloring Studio – Free Online Coloring Game for Kids | KiddoPlay",
        "meta_description": (
            "Draw, paint, and fill cute illustrations in Magic Coloring Studio on KiddoPlay! "
            "Free browser coloring game with 8 categories, brush tools, palettes, and local gallery."
        ),
        "primary_topic": "online coloring game for kids",
        "secondary_topics": ["kids painting game", "digital coloring book", "creative kids game"],
        "age_group": "Ages 2–10",
        "age_min": 2,
        "age_max": 10,
        "categories": ["brain", "learning"],
        "category_label": "Creative Play",
        "difficulty": "Open-Ended Creative",
        "emoji": "🎨",
        "summary": "Paint, fill, undo, and save colourful cartoon artwork locally.",
        "intro": "A calm creative studio featuring cute drawings across 8 categories, paint bucket, brushes, palettes, and a device-local gallery.",
        "how_to_play": [
            "Choose a category and cartoon drawing (like Baby Elephant).",
            "Pick a colour palette and switch between Paint Bucket, Paintbrush, and tools.",
            "Save favourite creations to your device's local gallery.",
        ],
        "objectives": [
            "Nurture creativity, colour recognition, and fine-motor control.",
            "Provide calm, pressure-free creative screen time.",
        ],
        "skills": ["Creativity", "Colour recognition", "Fine motor control", "Self-expression"],
        "related_ids": ["little_learners", "memory_match", "junior_learners", "word_scramble"],
        "faqs": [
            ("Where are saved drawings stored?", "Saved artworks stay inside your own browser's localStorage under cs_gallery — never uploaded to a server."),
        ],
    },
    {
        "id": "practice",
        "name": "Practice & Learn Arena",
        "url_path": "/practice/",
        "route_name": "game:practice",
        "seo_title": "Practice & Learn Maths Arena – Step-by-Step Solutions | KiddoPlay",
        "meta_description": (
            "Practise addition, subtraction, multiplication, division, fractions, decimals, "
            "percentages, and basic algebra at your own pace with step-by-step explanations."
        ),
        "primary_topic": "maths practice online for kids",
        "secondary_topics": ["step by step math solver kids", "untimed math practice", "10 math topics"],
        "age_group": "Ages 6–12",
        "age_min": 6,
        "age_max": 12,
        "categories": ["maths", "learning"],
        "category_label": "Maths Practice",
        "difficulty": "5 Levels (Grade 1–6+)",
        "emoji": "⭐",
        "summary": "Untimed practice across 10 maths topics with clear step-by-step solutions.",
        "intro": "Ideal for calm homework help and concept mastery without timers or competitive stress.",
        "how_to_play": [
            "Choose one of 10 maths topics (Addition through Algebra & Mental Maths).",
            "Select a difficulty from Beginner (Grade 1) to Advanced (Grade 6+).",
            "Answer at your own pace and read the step-by-step explanation after every question.",
        ],
        "objectives": [
            "Master core arithmetic, fractions, decimals, percentages, and algebra basics.",
            "Learn from mistakes using clear worked explanations.",
        ],
        "skills": ["Problem solving", "Arithmetic mastery", "Conceptual understanding", "Confidence"],
        "related_ids": ["table_world", "pizza_fractions", "number_catcher", "coin_collector"],
        "faqs": [
            ("Are there timers in Practice & Learn Arena?", "No. Practice mode is completely untimed so learners can think carefully and read every explanation."),
        ],
    },
    {
        "id": "little_learners",
        "name": "Little Learners (Ages 2–5)",
        "url_path": "/little-learners/",
        "route_name": "game:little_learners",
        "seo_title": "Educational Games for Toddlers & Preschoolers Ages 2–5 | KiddoPlay",
        "meta_description": (
            "Little Learners on KiddoPlay offers gentle, ad-free learning games for ages 2–5: "
            "ABCs, numbers 1–20, phonics, animals, colours, shapes, and voice-guided mini-games."
        ),
        "primary_topic": "educational games for ages 2 to 5",
        "secondary_topics": ["toddler learning games", "preschool abc games", "nursery games India"],
        "age_group": "Ages 2–5",
        "age_min": 2,
        "age_max": 5,
        "categories": ["english", "maths", "memory", "learning"],
        "category_label": "Age Hub (2–5)",
        "difficulty": "Gentle Early Learning",
        "emoji": "🌞",
        "summary": "ABCs, 123s, phonics, animals, colours, shapes & gentle voice-guided games.",
        "intro": "A calm, 100% locally hosted early-learning hub designed for toddlers and preschoolers with grown-up gated parent controls.",
        "how_to_play": [
            "Tap any colourful learning card to hear letters, numbers, or animal sounds aloud.",
            "Try mini-games like Find the Letter, Count Objects, Pattern Magic, and Spell the Word.",
            "Open For Grown-Ups to adjust voice speed, sound effects, or reset stickers.",
        ],
        "objectives": [
            "Build letter, number, colour, shape, and sound recognition.",
            "Support early speech, vocabulary, and listening skills.",
        ],
        "skills": ["Alphabet & phonics", "Counting 1–20", "Colours & shapes", "Listening"],
        "related_ids": ["coloring_studio", "memory_match", "junior_learners", "table_world"],
        "faqs": [
            ("Are there external links or ads in Little Learners?", "No. Little Learners runs with zero ads, zero external links, and locally hosted voice clips."),
        ],
    },
    {
        "id": "junior_learners",
        "name": "Junior Learners (Ages 6–9)",
        "url_path": "/junior-learners/",
        "route_name": "game:junior_learners",
        "seo_title": "Educational Games for Kids Ages 6–9 – Maths, English & Science | KiddoPlay",
        "meta_description": (
            "Explore 10 playable games and 6 learning categories for ages 6–9 on KiddoPlay: "
            "Maths, English, Science & Nature, Indian & World GK, Logic, and Computer basics."
        ),
        "primary_topic": "educational games for ages 6 to 9",
        "secondary_topics": ["primary school games India", "grade 1 to 4 learning games", "kids science quiz"],
        "age_group": "Ages 6–9",
        "age_min": 6,
        "age_max": 9,
        "categories": ["maths", "english", "gk", "memory", "brain", "learning"],
        "category_label": "Age Hub (6–9)",
        "difficulty": "Easy, Medium & Hard",
        "emoji": "🚀",
        "summary": "10 interactive games across Maths, English, Science, GK, Logic & Computers.",
        "intro": "Built for curious primary-school learners to level up core school subjects with badges, hints, and zero ads.",
        "how_to_play": [
            "Choose a game card or browse one of the 6 subject categories.",
            "Pick Easy, Medium, or Hard difficulty to match your comfort level.",
            "Collect badges and track stars locally on your device.",
        ],
        "objectives": [
            "Strengthen primary maths, grammar, spelling, and science comprehension.",
            "Develop logical sequences, geography knowledge, and computer safety awareness.",
        ],
        "skills": ["Maths & fractions", "English grammar", "Science & nature", "Indian & world GK"],
        "related_ids": ["table_world", "smart_learners", "gk_team_battle", "word_scramble"],
        "faqs": [
            ("How many games are inside Junior Learners?", "Junior Learners features 10 playable games and 6 full subject categories across 3 difficulty levels."),
        ],
    },
    {
        "id": "smart_learners",
        "name": "Smart Learners (Ages 9–12)",
        "url_path": "/smart-learners/",
        "route_name": "game:smart_learners",
        "seo_title": "Brain & Learning Games for Kids Ages 9–12 | KiddoPlay",
        "meta_description": (
            "Challenge young minds aged 9–12 with 12 games on KiddoPlay: Math Master, Sudoku Junior, "
            "Code Breaker, Science Lab Quiz, Geography Explorer, Algorithms & Brain Battle."
        ),
        "primary_topic": "educational games for ages 9 to 12",
        "secondary_topics": ["sudoku for kids", "coding logic games kids", "brain games class 4 to 7"],
        "age_group": "Ages 9–12",
        "age_min": 9,
        "age_max": 12,
        "categories": ["maths", "english", "gk", "memory", "brain", "learning"],
        "category_label": "Age Hub (9–12)",
        "difficulty": "Beginner, Intermediate & Advanced",
        "emoji": "🧠",
        "summary": "12 brain-building games covering algebra, Sudoku, coding, science & GK.",
        "intro": "Think bigger and solve smarter with progressive STEM, vocabulary, reasoning, and geography challenges — 100% locally hosted.",
        "how_to_play": [
            "Pick one of 12 games or 6 learning categories.",
            "Use Beginner (9–10), Intermediate (10–11), or Advanced (11–12) stages.",
            "Earn XP, badges, and daily streaks saved locally in your browser.",
        ],
        "objectives": [
            "Develop deductive reasoning, algorithmic thinking, and problem solving.",
            "Reinforce upper-primary maths, vocabulary, science, and geography.",
        ],
        "skills": ["Algebra & percentages", "Sudoku & logic", "Coding concepts", "Science & geography"],
        "related_ids": ["table_world", "junior_learners", "gk_team_battle", "memory_match"],
        "faqs": [
            ("Is Smart Learners safe for independent play?", "Yes. It runs completely locally with zero ads, no public chat, and parent-gated settings."),
        ],
    },
]

GAMES_BY_ID: dict[str, dict[str, Any]] = {g["id"]: g for g in GAMES_SEO}


def get_game_seo(game_id: str) -> dict[str, Any]:
    """Return enriched SEO config for a game, including resolved related games and full canonical URL."""
    g = dict(GAMES_BY_ID[game_id])
    g["canonical_url"] = f"{SITE_URL}{g['url_path']}"
    g["og_image"] = DEFAULT_OG_IMAGE
    g["lastmod"] = LASTMOD
    g["related_games"] = [GAMES_BY_ID[rid] for rid in g.get("related_ids", []) if rid in GAMES_BY_ID]
    return g


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Educational Category SEO Pages (Only Populated, Non-Thin Categories)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

CATEGORIES_SEO: dict[str, dict[str, Any]] = {
    "educational-games": {
        "slug": "educational-games",
        "url_path": "/educational-games/",
        "route_name": "game:cat_educational",
        "seo_title": "Free Educational Games for Kids Ages 2–12 | KiddoPlay",
        "meta_description": (
            "Browse all free educational games on KiddoPlay.in for children aged 2–12. "
            "Maths, English, Science, General Knowledge, Memory, Logic, Coding and Creative play — zero ads."
        ),
        "h1": "Free Educational Games for Kids (Ages 2–12)",
        "eyebrow": "Complete Learning Library",
        "intro": (
            "Welcome to the complete KiddoPlay library. Every game runs right in your browser with "
            "zero ads, zero account sign-ups, and touch-friendly controls for phones, tablets, laptops, "
            "and classroom smartboards."
        ),
        "benefits": [
            "Covers core school subjects alongside memory, creativity, and logic.",
            "Organized clearly by subject and age group (2–5, 6–9, and 9–12).",
            "Designed for both independent home practice and interactive classroom play.",
        ],
        "game_ids": [g["id"] for g in GAMES_SEO],
        "related_cats": ["math-games", "english-games", "brain-games", "learning-games"],
        "faqs": [
            ("Are all KiddoPlay educational games free?", "Yes. Every game in our library is free to play directly in your browser with no subscriptions or ads."),
            ("Do kids need to register an account?", "No. Children can tap any game and start learning immediately."),
        ],
    },
    "math-games": {
        "slug": "math-games",
        "url_path": "/math-games/",
        "route_name": "game:cat_math",
        "seo_title": "Free Maths Games for Kids – Addition, Fractions & Tables | KiddoPlay",
        "meta_description": (
            "Play free maths games for kids aged 5–12 on KiddoPlay! Practise multiplication tables 1–20, "
            "fractions, counting money, addition, subtraction, algebra, and mental maths."
        ),
        "h1": "Free Maths Games for Kids",
        "eyebrow": "Mathematics Hub",
        "intro": (
            "From visual Pizza Fractions and Coin Collector to Table World (tables 1–20) and untimed "
            "Practice & Learn Arena, these maths games help kids build real number confidence through play."
        ),
        "benefits": [
            "Turns arithmetic drills into hands-on visual challenges.",
            "Supports Grade 1 through Grade 6+ difficulty levels.",
            "Includes step-by-step explanations and multiplication audio learning.",
        ],
        "game_ids": ["table_world", "practice", "pizza_fractions", "number_catcher", "coin_collector", "whack_a_number", "higher_or_lower", "junior_learners", "smart_learners"],
        "related_cats": ["brain-games", "multiplayer-games", "learning-games", "educational-games"],
        "faqs": [
            ("Which KiddoPlay game is best for multiplication tables?", "Visit Table World (/table-world/) or our printable Math Tables Hub (/math-tables/) for interactive tables 1–20 with English and Hindi audio."),
            ("Is there an untimed maths practice mode?", "Yes. Practice & Learn Arena removes timers and shows step-by-step solutions for 10 maths topics."),
        ],
    },
    "english-games": {
        "slug": "english-games",
        "url_path": "/english-games/",
        "route_name": "game:cat_english",
        "seo_title": "Free English & Spelling Games for Kids | KiddoPlay",
        "meta_description": (
            "Improve spelling, phonics, vocabulary, and grammar with free English games for kids "
            "on KiddoPlay. Play Spelling Race, Word Scramble, Little, Junior & Smart Learners."
        ),
        "h1": "Free English & Spelling Games for Kids",
        "eyebrow": "Literacy & Vocabulary",
        "intro": (
            "Build strong reading, spelling, and vocabulary habits with friendly browser games ranging "
            "from toddler ABCs and phonics to two-team classroom spelling sprints and daily word puzzles."
        ),
        "benefits": [
            "Reinforces letter-sound phonics, spelling accuracy, and synonyms/antonyms.",
            "Offers solo Daily 10 puzzles alongside lively two-team classroom play.",
            "Works smoothly on touchscreens, tablets, and desktop keyboards.",
        ],
        "game_ids": ["missing_letters", "word_scramble", "little_learners", "junior_learners", "smart_learners"],
        "related_cats": ["multiplayer-games", "memory-games", "learning-games", "educational-games"],
        "faqs": [
            ("Are there phonics games for toddlers?", "Yes. Little Learners (Ages 2–5) includes ABC Alphabet, Letter Sounds, Simple Words, and Find the Letter with voice clips."),
        ],
    },
    "memory-games": {
        "slug": "memory-games",
        "url_path": "/memory-games/",
        "route_name": "game:cat_memory",
        "seo_title": "Free Memory Games for Kids – Focus & Brain Training | KiddoPlay",
        "meta_description": (
            "Play free memory games for kids on KiddoPlay to sharpen concentration, visual recall, "
            "and working memory. Featuring Memory Match, Table World, and age-group challenges."
        ),
        "h1": "Free Memory Games for Kids",
        "eyebrow": "Focus & Recall",
        "intro": (
            "Strengthen attention span and recall skills through playful matching games, sequential "
            "pattern challenges, and smart spaced repetition in Table World."
        ),
        "benefits": [
            "Boosts short-term visual and spatial working memory.",
            "Rewards calm focus and strategy rather than rushing.",
            "Progress stays private and local inside your browser.",
        ],
        "game_ids": ["memory_match", "table_world", "little_learners", "junior_learners", "smart_learners"],
        "related_cats": ["brain-games", "math-games", "english-games", "educational-games"],
        "faqs": [
            ("How does Memory Match help children learn?", "Flipping and remembering pairs strengthens working memory, pattern recognition, and sustained concentration."),
        ],
    },
    "brain-games": {
        "slug": "brain-games",
        "url_path": "/brain-games/",
        "route_name": "game:cat_brain",
        "seo_title": "Free Brain, Logic & Puzzle Games for Kids | KiddoPlay",
        "meta_description": (
            "Challenge young thinkers with free brain games, logic puzzles, Sudoku Junior, Code Breaker, "
            "Memory Match, Word Scramble, and Creative Studio on KiddoPlay.in."
        ),
        "h1": "Free Brain & Logic Games for Kids",
        "eyebrow": "Critical Thinking & Creativity",
        "intro": (
            "Keep curious minds buzzing with puzzles, sequence detectives, Sudoku, coding logic, "
            "memory matching, and calm creative painting — zero ads, safe for ages 2–12."
        ),
        "benefits": [
            "Encourages deductive reasoning, pattern spotting, and structured thinking.",
            "Blends energetic reflex games with calm, reflective puzzles.",
            "Adapts comfortably across ages 4–12 with progressive stages.",
        ],
        "game_ids": ["memory_match", "word_scramble", "higher_or_lower", "whack_a_number", "number_catcher", "coloring_studio", "smart_learners", "junior_learners", "gk_team_battle"],
        "related_cats": ["memory-games", "math-games", "general-knowledge-games", "educational-games"],
        "faqs": [
            ("Does KiddoPlay have Sudoku and coding puzzles?", "Yes! Smart Learners (Ages 9–12) includes Sudoku Junior, Code Breaker, Algorithm Builder, and Binary basics."),
        ],
    },
    "general-knowledge-games": {
        "slug": "general-knowledge-games",
        "url_path": "/general-knowledge-games/",
        "route_name": "game:cat_gk",
        "seo_title": "General Knowledge, Science & Geography Quiz Games for Kids | KiddoPlay",
        "meta_description": (
            "Explore science, nature, Indian states, world capitals, and inventions with free "
            "general knowledge quiz games for kids on KiddoPlay.in."
        ),
        "h1": "General Knowledge, Science & Geography Games",
        "eyebrow": "Discover the World",
        "intro": (
            "Spark curiosity about our planet, space, science, nature, and Indian & world geography "
            "through friendly team quizzes and topic-based learning hubs."
        ),
        "benefits": [
            "Includes Indian states, landmarks, world capitals, solar system, and everyday science.",
            "Great for family quiz nights and Friday classroom warm-ups.",
            "100% locally hosted with zero ads or external links.",
        ],
        "game_ids": ["gk_team_battle", "junior_learners", "smart_learners", "little_learners"],
        "related_cats": ["multiplayer-games", "brain-games", "learning-games", "educational-games"],
        "faqs": [
            ("Does KiddoPlay include Indian geography and GK?", "Yes. Junior Learners, Smart Learners, and GK Team Battle include Indian states, landmarks, and world geography topics."),
        ],
    },
    "multiplayer-games": {
        "slug": "multiplayer-games",
        "url_path": "/multiplayer-games/",
        "route_name": "game:cat_multiplayer",
        "seo_title": "Free Multiplayer Classroom & Two-Team Learning Games | KiddoPlay",
        "meta_description": (
            "Bring teamwork to life with free two-team educational games on KiddoPlay: "
            "GK Team Battle, Spelling Race, and live smartboard Classroom Tug-of-War."
        ),
        "h1": "Multiplayer & Classroom Team Games",
        "eyebrow": "Play Together",
        "intro": (
            "Friendly Red vs Blue team competitions built for smartboards, shared tablets, and "
            "multi-device classroom rooms — zero public chat and zero stranger interaction."
        ),
        "benefits": [
            "Encourages healthy collaboration, turn-taking, and sportsmanship.",
            "Supports one shared screen or multi-device room codes via /join/.",
            "Teachers control topics, difficulty, timers, and team names from /teacher/.",
        ],
        "game_ids": ["gk_team_battle", "missing_letters", "practice", "table_world"],
        "related_cats": ["math-games", "english-games", "general-knowledge-games", "educational-games"],
        "faqs": [
            ("Can students play with strangers online?", "No. There is no public matchmaking or public chat. Live rooms use private 6-character codes shared by a teacher or parent."),
        ],
    },
    "learning-games": {
        "slug": "learning-games",
        "url_path": "/learning-games/",
        "route_name": "game:cat_learning",
        "seo_title": "Learning Games by Age (2–12 Years) – KiddoPlay Roadmap",
        "meta_description": (
            "Find age-appropriate free educational games for children aged 2–12 on KiddoPlay.in. "
            "A complete guide mapping Ages 2–5, Ages 6–9, and Ages 9–12 learning milestones."
        ),
        "h1": "Learning Games by Age (2 to 12 Years)",
        "eyebrow": "Age-by-Age Guide",
        "intro": (
            "Rather than duplicating thin pages for every single age, here is a clear, practical "
            "roadmap matching developmental milestones across Ages 2–12 directly to our three "
            "age-group hubs and specialized games."
        ),
        "benefits": [
            "Helps parents pick the right challenge level in seconds.",
            "Transitions smoothly from voice-guided discovery to reasoning and coding logic.",
            "Pairs directly with our Parents & Teachers screen-time guide.",
        ],
        "game_ids": ["little_learners", "junior_learners", "smart_learners", "table_world", "coloring_studio", "memory_match", "pizza_fractions", "gk_team_battle"],
        "related_cats": ["educational-games", "math-games", "english-games", "brain-games"],
        "age_roadmap": [
            {
                "stage": "Ages 2–3 (Early Discovery)",
                "hub_url": "/little-learners/",
                "hub_label": "Open Little Learners",
                "focus": "Animal sounds, fruits & veggies, colours, body parts, vehicles, and gentle listening.",
                "recommended": ["little_learners", "coloring_studio"],
            },
            {
                "stage": "Ages 4–5 (Pre-School Readiness)",
                "hub_url": "/little-learners/",
                "hub_label": "Open Little Learners",
                "focus": "ABCs, phonics letter sounds, numbers 1–20, simple words, shapes, opposites, and early patterns.",
                "recommended": ["little_learners", "memory_match", "higher_or_lower"],
            },
            {
                "stage": "Ages 6–7 (Early Primary)",
                "hub_url": "/junior-learners/",
                "hub_label": "Open Junior Learners",
                "focus": "Addition, subtraction, coin counting, spelling sprints, nature facts, and tables 1–5.",
                "recommended": ["junior_learners", "coin_collector", "missing_letters", "table_world"],
            },
            {
                "stage": "Ages 8–9 (Growing Problem Solvers)",
                "hub_url": "/junior-learners/",
                "hub_label": "Open Junior Learners",
                "focus": "Tables 6–12, visual fractions, grammar building, science exploration, and Indian geography.",
                "recommended": ["pizza_fractions", "number_catcher", "word_scramble", "gk_team_battle"],
            },
            {
                "stage": "Ages 10–12 (Independent Thinkers)",
                "hub_url": "/smart-learners/",
                "hub_label": "Open Smart Learners",
                "focus": "Tables 13–20, algebra, decimals, percentages, Sudoku Junior, Code Breaker, and algorithms.",
                "recommended": ["smart_learners", "practice", "table_world"],
            },
        ],
        "faqs": [
            ("How do I choose the right age hub for my child?", "Start with Little Learners (2–5), Junior Learners (6–9), or Smart Learners (9–12), then adjust Easy/Medium/Hard difficulty inside each hub."),
        ],
    },
}


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Multiplication Tables 1–20 SEO Pages (/math-tables/ and /math-tables/N/)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

_TABLE_META: dict[int, tuple[str, str, str, str, str, str, str]] = {
    # num: (world, emoji, buddy, item, tip, real_life, hindi_word)
    1: ("Sunny Seed Meadow", "🌻", "Pip the Sprout", "seed", "Any number multiplied by 1 stays exactly the same — 1 is the mirror number!", "If 5 friends each hold 1 apple, you have 5 apples in total.", "एक"),
    2: ("Twin Island", "🏝️", "Kiki the Twin Crab", "coconut", "Just double the number! Every answer in the table of 2 is an even number (2, 4, 6, 8, 0).", "Shoes and socks come in pairs of 2 — 6 pairs give you 12 shoes!", "दो"),
    3: ("Dinosaur Jungle", "🦕", "Rexy the Dino", "dinosaur", "Add 3 each time. Cool trick: the digits of every answer always add up to 3, 6, or 9!", "A tricycle has 3 wheels — 4 tricycles have 3 × 4 = 12 wheels.", "तीन"),
    4: ("Magical Train", "🚂", "Choo-Choo Charlie", "carriage", "Double the number, then double it again! For 4 × 6: double 6 is 12, double 12 is 24.", "A car has 4 wheels — 5 cars in a row have 20 wheels.", "चार"),
    5: ("Candy Kingdom", "🍭", "Lulu the Lollipop", "candy", "Every answer ends in 5 or 0! It is also half of the table of 10.", "One hand has 5 fingers — 4 hands show 20 fingers!", "पाँच"),
    6: ("Ocean Adventure", "🐳", "Finley the Dolphin", "fish", "Take the table of 3 and double it! Every answer in the table of 6 is even.", "An insect has 6 legs — 3 ants together have 18 legs.", "छह"),
    7: ("Space Galaxy", "🚀", "Nova the Astro-Pup", "star", "Think of weeks! There are 7 days in 1 week, 14 days in 2 weeks, and 21 days in 3 weeks.", "A rainbow has 7 colours — 4 rainbows would show 28 colour bands!", "सात"),
    8: ("Animal Safari", "🦁", "Simba the Cub", "giraffe", "Double three times! Or notice the ones digits go down by 2 each step: 8, 6, 4, 2, 0.", "An octopus has 8 arms — 3 octopuses have 24 arms.", "आठ"),
    9: ("Treasure Island", "🗺️", "Captain Goldie", "gem", "Magic finger trick & digit sum: for 9 × 1 through 9 × 10, the digits always add up to 9!", "A tic-tac-toe grid has 9 squares — 2 grids have 18 squares.", "नौ"),
    10: ("Robot City", "🤖", "Beep the Bot", "gear", "The easiest shortcut in maths: just place a zero at the end of the number! 10 × 7 = 70.", "A ten-rupee note times 6 notes equals ₹60.", "दस"),
    11: ("Twin Peaks", "🏔️", "Echo the Yeti", "tent", "From ×1 to ×9, simply repeat the digit twice: 11 × 4 = 44, 11 × 8 = 88!", "A cricket team has 11 players — 2 teams on the pitch have 22 players.", "ग्यारह"),
    12: ("Clockwork Castle", "🏰", "Tock the Owl", "clock", "12 is a dozen! Split it into ×10 plus ×2: 12 × 6 = 60 + 12 = 72.", "One year has 12 months — 3 years equal 36 months.", "बारह"),
    13: ("Rainbow Forest", "🌈", "Foxy the Sprite", "mushroom", "Split 13 into 10 + 3: multiply by 10, multiply by 3, then add both parts together!", "A baker's dozen has 13 buns — 4 trays hold 52 buns.", "तेरह"),
    14: ("Cloud Bakery", "🧁", "Chef Berry", "pastry", "The table of 14 is simply double the table of 7! If 7 × 5 = 35, then 14 × 5 = 70.", "A fortnight is 14 days — 3 fortnights equal 42 days.", "चौदह"),
    15: ("Cricket Stadium", "🏏", "Sunny the Skipper", "trophy", "Every answer ends in 5 or 0! Do ×10 and add half of that: 15 × 6 = 60 + 30 = 90.", "A quarter hour is 15 minutes — 4 quarters make 60 minutes (1 hour)!", "पंद्रह"),
    16: ("Starlight Carnival", "🎡", "Bobo the Bear", "balloon", "Double the table of 8! Every single multiple of 16 is an even number.", "A chess side starts with 16 pieces — 2 sides have 32 pieces total.", "सोलह"),
    17: ("Butterfly Garden", "🦋", "Flutter the Guide", "flower", "Break 17 into 10 + 7! For 17 × 4, compute 40 + 28 = 68.", "If you read 17 pages each day for 3 days, you finish 51 pages.", "सत्रह"),
    18: ("Arctic Igloo", "🐧", "Waddle the Penguin", "snowflake", "Think of 18 as 20 − 2! For 18 × 4: 80 − 8 = 72.", "A box holds 18 crayons — 5 boxes give 90 crayons.", "अठारह"),
    19: ("Sky Lantern Valley", "🏮", "Glow the Firefly", "lantern", "Super cool shortcut: 19 = 20 − 1! Also, tens go up by 2 while ones go down by 1.", "19 marbles per bag across 3 bags equals 60 − 3 = 57 marbles.", "उन्नीस"),
    20: ("Champion Citadel", "👑", "King Leo", "medal", "Use the table of 2 and attach a zero! 20 × 8 = 16 with a 0 = 160.", "A twenty-rupee note times 5 notes gives ₹100.", "बीस"),
}

_HI_MULT = {
    1: "एकम", 2: "दूनी", 3: "तीया", 4: "चौके", 5: "पंजे",
    6: "छक्के", 7: "सत्ते", 8: "अट्ठे", 9: "नवे", 10: "दाहिए",
}


def get_math_table_seo(num: int) -> dict[str, Any]:
    """Return full, unique SEO data and rows for multiplication table 1–20."""
    world, emoji, buddy, item, tip, real_life, hi_word = _TABLE_META[num]
    rows_10 = [
        {
            "m": m,
            "ans": num * m,
            "hi": f"{hi_word} {_HI_MULT[m]} {num * m}",
        }
        for m in range(1, 11)
    ]
    rows_20 = [{"m": m, "ans": num * m} for m in range(11, 21)]
    sequence = " → ".join(str(num * m) for m in range(1, 11))
    return {
        "num": num,
        "world": world,
        "emoji": emoji,
        "buddy": buddy,
        "item": item,
        "tip": tip,
        "real_life": real_life,
        "sequence": sequence,
        "rows_10": rows_10,
        "rows_20": rows_20,
        "prev_num": num - 1 if num > 1 else None,
        "next_num": num + 1 if num < 20 else None,
        "seo_title": f"Table of {num} – Learn and Practice {num} Times Table | KiddoPlay",
        "meta_description": (
            f"Learn the multiplication table of {num} ({world}) with audio pronunciation, "
            f"visual skip-counting ({sequence}), easy memory tricks, printable chart, and "
            f"interactive practice on KiddoPlay."
        ),
        "h1": f"Multiplication Table of {num}",
        "canonical_url": f"{SITE_URL}/math-tables/{num}/",
        "faqs": [
            (f"What is the trick to memorize the table of {num}?", tip),
            (f"What are the first 10 multiples of {num}?", f"The first ten multiples of {num} are: {', '.join(str(num * m) for m in range(1, 11))}."),
            (f"Where can kids practise the {num} times table with games and songs?", f"Open Table World for the {num} times table (/table-world/?table={num}) for animated groups, English & Hindi sing-along beats, Magical Train, and Boss Challenge."),
        ],
    }


def get_all_math_tables_summary() -> list[dict[str, Any]]:
    """Lightweight summary list of tables 1–20 for /math-tables/ hub and internal linking."""
    out = []
    for n in range(1, 21):
        world, emoji, _, _, tip, _, _ = _TABLE_META[n]
        out.append({
            "num": n,
            "world": world,
            "emoji": emoji,
            "tip": tip,
            "preview": f"{n}, {n*2}, {n*3}, {n*4}…",
            "url_path": f"/math-tables/{n}/",
        })
    return out


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# JSON-LD Structured Data Builders (Safe, Server-Rendered)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def to_json_ld(data: dict[str, Any] | list[dict[str, Any]]) -> str:
    return json.dumps(data, ensure_ascii=False)


def build_website_schema() -> str:
    return to_json_ld({
        "@context": "https://schema.org",
        "@type": "WebSite",
        "name": "KiddoPlay",
        "alternateName": "KiddoPlay.in",
        "url": f"{SITE_URL}/",
        "description": "Free, ad-free educational games for children aged 2–12 across maths, English, science, general knowledge, memory, and logic.",
    })


def build_organization_schema() -> str:
    return to_json_ld({
        "@context": "https://schema.org",
        "@type": "Organization",
        "name": "KiddoPlay",
        "url": f"{SITE_URL}/",
        "logo": f"{SITE_URL}/static/images/kiddoplay-icon-512.png",
        "slogan": "Play. Learn. Grow.",
    })


def build_breadcrumb_schema(items: list[tuple[str, str]]) -> str:
    return to_json_ld({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {
                "@type": "ListItem",
                "position": idx,
                "name": name,
                "item": url if url.startswith("http") else f"{SITE_URL}{url}",
            }
            for idx, (name, url) in enumerate(items, start=1)
        ],
    })


def build_faq_schema(faqs: list[tuple[str, str]]) -> str:
    return to_json_ld({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
            {
                "@type": "Question",
                "name": q,
                "acceptedAnswer": {"@type": "Answer", "text": a},
            }
            for q, a in faqs
        ],
    })


def build_game_schema(game_seo: dict[str, Any]) -> str:
    return to_json_ld({
        "@context": "https://schema.org",
        "@type": ["VideoGame", "LearningResource"],
        "name": game_seo["name"],
        "description": game_seo["meta_description"],
        "url": game_seo["canonical_url"],
        "image": game_seo["og_image"],
        "inLanguage": "en",
        "isAccessibleForFree": True,
        "educationalLevel": game_seo["age_group"],
        "learningResourceType": "Educational game",
        "gamePlatform": "Web browser",
        "applicationCategory": "EducationalGame",
        "audience": {
            "@type": "EducationalAudience",
            "educationalRole": "student",
            "suggestedMinAge": game_seo["age_min"],
            "suggestedMaxAge": game_seo["age_max"],
        },
        "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "INR",
        },
        "publisher": {
            "@type": "Organization",
            "name": "KiddoPlay",
            "url": f"{SITE_URL}/",
        },
    })


def build_item_list_schema(name: str, items: list[tuple[str, str]]) -> str:
    return to_json_ld({
        "@context": "https://schema.org",
        "@type": "ItemList",
        "name": name,
        "itemListElement": [
            {
                "@type": "ListItem",
                "position": idx,
                "name": title,
                "url": url if url.startswith("http") else f"{SITE_URL}{url}",
            }
            for idx, (title, url) in enumerate(items, start=1)
        ],
    })


def get_all_sitemap_entries() -> list[tuple[str, str, str]]:
    """Return (url_path, priority, changefreq) for every canonical indexable page."""
    entries: list[tuple[str, str, str]] = [
        ("/", "1.0", "daily"),
        ("/educational-games/", "0.9", "weekly"),
        ("/math-tables/", "0.9", "weekly"),
        ("/table-world/", "0.9", "weekly"),
    ]
    # Categories
    for slug in CATEGORIES_SEO:
        if slug != "educational-games":
            entries.append((f"/{slug}/", "0.85", "weekly"))
    # All games & age hubs
    for g in GAMES_SEO:
        if g["url_path"] not in ("/table-world/",):
            prio = "0.9" if g["id"] in ("little_learners", "junior_learners", "smart_learners", "gk_team_battle") else "0.8"
            entries.append((g["url_path"], prio, "weekly"))
    # Individual Math Tables 1–20
    for n in range(1, 21):
        entries.append((f"/math-tables/{n}/", "0.8", "monthly"))
    # Info, Support & Legal
    entries.extend([
        ("/parents/", "0.7", "monthly"),
        ("/about/", "0.7", "monthly"),
        ("/faq/", "0.7", "monthly"),
        ("/child-safety/", "0.7", "monthly"),
        ("/teacher/", "0.6", "monthly"),
        ("/contact/", "0.6", "monthly"),
        ("/join/", "0.5", "monthly"),
        ("/privacy/", "0.5", "monthly"),
        ("/terms/", "0.5", "monthly"),
        ("/cookies/", "0.5", "monthly"),
    ])
    # Deduplicate preserving order
    seen = set()
    unique = []
    for path, prio, freq in entries:
        if path not in seen:
            seen.add(path)
            unique.append((path, prio, freq))
    return unique
