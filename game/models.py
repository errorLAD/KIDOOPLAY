import string
import random
from django.db import models


def generate_unique_room_code():
    chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    while True:
        code = "".join(random.choices(chars, k=6))
        if not GameRoom.objects.filter(room_code=code).exists():
            return code


class GameRoom(models.Model):
    MODE_CHOICES = [
        ("classroom_battle", "Classroom Battle (Dual Screen)"),
        ("team_relay", "Team Relay (Turn-based)"),
        ("individual", "Individual Challenge (Solo vs Clock)"),
        ("vs_computer", "Team vs Computer (AI Opponent)"),
        ("practice", "Practice Mode (No Timer, Step-by-Step)"),
    ]

    STATUS_CHOICES = [
        ("waiting", "Waiting to Start"),
        ("active", "Active / In Progress"),
        ("paused", "Paused"),
        ("finished", "Match Finished"),
    ]

    room_code = models.CharField(max_length=8, unique=True, default=generate_unique_room_code, db_index=True)
    name = models.CharField(max_length=100, default="Math Tug Challenge")
    mode = models.CharField(max_length=30, choices=MODE_CHOICES, default="classroom_battle")
    category = models.CharField(max_length=30, default="addition")
    difficulty = models.CharField(max_length=20, default="medium")
    duration = models.IntegerField(default=90, help_text="Duration in seconds. 0 for unlimited.")
    winning_score = models.IntegerField(default=100, help_text="Pull units to reach boundary.")
    pull_strength = models.FloatField(default=10.0, help_text="Rope units shifted per correct answer.")
    ai_difficulty = models.CharField(max_length=20, default="medium", choices=[
        ("easy", "Gentle Bot (Slow, 65% accuracy)"),
        ("medium", "Classmate Bot (Moderate, 80% accuracy)"),
        ("hard", "Math Champion Bot (Fast, 90% accuracy)"),
        ("beast", "Supercomputer Bot (Lightning fast, 98% accuracy)"),
    ])

    blue_team_name = models.CharField(max_length=50, default="Blue Titans")
    red_team_name = models.CharField(max_length=50, default="Red Dragons")
    blue_color = models.CharField(max_length=20, default="#2563eb")
    red_color = models.CharField(max_length=20, default="#dc2626")

    blue_score = models.IntegerField(default=0)
    red_score = models.IntegerField(default=0)
    blue_correct = models.IntegerField(default=0)
    blue_wrong = models.IntegerField(default=0)
    red_correct = models.IntegerField(default=0)
    red_wrong = models.IntegerField(default=0)

    # Rope position from -100.0 (Blue max pull / Blue victory) to +100.0 (Red max pull / Red victory)
    rope_position = models.FloatField(default=0.0)

    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="waiting")
    winner = models.CharField(max_length=20, blank=True, null=True)

    sound_enabled = models.BooleanField(default=True)
    explanations_enabled = models.BooleanField(default=True)

    current_blue_question = models.JSONField(default=dict, blank=True)
    current_red_question = models.JSONField(default=dict, blank=True)

    active_turn = models.CharField(max_length=10, default="blue", choices=[("blue", "Blue Turn"), ("red", "Red Turn")])
    question_timer = models.IntegerField(default=8, help_text="Seconds allowed per question before passing to opponent")

    relay_turn_blue = models.IntegerField(default=0)
    relay_turn_red = models.IntegerField(default=0)
    time_remaining = models.IntegerField(default=90)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.room_code} - {self.name} ({self.get_mode_display()})"

    def reset_game(self):
        from game.math_engine import get_random_question
        self.blue_score = 0
        self.red_score = 0
        self.blue_correct = 0
        self.blue_wrong = 0
        self.red_correct = 0
        self.red_wrong = 0
        self.rope_position = 0.0
        self.status = "waiting"
        self.winner = None
        self.time_remaining = self.duration
        self.current_blue_question = get_random_question(self.category, self.difficulty).to_dict()
        self.current_red_question = get_random_question(self.category, self.difficulty).to_dict()
        self.save()


class Player(models.Model):
    room = models.ForeignKey(GameRoom, on_delete=models.CASCADE, related_name="players")
    name = models.CharField(max_length=50)
    team = models.CharField(max_length=10, choices=[("blue", "Blue Team"), ("red", "Red Team")])
    session_id = models.CharField(max_length=100)
    correct_answers = models.IntegerField(default=0)
    wrong_answers = models.IntegerField(default=0)
    total_response_time = models.FloatField(default=0.0)
    is_online = models.BooleanField(default=True)
    joined_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.team}) in {self.room.room_code}"

    @property
    def accuracy(self):
        total = self.correct_answers + self.wrong_answers
        if total == 0:
            return 100
        return int(round((self.correct_answers / total) * 100))


class MatchAnalytics(models.Model):
    room_code = models.CharField(max_length=8)
    match_name = models.CharField(max_length=100, default="Classroom Battle")
    mode = models.CharField(max_length=30)
    category = models.CharField(max_length=30)
    difficulty = models.CharField(max_length=20)
    blue_team_name = models.CharField(max_length=50)
    red_team_name = models.CharField(max_length=50)
    blue_score = models.IntegerField(default=0)
    red_score = models.IntegerField(default=0)
    blue_correct = models.IntegerField(default=0)
    blue_wrong = models.IntegerField(default=0)
    red_correct = models.IntegerField(default=0)
    red_wrong = models.IntegerField(default=0)
    winner = models.CharField(max_length=20)
    duration_seconds = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Match {self.room_code}: {self.winner.upper()} won ({self.created_at.strftime('%Y-%m-%d %H:%M')})"
