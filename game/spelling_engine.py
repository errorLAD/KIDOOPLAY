"""
Spelling Word Engine for Missing Letters – Spelling Race
Provides rich, child-friendly vocabulary broken down by grade level and category,
with dynamically masked missing letters, hints, and multiple-choice distractors.
"""

import random

# Curated dictionary of high-frequency words for UKG & Grades 1 - 5
SPELLING_DICTIONARY = [
    # UKG (Very Easy 3-Letter CVC Words)
    {"word": "CAT", "hint": "Says meow! 🐱", "category": "animals", "grade": 0},
    {"word": "DOG", "hint": "Says bow-wow! 🐶", "category": "animals", "grade": 0},
    {"word": "SUN", "hint": "Warm yellow sky ball! ☀️", "category": "nature", "grade": 0},
    {"word": "BAT", "hint": "Flies at night! 🦇", "category": "animals", "grade": 0},
    {"word": "HAT", "hint": "Wear on your head! 🎩", "category": "everyday", "grade": 0},
    {"word": "MAT", "hint": "Sits on the floor! 🧺", "category": "everyday", "grade": 0},
    {"word": "CUP", "hint": "Drink milk or tea! ☕", "category": "everyday", "grade": 0},
    {"word": "PEN", "hint": "Write with it! 🖊️", "category": "school", "grade": 0},
    {"word": "BUS", "hint": "Yellow school ride! 🚌", "category": "vehicles", "grade": 0},
    {"word": "PIG", "hint": "Pink farm animal! 🐷", "category": "animals", "grade": 0},
    {"word": "COW", "hint": "Gives us milk! 🐮", "category": "animals", "grade": 0},
    {"word": "HEN", "hint": "Lays eggs! 🐔", "category": "animals", "grade": 0},
    {"word": "ANT", "hint": "Tiny busy insect! 🐜", "category": "animals", "grade": 0},
    {"word": "BEE", "hint": "Makes honey! 🐝", "category": "animals", "grade": 0},
    {"word": "BOX", "hint": "Put toys inside! 📦", "category": "everyday", "grade": 0},
    {"word": "BED", "hint": "Where you sleep! 🛏️", "category": "everyday", "grade": 0},
    {"word": "CAR", "hint": "Four-wheel ride! 🚗", "category": "vehicles", "grade": 0},
    {"word": "VAN", "hint": "Big family car! 🚐", "category": "vehicles", "grade": 0},
    {"word": "NET", "hint": "Catches fish or ball! 🥅", "category": "toys", "grade": 0},
    {"word": "PIN", "hint": "Small sharp clip! 📌", "category": "everyday", "grade": 0},
    {"word": "TOP", "hint": "Spins round and round! 🪀", "category": "toys", "grade": 0},
    {"word": "POT", "hint": "Cooks yummy soup! 🍲", "category": "everyday", "grade": 0},
    {"word": "LOG", "hint": "Piece of wood! 🪵", "category": "nature", "grade": 0},
    {"word": "JAM", "hint": "Sweet fruit spread! 🍓", "category": "food", "grade": 0},

    # GRADE 1 (3-4 Letter Phonics & CVC Words)
    {"word": "CAT", "hint": "A playful pet that says meow! 🐱", "category": "animals", "grade": 1},
    {"word": "DOG", "hint": "A loyal pet that loves to bark and fetch! 🐶", "category": "animals", "grade": 1},
    {"word": "FOX", "hint": "A clever animal with a bushy red tail! 🦊", "category": "animals", "grade": 1},
    {"word": "PIG", "hint": "A pink farm animal that loves mud! 🐷", "category": "animals", "grade": 1},
    {"word": "HEN", "hint": "A farm bird that lays fresh eggs! 🐔", "category": "animals", "grade": 1},
    {"word": "BAT", "hint": "A creature of the night that flies! 🦇", "category": "animals", "grade": 1},
    {"word": "BEE", "hint": "A busy insect that makes sweet honey! 🐝", "category": "animals", "grade": 1},
    {"word": "COW", "hint": "A gentle farm animal that gives delicious milk! 🐮", "category": "animals", "grade": 1},
    {"word": "OWL", "hint": "A wise night bird with big round eyes! 🦉", "category": "animals", "grade": 1},
    {"word": "DUCK", "hint": "A bird that swims and says quack quack! 🦆", "category": "animals", "grade": 1},
    {"word": "FROG", "hint": "A green jumper that loves ponds! 🐸", "category": "animals", "grade": 1},
    {"word": "FISH", "hint": "Swims in rivers and oceans with fins! 🐟", "category": "animals", "grade": 1},
    {"word": "BIRD", "hint": "Sings sweet songs up in the trees! 🐦", "category": "animals", "grade": 1},
    {"word": "SUN", "hint": "Shines bright and warm in the daytime sky! ☀️", "category": "nature", "grade": 1},
    {"word": "MOON", "hint": "Glows gently in the dark night sky! 🌙", "category": "nature", "grade": 1},
    {"word": "STAR", "hint": "Twinkles high above in the night! ⭐", "category": "nature", "grade": 1},
    {"word": "TREE", "hint": "Has tall green leaves and a strong trunk! 🌳", "category": "nature", "grade": 1},
    {"word": "BOOK", "hint": "Filled with fun stories and pictures to read! 📖", "category": "school", "grade": 1},
    {"word": "BALL", "hint": "Round and bouncy, fun to throw and kick! ⚽", "category": "toys", "grade": 1},
    {"word": "MILK", "hint": "A healthy white drink rich in calcium! 🥛", "category": "food", "grade": 1},
    {"word": "CAKE", "hint": "Sweet treat we bake for birthday parties! 🎂", "category": "food", "grade": 1},
    {"word": "CUP", "hint": "Used for drinking warm tea or water! ☕", "category": "everyday", "grade": 1},
    {"word": "BED", "hint": "Cozy place where we sleep and dream! 🛏️", "category": "everyday", "grade": 1},
    {"word": "BUS", "hint": "Big yellow vehicle that takes kids to school! 🚌", "category": "vehicles", "grade": 1},

    # GRADE 2 (4-5 Letter Common Words)
    {"word": "APPLE", "hint": "A sweet, crunchy red or green fruit! 🍎", "category": "food", "grade": 2},
    {"word": "TIGER", "hint": "A mighty wild cat with orange and black stripes! 🐯", "category": "animals", "grade": 2},
    {"word": "HORSE", "hint": "A strong animal that loves to gallop and neigh! 🐴", "category": "animals", "grade": 2},
    {"word": "ZEBRA", "hint": "Looks like a horse with black and white stripes! 🦓", "category": "animals", "grade": 2},
    {"word": "SNAKE", "hint": "A slithery reptile with no legs! 🐍", "category": "animals", "grade": 2},
    {"word": "PANDA", "hint": "Cute black and white bear that eats bamboo! 🐼", "category": "animals", "grade": 2},
    {"word": "KOALA", "hint": "Sleepy Australian animal that hugs eucalyptus trees! 🐨", "category": "animals", "grade": 2},
    {"word": "SHEEP", "hint": "Fluffy farm animal with soft warm wool! 🐑", "category": "animals", "grade": 2},
    {"word": "CHAIR", "hint": "Furniture piece with four legs we sit upon! 🪑", "category": "everyday", "grade": 2},
    {"word": "TABLE", "hint": "Where we set our dinner plates and write! 🪵", "category": "everyday", "grade": 2},
    {"word": "WATER", "hint": "Clear liquid essential for all living things! 💧", "category": "nature", "grade": 2},
    {"word": "PLANT", "hint": "Grows from a tiny seed in the soil! 🌱", "category": "nature", "grade": 2},
    {"word": "CLOUD", "hint": "Fluffy white shape floating in the blue sky! ☁️", "category": "nature", "grade": 2},
    {"word": "HOUSE", "hint": "A cozy home where our family lives! 🏡", "category": "everyday", "grade": 2},
    {"word": "CLOCK", "hint": "Has two hands and tells us the exact time! ⏰", "category": "everyday", "grade": 2},
    {"word": "TRAIN", "hint": "Rides along the railway tracks saying choo-choo! 🚂", "category": "vehicles", "grade": 2},
    {"word": "TRUCK", "hint": "Big heavy vehicle carrying cargo on highways! 🚚", "category": "vehicles", "grade": 2},
    {"word": "PLANE", "hint": "Soars high above the clouds with giant wings! ✈️", "category": "vehicles", "grade": 2},
    {"word": "LEMON", "hint": "Bright yellow citrus fruit that tastes sour! 🍋", "category": "food", "grade": 2},
    {"word": "PEACH", "hint": "Sweet, juicy fruit with fuzzy pink-orange skin! 🍑", "category": "food", "grade": 2},
    {"word": "BREAD", "hint": "Freshly baked loaf sliced for delicious sandwiches! 🍞", "category": "food", "grade": 2},
    {"word": "SMILE", "hint": "A happy expression that lights up your face! 😊", "category": "feelings", "grade": 2},
    {"word": "GREEN", "hint": "The vibrant color of fresh grass and spring leaves! 🟩", "category": "colors", "grade": 2},
    {"word": "WHITE", "hint": "The pure color of snow and fluffy clouds! ⚪", "category": "colors", "grade": 2},
    {"word": "BLACK", "hint": "The dark color of night and shadows! ⚫", "category": "colors", "grade": 2},

    # GRADE 3 (5-7 Letter Vocabulary Words)
    {"word": "MONKEY", "hint": "Playful creature that loves bananas and swings in trees! 🐒", "category": "animals", "grade": 3},
    {"word": "RABBIT", "hint": "Cute long-eared runner with a fluffy tail! 🐇", "category": "animals", "grade": 3},
    {"word": "TURTLE", "hint": "Carries its protective shell wherever it walks! 🐢", "category": "animals", "grade": 3},
    {"word": "GIRAFFE", "hint": "The tallest animal on Earth with a super long neck! 🦒", "category": "animals", "grade": 3},
    {"word": "DOLPHIN", "hint": "Playful, intelligent sea mammal that leaps from waves! 🐬", "category": "animals", "grade": 3},
    {"word": "PENGUIN", "hint": "Flightless bird in a tuxedo that waddles on ice! 🐧", "category": "animals", "grade": 3},
    {"word": "OSTRICH", "hint": "Giant running bird that lays the biggest eggs! 🪶", "category": "animals", "grade": 3},
    {"word": "CHEETAH", "hint": "The fastest land animal on planet Earth! 🐆", "category": "animals", "grade": 3},
    {"word": "BANANA", "hint": "Long yellow fruit packed with sweet potassium! 🍌", "category": "food", "grade": 3},
    {"word": "ORANGE", "hint": "Juicy round citrus fruit full of Vitamin C! 🍊", "category": "food", "grade": 3},
    {"word": "GRAPES", "hint": "Small juicy berries growing in sweet bunches! 🍇", "category": "food", "grade": 3},
    {"word": "CARROT", "hint": "Crunchy orange root vegetable rabbits love! 🥕", "category": "food", "grade": 3},
    {"word": "TOMATO", "hint": "Juicy red fruit often used in fresh salads! 🍅", "category": "food", "grade": 3},
    {"word": "POTATO", "hint": "Starchy underground vegetable made into crispy fries! 🥔", "category": "food", "grade": 3},
    {"word": "SCHOOL", "hint": "Where students learn, explore, and make friends! 🏫", "category": "school", "grade": 3},
    {"word": "PENCIL", "hint": "Used to write notes, stories, and draw pictures! ✏️", "category": "school", "grade": 3},
    {"word": "ERASER", "hint": "Rubbers away pencil mistakes clean and quick! 🧼", "category": "school", "grade": 3},
    {"word": "CRAYON", "hint": "Colorful wax stick used for coloring art! 🖍️", "category": "school", "grade": 3},
    {"word": "FRIEND", "hint": "Someone special who cares, plays, and shares! 🤝", "category": "people", "grade": 3},
    {"word": "FAMILY", "hint": "The loving people who take care of you at home! 👨‍👩‍👧‍👦", "category": "people", "grade": 3},
    {"word": "DOCTOR", "hint": "Helps you heal and stay healthy when you feel sick! 🩺", "category": "people", "grade": 3},
    {"word": "RAINBOW", "hint": "Seven colorful arcs appearing after the rain! 🌈", "category": "nature", "grade": 3},
    {"word": "BICYCLE", "hint": "Two-wheeled ride propelled by foot pedals! 🚲", "category": "vehicles", "grade": 3},

    # GRADE 4-5 (6-9 Letter Challenging Words)
    {"word": "ELEPHANT", "hint": "Magnificent giant with huge ears and a mighty trunk! 🐘", "category": "animals", "grade": 4},
    {"word": "KANGAROO", "hint": "Hops on strong hind legs and carries baby in a pouch! 🦘", "category": "animals", "grade": 4},
    {"word": "CROCODILE", "hint": "Ancient reptile with powerful jaws living in rivers! 🐊", "category": "animals", "grade": 4},
    {"word": "FLAMINGO", "hint": "Graceful pink bird that balances on one slender leg! 🦩", "category": "animals", "grade": 4},
    {"word": "BUTTERFLY", "hint": "Spreads colorful patterned wings after leaving cocoon! 🦋", "category": "animals", "grade": 4},
    {"word": "DINOSAUR", "hint": "Prehistoric creature that roamed the Earth long ago! 🦖", "category": "animals", "grade": 4},
    {"word": "ASTRONAUT", "hint": "Space explorer who travels to the stars and moon! 👨‍🚀", "category": "science", "grade": 4},
    {"word": "COMPUTER", "hint": "Electronic machine we use to calculate, code, and browse! 💻", "category": "science", "grade": 4},
    {"word": "TELESCOPE", "hint": "Look through this lens to view distant planets and stars! 🔭", "category": "science", "grade": 4},
    {"word": "SATELLITE", "hint": "Orbits high above Earth transmitting signals and weather! 🛰️", "category": "science", "grade": 4},
    {"word": "UMBRELLA", "hint": "Keeps you dry from falling rain or shaded from hot sun! ☂️", "category": "everyday", "grade": 4},
    {"word": "STRAWBERRY", "hint": "Sweet heart-shaped red berry with tiny seeds outside! 🍓", "category": "food", "grade": 4},
    {"word": "WATERMELON", "hint": "Giant juicy green fruit with sweet pink fruit inside! 🍉", "category": "food", "grade": 4},
    {"word": "PINEAPPLE", "hint": "Tropical fruit with a spiky crown and golden sweetness! 🍍", "category": "food", "grade": 4},
    {"word": "SANDWICH", "hint": "Delicious fillings placed between two slices of bread! 🥪", "category": "food", "grade": 4},
    {"word": "BREAKFAST", "hint": "The most important healthy meal eaten in the morning! 🥞", "category": "food", "grade": 4},
    {"word": "ADVENTURE", "hint": "An exciting journey filled with discoveries! 🗺️", "category": "adventure", "grade": 4},
    {"word": "MOUNTAIN", "hint": "A towering rocky peak that rises high into the clouds! 🏔️", "category": "nature", "grade": 4},
    {"word": "TREASURE", "hint": "Hidden chest of gold and jewels sought by pirates! 💎", "category": "adventure", "grade": 4},
    {"word": "MAGICIAN", "hint": "Performs wonderous illusions and magical tricks! 🎩", "category": "fantasy", "grade": 4},
]

ALPHABET = list("ABCDEFGHIJKLMNOPQRSTUVWXYZ")


def generate_spelling_question(grade=None, category=None, exclude_words=None):
    """
    Selects an appropriate word and masks one letter to form a missing-letter question.
    Generates 4 multiple choice letters (the correct answer + 3 plausible distractors).
    """
    if exclude_words is None:
        exclude_words = set()

    # Filter pool
    pool = SPELLING_DICTIONARY
    if grade:
        try:
            g_int = int(grade)
            # Map 4 and 5 together
            if g_int >= 4:
                pool = [w for w in pool if w["grade"] >= 4]
            else:
                pool = [w for w in pool if w["grade"] == g_int]
        except (ValueError, TypeError):
            pass

    if category and category != "all":
        cat_pool = [w for w in pool if w.get("category") == category]
        if cat_pool:
            pool = cat_pool

    # Avoid recently used words if possible
    available = [w for w in pool if w["word"] not in exclude_words]
    if not available:
        available = pool

    item = random.choice(available)
    word = item["word"].upper()

    # Choose missing index:
    # Prefer vowels (A, E, I, O, U) or middle consonants for optimal educational value
    vowel_indices = [i for i, ch in enumerate(word) if ch in "AEIOU"]
    consonant_indices = [i for i, ch in enumerate(word) if ch not in "AEIOU"]

    # 60% chance to test a vowel, 40% consonant
    if vowel_indices and random.random() < 0.65:
        missing_idx = random.choice(vowel_indices)
    elif consonant_indices:
        missing_idx = random.choice(consonant_indices)
    else:
        missing_idx = random.randint(0, len(word) - 1)

    correct_letter = word[missing_idx]

    # Create masked display representation (e.g., "E L E P H _ N T")
    masked_list = [ch if i != missing_idx else "_" for i, ch in enumerate(word)]
    display_masked = " ".join(masked_list)

    # Generate 3 distractors
    # If the missing letter is a vowel, distractors should include other vowels
    distractors = set()
    vowels = [v for v in "AEIOU" if v != correct_letter]

    if correct_letter in "AEIOU" and len(vowels) >= 2:
        distractors.update(random.sample(vowels, min(2, len(vowels))))

    while len(distractors) < 3:
        cand = random.choice(ALPHABET)
        if cand != correct_letter:
            distractors.add(cand)

    options = list(distractors) + [correct_letter]
    random.shuffle(options)

    return {
        "word": word,
        "hint": item["hint"],
        "category": item.get("category", "general"),
        "grade": item.get("grade", 2),
        "missing_index": missing_idx,
        "correct_letter": correct_letter,
        "masked_display": display_masked,
        "masked_list": masked_list,
        "options": options,
    }


def get_round_questions(grade=None, category=None):
    """
    Generates question data for the round.
    Provides the active challenge so if active team gives a wrong answer or times out,
    the chance passes directly to the opposing team to steal!
    """
    q = generate_spelling_question(grade=grade, category=category)
    return {
        "question": q,
        "red": q,
        "blue": q,
    }
