"""
Math Engine for KiddoPlay Classroom Battles.
Dynamically generates math questions across 10 categories and 5 grade-appropriate difficulty levels.
Specifically calibrated for Grade 1, Grade 2, and Grade 3 students to be fun, accessible, and not overwhelming.
"""

import random
import math
from fractions import Fraction

CATEGORIES = [
    ("addition", "Addition (+)", "➕"),
    ("subtraction", "Subtraction (-)", "➖"),
    ("multiplication", "Multiplication (×)", "✖️"),
    ("division", "Division (÷)", "➗"),
    ("mixed", "Mixed Operations", "🔀"),
    ("fractions", "Fractions", "🍕"),
    ("decimals", "Decimals", "🎯"),
    ("percentages", "Percentages (%)", "📊"),
    ("algebra", "Basic Algebra (x)", "📐"),
    ("mental_math", "Mental Mathematics", "⚡"),
]

DIFFICULTIES = [
    ("ukg", "UKG (Very Easy: 1-5) 🧸"),
    ("beginner", "Grade 1 (Single Digits: 1-9) 🐣"),
    ("easy", "Grade 2 (Numbers up to 20) ⭐"),
    ("medium", "Grade 3 (Numbers up to 35 & 2-5x Tables) 🚀"),
    ("hard", "Grade 4-5 (Numbers up to 60 & Full Tables) 🏆"),
    ("advanced", "Grade 6+ (Advanced Challenge) ⚡"),
]


class MathQuestion:
    def __init__(self, prompt, answer, explanation="", options=None, category="addition", difficulty="easy"):
        self.prompt = prompt
        self.answer = str(answer).strip()
        self.explanation = explanation
        self.options = options or []
        self.category = category
        self.difficulty = difficulty

    def to_dict(self):
        return {
            "prompt": self.prompt,
            "answer": self.answer,
            "explanation": self.explanation,
            "options": self.options,
            "category": self.category,
            "difficulty": self.difficulty,
        }


def generate_addition(diff):
    if diff == "ukg":
        # UKG: Very easy single digits 1-5 (e.g. 2 + 1, 3 + 2)
        a = random.randint(1, 5)
        b = random.randint(1, 5)
    elif diff == "beginner":
        # Grade 1: Ultra simple single digits 1-9 (e.g. 3 + 4, 5 + 2)
        a = random.randint(1, 9)
        b = random.randint(1, 9)
    elif diff == "easy":
        # Grade 2: Fun numbers sum <= 20 (e.g. 7 + 5, 8 + 6, 12 + 4, 9 + 8)
        a = random.randint(4, 12)
        b = random.randint(2, 20 - a)
    elif diff == "medium":
        # Grade 3: Clean 2-digit sums <= 40 (e.g. 14 + 12, 20 + 15, 18 + 7)
        a = random.randint(10, 25)
        b = random.randint(5, 18)
    elif diff == "hard":
        # Grade 4: Sums up to 80
        a = random.randint(20, 48)
        b = random.randint(12, 35)
    else:  # advanced
        # Grade 5-6
        a = random.randint(45, 95)
        b = random.randint(25, 75)

    ans = a + b
    return MathQuestion(
        f"{a} + {b} = ?",
        ans,
        f"{a} + {b} = {ans}",
        category="addition",
        difficulty=diff
    )


def generate_subtraction(diff):
    if diff == "ukg":
        # UKG: Very easy subtraction 2-6 minus 1-3 (always positive)
        a = random.randint(2, 6)
        b = random.randint(1, min(3, a - 1))
    elif diff == "beginner":
        # Grade 1: Single digits 1-9 (e.g. 7 - 3, 9 - 4, 6 - 2)
        a = random.randint(2, 9)
        b = random.randint(1, a)
    elif diff == "easy":
        # Grade 2: Numbers up to 20 (e.g. 14 - 6, 16 - 8, 12 - 5, 18 - 9)
        a = random.randint(8, 20)
        b = random.randint(2, a - 1)
    elif diff == "medium":
        # Grade 3: Numbers up to 35 (e.g. 28 - 12, 30 - 15, 24 - 8)
        a = random.randint(18, 35)
        b = random.randint(5, a - 3)
    elif diff == "hard":
        # Grade 4: Numbers up to 70
        a = random.randint(35, 70)
        b = random.randint(12, a - 8)
    else:  # advanced
        a = random.randint(70, 150)
        b = random.randint(25, a - 10)

    ans = a - b
    return MathQuestion(
        f"{a} - {b} = ?",
        ans,
        f"{a} - {b} = {ans}",
        category="subtraction",
        difficulty=diff
    )


def generate_multiplication(diff):
    if diff == "ukg":
        # UKG: Gentle 1x and 2x up to 10
        a = random.choice([1, 2])
        b = random.randint(1, 5)
    elif diff == "beginner":
        # Grade 1-2: 2x, 3x, 5x, 10x single digits (e.g. 2 x 3, 5 x 2, 10 x 2)
        a = random.choice([2, 3, 5, 10])
        b = random.randint(1, 5)
    elif diff == "easy":
        # Grade 2-3: Friendly tables 2, 3, 4, 5 (e.g. 3 x 4, 4 x 5, 5 x 3, 2 x 8)
        a = random.choice([2, 3, 4, 5])
        b = random.randint(2, 9)
    elif diff == "medium":
        # Grade 3-4: Tables up to 7 (e.g. 6 x 4, 7 x 3, 6 x 6)
        a = random.randint(3, 8)
        b = random.randint(3, 8)
    elif diff == "hard":
        # Grade 4-5: Full tables up to 12
        a = random.randint(6, 12)
        b = random.randint(6, 12)
    else:  # advanced
        a = random.randint(11, 22)
        b = random.randint(6, 15)

    ans = a * b
    return MathQuestion(
        f"{a} × {b} = ?",
        ans,
        f"{a} × {b} = {ans}",
        category="multiplication",
        difficulty=diff
    )


def generate_division(diff):
    if diff in ["beginner", "easy"]:
        # Grade 2-3: Simple division based on 2, 3, 4, 5 tables (e.g. 10 ÷ 2, 12 ÷ 3, 20 ÷ 4)
        b = random.choice([2, 3, 4, 5])
        ans = random.randint(1, 6)
    elif diff == "medium":
        # Grade 3-4: Tables up to 7 (e.g. 24 ÷ 6, 28 ÷ 4, 35 ÷ 5)
        b = random.randint(3, 7)
        ans = random.randint(2, 8)
    elif diff == "hard":
        b = random.randint(4, 9)
        ans = random.randint(4, 12)
    else:  # advanced
        b = random.randint(6, 14)
        ans = random.randint(8, 20)

    a = b * ans
    return MathQuestion(
        f"{a} ÷ {b} = ?",
        ans,
        f"{a} ÷ {b} = {ans} (because {b} × {ans} = {a})",
        category="division",
        difficulty=diff
    )


def generate_mixed(diff):
    if diff in ["beginner", "easy"]:
        # Grade 2-3: (2 x 3) + 4 or 10 - (2 x 3)
        a = random.choice([2, 3, 4])
        b = random.randint(1, 4)
        c = random.randint(1, 5)
        ans = a * b + c
        return MathQuestion(
            f"({a} × {b}) + {c} = ?",
            ans,
            f"First {a} × {b} = {a*b}, then {a*b} + {c} = {ans}.",
            category="mixed",
            difficulty=diff
        )
    elif diff == "medium":
        a = random.randint(2, 5)
        b = random.randint(2, 6)
        c = random.randint(1, 8)
        ans = a * b + c
        return MathQuestion(
            f"{a} × {b} + {c} = ?",
            ans,
            f"Multiply first: {a} × {b} = {a*b}, then + {c} = {ans}.",
            category="mixed",
            difficulty=diff
        )
    else:
        a, b, c = random.randint(3, 7), random.randint(3, 7), random.randint(2, 10)
        ans = a * b - c
        return MathQuestion(
            f"{a} × {b} - {c} = ?",
            ans,
            f"{a} × {b} = {a*b}, then {a*b} - {c} = {ans}.",
            category="mixed",
            difficulty=diff
        )


def generate_fractions(diff):
    # Friendly fraction basics
    if diff in ["beginner", "easy"]:
        # 1/4 + 1/4 = 2/4 (or 1/2), 1/3 + 1/3 = 2/3
        d = random.choice([2, 3, 4, 5])
        n1 = 1
        n2 = 1
        res = Fraction(n1 + n2, d)
        prompt = f"{n1}/{d} + {n2}/{d} = ?"
        ans = f"{res.numerator}/{res.denominator}" if res.denominator != 1 else str(res.numerator)
        return MathQuestion(
            prompt,
            ans,
            f"Same bottom ({d}), add tops: {n1} + {n2} = {n1+n2}/{d} = {ans}",
            category="fractions",
            difficulty=diff
        )
    else:
        d = random.choice([4, 6, 8])
        n1 = random.randint(2, d - 1)
        n2 = 1
        res = Fraction(n1 - n2, d)
        prompt = f"{n1}/{d} - {n2}/{d} = ?"
        ans = f"{res.numerator}/{res.denominator}" if res.denominator != 1 else str(res.numerator)
        return MathQuestion(
            prompt,
            ans,
            f"{n1}/{d} - {n2}/{d} = {ans}",
            category="fractions",
            difficulty=diff
        )


def generate_decimals(diff):
    if diff in ["beginner", "easy"]:
        # 1.5 + 2.5 = 4, 0.5 + 0.5 = 1, 2.0 + 1.5 = 3.5
        a = round(random.choice([0.5, 1.5, 2.5, 3.5, 4.0]), 1)
        b = round(random.choice([0.5, 1.0, 1.5, 2.0]), 1)
        ans = round(a + b, 1)
        ans_str = str(int(ans)) if ans.is_integer() else f"{ans:.1f}"
        return MathQuestion(
            f"{a} + {b} = ?",
            ans_str,
            f"{a} + {b} = {ans_str}",
            category="decimals",
            difficulty=diff
        )
    else:
        a = round(random.uniform(2.0, 9.5), 1)
        b = round(random.uniform(1.0, 5.0), 1)
        ans = round(a + b, 1)
        ans_str = str(int(ans)) if ans.is_integer() else f"{ans:.1f}"
        return MathQuestion(
            f"{a} + {b} = ?",
            ans_str,
            f"{a} + {b} = {ans_str}",
            category="decimals",
            difficulty=diff
        )


def generate_percentages(diff):
    if diff in ["beginner", "easy"]:
        pct = random.choice([10, 50, 100])
        val = random.choice([20, 40, 60, 80, 100])
    else:
        pct = random.choice([25, 50, 75])
        val = random.choice([20, 40, 60, 80])

    ans = int(round((pct / 100.0) * val))
    return MathQuestion(
        f"{pct}% of {val} = ?",
        ans,
        f"{pct}% of {val} = {ans}",
        category="percentages",
        difficulty=diff
    )


def generate_algebra(diff):
    if diff in ["beginner", "easy"]:
        # Grade 2-3 missing number: x + 4 = 10, x + 5 = 12
        a = random.randint(2, 8)
        ans = random.randint(1, 9)
        b = ans + a
        return MathQuestion(
            f"x + {a} = {b}, x = ?",
            ans,
            f"x = {b} - {a} = {ans}",
            category="algebra",
            difficulty=diff
        )
    elif diff == "medium":
        a = random.randint(2, 5)
        ans = random.randint(2, 8)
        b = a * ans
        return MathQuestion(
            f"{a}x = {b}, x = ?",
            ans,
            f"x = {b} ÷ {a} = {ans}",
            category="algebra",
            difficulty=diff
        )
    else:
        a = random.randint(2, 6)
        ans = random.randint(2, 9)
        c = random.randint(2, 10)
        b = a * ans + c
        return MathQuestion(
            f"{a}x + {c} = {b}, x = ?",
            ans,
            f"{a}x = {b - c}, so x = {ans}",
            category="algebra",
            difficulty=diff
        )


def generate_mental_math(diff):
    if diff in ["beginner", "easy"]:
        type_choice = random.choice(["double", "half", "plus10"])
        if type_choice == "double":
            n = random.randint(2, 9)
            ans = n * 2
            return MathQuestion(
                f"Double of {n} = ?",
                ans,
                f"Double of {n} is {n} + {n} = {ans}",
                category="mental_math",
                difficulty=diff
            )
        elif type_choice == "half":
            n = random.choice([4, 6, 8, 10, 12, 16, 20])
            ans = n // 2
            return MathQuestion(
                f"Half of {n} = ?",
                ans,
                f"Half of {n} = {ans}",
                category="mental_math",
                difficulty=diff
            )
        else:
            n = random.randint(5, 25)
            ans = n + 10
            return MathQuestion(
                f"{n} + 10 = ?",
                ans,
                f"{n} + 10 = {ans}",
                category="mental_math",
                difficulty=diff
            )
    else:
        n = random.randint(12, 45)
        ans = 100 - n
        return MathQuestion(
            f"100 - {n} = ?",
            ans,
            f"100 - {n} = {ans}",
            category="mental_math",
            difficulty=diff
        )


GENERATORS = {
    "addition": generate_addition,
    "subtraction": generate_subtraction,
    "multiplication": generate_multiplication,
    "division": generate_division,
    "mixed": generate_mixed,
    "fractions": generate_fractions,
    "decimals": generate_decimals,
    "percentages": generate_percentages,
    "algebra": generate_algebra,
    "mental_math": generate_mental_math,
}


def get_random_question(category="addition", difficulty="easy"):
    if category == "random" or category not in GENERATORS:
        category = random.choice(list(GENERATORS.keys()))
    gen_func = GENERATORS.get(category, generate_addition)
    return gen_func(difficulty)


def validate_user_answer(user_ans_str, correct_ans_str):
    """
    Robust educational answer validator.
    Accepts exact string matches, stripped spaces, equivalent fractions (e.g. 2/4 == 1/2),
    and floating point closeness within 0.01 tolerance.
    """
    if user_ans_str is None or user_ans_str == "":
        return False

    u = str(user_ans_str).strip().replace(" ", "").lower()
    c = str(correct_ans_str).strip().replace(" ", "").lower()

    if u == c:
        return True

    # Try fractional evaluation
    try:
        if "/" in u or "/" in c:
            return Fraction(u) == Fraction(c)
    except Exception:
        pass

    # Try numeric float comparison
    try:
        val_u = float(Fraction(u)) if "/" in u else float(u)
        val_c = float(Fraction(c)) if "/" in c else float(c)
        return abs(val_u - val_c) < 1e-4
    except Exception:
        pass

    return False
