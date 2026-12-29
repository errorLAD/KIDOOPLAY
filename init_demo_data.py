import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "mathtug.settings")
django.setup()

from game.models import GameRoom, MatchAnalytics, Player
from game.math_engine import get_random_question

def init_demo_data():
    if not GameRoom.objects.filter(room_code="CLASS1").exists():
        r1 = GameRoom.objects.create(
            room_code="CLASS1",
            name="Morning Smartboard Battle",
            mode="classroom_battle",
            category="addition",
            difficulty="medium",
            duration=90,
            winning_score=100,
            pull_strength=10.0,
            blue_team_name="Blue Titans",
            red_team_name="Red Dragons",
            current_blue_question=get_random_question("addition", "medium").to_dict(),
            current_red_question=get_random_question("addition", "medium").to_dict(),
        )
        print("Created sample room CLASS1")

    if not GameRoom.objects.filter(room_code="MATHBOT").exists():
        r2 = GameRoom.objects.create(
            room_code="MATHBOT",
            name="Class vs AI Championship",
            mode="vs_computer",
            category="multiplication",
            difficulty="easy",
            duration=60,
            winning_score=100,
            pull_strength=10.0,
            blue_team_name="Math Wizards",
            red_team_name="RoboTug AI 🤖",
            ai_difficulty="medium",
            current_blue_question=get_random_question("multiplication", "easy").to_dict(),
            current_red_question=get_random_question("multiplication", "easy").to_dict(),
        )
        print("Created sample room MATHBOT")

    # Add sample analytics for teacher review
    if MatchAnalytics.objects.count() == 0:
        MatchAnalytics.objects.create(
            room_code="DEMO01",
            match_name="Period 3 Fractions Derby",
            mode="classroom_battle",
            category="fractions",
            difficulty="medium",
            blue_team_name="Blue Wave",
            red_team_name="Red Fire",
            blue_score=120,
            red_score=80,
            blue_correct=12,
            blue_wrong=2,
            red_correct=8,
            red_wrong=4,
            winner="blue",
            duration_seconds=90,
        )
        MatchAnalytics.objects.create(
            room_code="DEMO02",
            match_name="Speed Mental Math Sprint",
            mode="team_relay",
            category="mental_math",
            difficulty="hard",
            blue_team_name="Lightning Bolts",
            red_team_name="Thunder Hawks",
            blue_score=140,
            red_score=150,
            blue_correct=14,
            blue_wrong=1,
            red_correct=15,
            red_wrong=2,
            winner="red",
            duration_seconds=115,
        )
        print("Created sample analytics entries")

if __name__ == "__main__":
    init_demo_data()
