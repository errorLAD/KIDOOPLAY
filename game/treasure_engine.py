"""
Treasure Hunt – Maths Edition: Question Engine.
Generates island-specific math challenges with hints, rewards, and difficulty scaling.
Uses the existing math_engine generators where appropriate and adds puzzle/logic types.
"""

import random
from game.math_engine import (
    generate_addition, generate_subtraction,
    generate_multiplication, generate_division,
    generate_mixed, MathQuestion, validate_user_answer
)

# ── Island Definitions ─────────────────────────────────────────────
ISLANDS = [
    {
        "id": "beach",
        "name": "Beach Island",
        "emoji": "🏖️",
        "description": "Warm up with addition and subtraction!",
        "categories": ["addition", "subtraction"],
        "challenges_required": 5,
        "coin_reward": 10,
        "gem_reward": 0,
    },
    {
        "id": "jungle",
        "name": "Jungle Island",
        "emoji": "🌴",
        "description": "Multiply and divide through the jungle!",
        "categories": ["multiplication", "division"],
        "challenges_required": 6,
        "coin_reward": 15,
        "gem_reward": 1,
    },
    {
        "id": "cave",
        "name": "Mystery Cave",
        "emoji": "🦇",
        "description": "Solve tricky logic and number puzzles!",
        "categories": ["logic", "number_puzzle"],
        "challenges_required": 7,
        "coin_reward": 20,
        "gem_reward": 2,
    },
    {
        "id": "golden",
        "name": "Golden Island",
        "emoji": "🏝️",
        "description": "The ultimate mixed maths challenge!",
        "categories": ["addition", "subtraction", "multiplication", "division", "mixed"],
        "challenges_required": 8,
        "coin_reward": 30,
        "gem_reward": 3,
    },
]

# ── Difficulty Mapping ──────────────────────────────────────────────
DIFFICULTY_LEVELS = [
    ("easy", "Easy 🐣"),
    ("medium", "Medium 🚀"),
    ("hard", "Hard 🏆"),
]


def _map_difficulty(diff):
    """Map treasure hunt difficulty to math_engine difficulty names."""
    return {"easy": "easy", "medium": "medium", "hard": "hard"}.get(diff, "easy")


# ── Logic / Puzzle Generators ───────────────────────────────────────
def generate_logic_question(diff):
    """Generate logic-based questions (number sequences, patterns)."""
    eng_diff = _map_difficulty(diff)

    qtype = random.choice(["sequence", "odd_one_out", "missing_number"])

    if qtype == "sequence":
        if diff == "easy":
            start = random.randint(1, 10)
            step = random.choice([2, 3, 5])
            seq = [start + step * i for i in range(4)]
            ans = start + step * 4
            prompt = f"What comes next? {', '.join(map(str, seq))}, ?"
            explanation = f"Each number increases by {step}. So {seq[-1]} + {step} = {ans}"
        elif diff == "medium":
            start = random.randint(2, 8)
            seq = [start * (2 ** i) for i in range(4)]
            ans = start * (2 ** 4)
            prompt = f"What comes next? {', '.join(map(str, seq))}, ?"
            explanation = f"Each number doubles. So {seq[-1]} × 2 = {ans}"
        else:
            start = random.randint(1, 5)
            step1 = random.randint(2, 4)
            seq = [start + step1 * i + i for i in range(4)]
            ans = start + step1 * 4 + 4
            prompt = f"What comes next? {', '.join(map(str, seq))}, ?"
            explanation = f"The pattern increases. The next number is {ans}"
        return MathQuestion(prompt, ans, explanation, category="logic", difficulty=eng_diff)

    elif qtype == "odd_one_out":
        if diff == "easy":
            even_nums = [random.randint(1, 10) * 2 for _ in range(3)]
            odd_num = random.choice([n for n in range(1, 20, 2) if n not in even_nums])
            options = even_nums + [odd_num]
            random.shuffle(options)
            prompt = f"Which is the odd number? {', '.join(map(str, options))}"
            ans = odd_num
            explanation = f"{odd_num} is odd because it cannot be divided evenly by 2"
        else:
            mult3 = [random.randint(1, 8) * 3 for _ in range(3)]
            outlier = random.choice([n for n in range(1, 30) if n % 3 != 0 and n not in mult3])
            options = mult3 + [outlier]
            random.shuffle(options)
            prompt = f"Which number is NOT a multiple of 3? {', '.join(map(str, options))}"
            ans = outlier
            explanation = f"{outlier} is not a multiple of 3"
        return MathQuestion(prompt, ans, explanation, category="logic", difficulty=eng_diff)

    else:  # missing_number
        if diff == "easy":
            a = random.randint(2, 9)
            b = random.randint(2, 9)
            ans = a + b
            prompt = f"{a} + ? = {ans}"
            explanation = f"? = {ans} - {a} = {b}"
            return MathQuestion(prompt, b, explanation, category="logic", difficulty=eng_diff)
        else:
            a = random.randint(3, 8)
            b = random.randint(2, 6)
            ans = a * b
            prompt = f"{a} × ? = {ans}"
            explanation = f"? = {ans} ÷ {a} = {b}"
            return MathQuestion(prompt, b, explanation, category="logic", difficulty=eng_diff)


def generate_number_puzzle(diff):
    """Generate fun number puzzles."""
    eng_diff = _map_difficulty(diff)

    ptype = random.choice(["sum_pair", "digit_sum", "comparison"])

    if ptype == "sum_pair":
        target = random.randint(10, 25) if diff == "easy" else random.randint(20, 50)
        a = random.randint(1, target - 1)
        b = target - a
        prompt = f"Two numbers add up to {target}. One number is {a}. What is the other?"
        return MathQuestion(prompt, b, f"{target} - {a} = {b}", category="number_puzzle", difficulty=eng_diff)

    elif ptype == "digit_sum":
        if diff == "easy":
            num = random.randint(10, 30)
        else:
            num = random.randint(30, 99)
        ans = sum(int(d) for d in str(num))
        prompt = f"What is the sum of the digits of {num}?"
        explanation = f"Digits of {num}: {' + '.join(list(str(num)))} = {ans}"
        return MathQuestion(prompt, ans, explanation, category="number_puzzle", difficulty=eng_diff)

    else:  # comparison
        a = random.randint(5, 30)
        b = random.randint(5, 30)
        while a == b:
            b = random.randint(5, 30)
        prompt = f"Which is greater: {a} × 2 or {b} + {b + 5}?"
        val_a = a * 2
        val_b = b + (b + 5)
        ans = val_a if val_a > val_b else val_b
        explanation = f"{a} × 2 = {val_a}, {b} + {b + 5} = {val_b}. The greater is {ans}"
        return MathQuestion(prompt, ans, explanation, category="number_puzzle", difficulty=eng_diff)


# ── Main Question Generator ────────────────────────────────────────
TREASURE_GENERATORS = {
    "addition": generate_addition,
    "subtraction": generate_subtraction,
    "multiplication": generate_multiplication,
    "division": generate_division,
    "mixed": generate_mixed,
    "logic": generate_logic_question,
    "number_puzzle": generate_number_puzzle,
}


def get_treasure_question(island_id="beach", difficulty="easy"):
    """
    Generate a question appropriate for the given island and difficulty.
    Returns a dict with question data plus treasure-specific metadata.
    """
    island = next((i for i in ISLANDS if i["id"] == island_id), ISLANDS[0])
    category = random.choice(island["categories"])
    eng_diff = _map_difficulty(difficulty)

    generator = TREASURE_GENERATORS.get(category, generate_addition)
    question = generator(eng_diff)
    q_dict = question.to_dict()

    # Add treasure metadata
    q_dict["island_id"] = island["id"]
    q_dict["island_name"] = island["name"]
    q_dict["island_emoji"] = island["emoji"]
    q_dict["coin_reward"] = island["coin_reward"]
    q_dict["gem_reward"] = island["gem_reward"]

    # Generate hint
    q_dict["hint"] = _generate_hint(q_dict)

    return q_dict


def _generate_hint(q_dict):
    """Generate a helpful hint for the question."""
    answer = q_dict.get("answer", "")
    try:
        ans_num = int(answer)
        hints = [
            f"The answer is between {max(0, ans_num - 3)} and {ans_num + 3}",
            f"Think step by step!",
            f"The answer has {len(str(abs(ans_num)))} digit{'s' if len(str(abs(ans_num))) > 1 else ''}",
        ]
        if ans_num % 2 == 0:
            hints.append("The answer is an even number")
        else:
            hints.append("The answer is an odd number")
        return random.choice(hints)
    except (ValueError, TypeError):
        return "Read the question carefully and try step by step!"


def check_treasure_answer(user_answer, correct_answer):
    """Validate the user's answer using the robust math engine validator."""
    return validate_user_answer(user_answer, correct_answer)


def get_island_info(island_id=None):
    """Return info for a specific island or all islands."""
    if island_id:
        return next((i for i in ISLANDS if i["id"] == island_id), None)
    return ISLANDS
