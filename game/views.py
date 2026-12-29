import json
from datetime import date
from django.conf import settings
from django.shortcuts import render, redirect, get_object_or_404
from django.http import JsonResponse, HttpResponse, Http404
from game import seo as kp_seo
from django.urls import reverse
from django.views.decorators.csrf import csrf_exempt
from game.models import GameRoom, Player, MatchAnalytics
from game.math_engine import CATEGORIES, DIFFICULTIES, get_random_question, validate_user_answer
from game.spelling_engine import get_round_questions, generate_spelling_question, SPELLING_DICTIONARY
from game.treasure_engine import get_treasure_question, check_treasure_answer, get_island_info, ISLANDS, DIFFICULTY_LEVELS
from game.animal_engine import HABITATS, ANIMALS, get_all_habitats, get_all_animals, get_random_animal, validate_placement
from game.robot_engine import get_all_worlds, get_all_skins, get_level, COMMAND_TYPES, DIRECTIONS, WORLDS, ROBOT_SKINS
from game.coloring_engine import (
    CATEGORIES as COLORING_CATEGORIES,
    COLOR_PALETTES,
    TOOLS as COLORING_TOOLS,
    DRAWINGS as COLORING_DRAWINGS,
    get_drawing as get_coloring_drawing,
    get_drawings_by_category as get_coloring_drawings_by_category,
)


def index(request):
    """Main landing and mode selection screen."""
    recent_rooms = GameRoom.objects.order_by("-created_at")[:6]
    return render(request, "game/index.html", {
        "categories": CATEGORIES,
        "difficulties": DIFFICULTIES,
        "recent_rooms": recent_rooms,
        "website_ld": kp_seo.build_website_schema(),
        "org_ld": kp_seo.build_organization_schema(),
    })


def smartboard_static_view(request):
    """Static/serverless Classroom Battle arena powered completely in the browser."""
    cat = request.GET.get("category", "addition")
    diff = request.GET.get("difficulty", "easy")
    mode = request.GET.get("mode", "classroom_battle")
    duration = int(request.GET.get("duration", 90) or 90)
    mock_room = {
        "room_code": "LOCAL",
        "mode": mode,
        "category": cat,
        "difficulty": diff,
        "ai_difficulty": request.GET.get("ai_difficulty", "medium"),
        "duration": duration,
        "time_remaining": duration,
        "active_turn": "blue",
        "question_timer": 8,
        "winning_score": int(request.GET.get("winning_score", 100) or 100),
        "pull_strength": float(request.GET.get("pull_strength", 10.0) or 10.0),
        "blue_score": 0,
        "red_score": 0,
        "rope_position": 0.0,
        "current_blue_question": json.dumps(get_random_question(cat, diff).to_dict()),
        "current_red_question": json.dumps(get_random_question(cat, diff).to_dict()),
    }
    return render(request, "game/smartboard.html", {
        "room": mock_room,
        "local_mode": True,
        "categories": CATEGORIES,
        "difficulties": DIFFICULTIES,
    })


def smartboard_view(request, room_code):
    """Classroom smartboard landscape arena."""
    room = get_object_or_404(GameRoom, room_code=room_code.upper())
    
    # Initialize questions if empty or if requested
    if not room.current_blue_question:
        room.current_blue_question = get_random_question(room.category, room.difficulty).to_dict()
    if not room.current_red_question:
        room.current_red_question = get_random_question(room.category, room.difficulty).to_dict()
    
    # Ensure status is active for smartboard so timer & keypads work immediately!
    room.status = "active"
    room.save(update_fields=["current_blue_question", "current_red_question", "status"])

    return render(request, "game/smartboard.html", {
        "room": room,
        "categories": CATEGORIES,
        "difficulties": DIFFICULTIES,
    })


def join_view(request, room_code=None):
    """Student mobile/tablet controller view."""
    return render(request, "game/join.html", {
        "initial_room_code": room_code.upper() if room_code else "",
    })


def teacher_dashboard(request):
    """Teacher administration and live match control panel."""
    rooms = GameRoom.objects.order_by("-created_at")[:20]
    analytics = MatchAnalytics.objects.order_by("-created_at")[:20]
    return render(request, "game/teacher.html", {
        "rooms": rooms,
        "analytics": analytics,
        "categories": CATEGORIES,
        "difficulties": DIFFICULTIES,
    })


def practice_view(request):
    """Self-paced practice mode with instant step-by-step explanations."""
    cat = request.GET.get("category", "addition")
    diff = request.GET.get("difficulty", "easy")
    initial_q = get_random_question(cat, diff).to_dict()
    return render(request, "game/practice.html", {
        "categories": CATEGORIES,
        "difficulties": DIFFICULTIES,
        "selected_category": cat,
        "selected_difficulty": diff,
        "initial_question": initial_q,
        **_game_seo_ctx("practice"),
    })


# API Endpoints
@csrf_exempt
def api_create_room(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=405)
    
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        data = request.POST

    mode = data.get("mode", "classroom_battle")
    category = data.get("category", "addition")
    difficulty = data.get("difficulty", "easy")  # Default to easy Grade 2 friendly!
    duration = int(data.get("duration", 90))
    winning_score = int(data.get("winning_score", 100))
    pull_strength = float(data.get("pull_strength", 10.0))
    ai_difficulty = data.get("ai_difficulty", "easy")

    blue_team_name = data.get("blue_team_name", "Blue Titans")
    red_team_name = data.get("red_team_name", "Red Dragons")
    blue_color = data.get("blue_color", "#2563eb")
    red_color = data.get("red_color", "#dc2626")

    room = GameRoom.objects.create(
        name=data.get("name", f"KiddoPlay - {mode.replace('_', ' ').title()}"),
        mode=mode,
        category=category,
        difficulty=difficulty,
        duration=duration,
        time_remaining=duration,
        winning_score=winning_score,
        pull_strength=pull_strength,
        ai_difficulty=ai_difficulty,
        blue_team_name=blue_team_name,
        red_team_name=red_team_name,
        blue_color=blue_color,
        red_color=red_color,
        status="active",  # Instantly active so students don't face blocked keypads!
        current_blue_question=get_random_question(category, difficulty).to_dict(),
        current_red_question=get_random_question(category, difficulty).to_dict(),
    )

    return JsonResponse({
        "success": True,
        "room_code": room.room_code,
        "redirect_url": f"/smartboard/{room.room_code}/",
    })


@csrf_exempt
def api_update_room_difficulty(request, room_code):
    """Allows teacher or smartboard to live-switch category/difficulty during play."""
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=405)
    
    try:
        data = json.loads(request.body)
    except Exception:
        data = request.POST

    try:
        room = GameRoom.objects.get(room_code=room_code.upper())
    except GameRoom.DoesNotExist:
        return JsonResponse({"error": "Room not found"}, status=404)

    if "difficulty" in data:
        room.difficulty = data["difficulty"]
    if "category" in data:
        room.category = data["category"]

    # Regenerate questions for the new grade/difficulty
    room.current_blue_question = get_random_question(room.category, room.difficulty).to_dict()
    room.current_red_question = get_random_question(room.category, room.difficulty).to_dict()
    room.save(update_fields=["difficulty", "category", "current_blue_question", "current_red_question"])

    return JsonResponse({
        "success": True,
        "category": room.category,
        "difficulty": room.difficulty,
        "blue_question": room.current_blue_question,
        "red_question": room.current_red_question,
    })


@csrf_exempt
def api_turn_timeout(request, room_code):
    """Timeout fallback: switches turn to the other team and generates fresh question."""
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=405)
    try:
        room = GameRoom.objects.get(room_code=room_code.upper())
    except GameRoom.DoesNotExist:
        return JsonResponse({"error": "Room not found"}, status=404)

    room.active_turn = "red" if room.active_turn == "blue" else "blue"
    if room.active_turn == "blue":
        room.current_blue_question = get_random_question(room.category, room.difficulty).to_dict()
    else:
        room.current_red_question = get_random_question(room.category, room.difficulty).to_dict()
    room.save(update_fields=["active_turn", "current_blue_question", "current_red_question"])

    return JsonResponse({
        "success": True,
        "active_turn": room.active_turn,
        "next_blue_question": room.current_blue_question,
        "next_red_question": room.current_red_question,
    })


@csrf_exempt
def api_submit_answer(request, room_code):
    """REST HTTP fallback for answer submission."""
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=405)
    try:
        data = json.loads(request.body)
    except Exception:
        data = request.POST

    try:
        room = GameRoom.objects.get(room_code=room_code.upper())
    except GameRoom.DoesNotExist:
        return JsonResponse({"error": "Room not found"}, status=404)

    team = data.get("team", "blue")
    user_answer = data.get("answer", "")
    player_name = data.get("player_name", "Student")

    q_dict = room.current_blue_question if team == "blue" else room.current_red_question
    correct_ans = q_dict.get("answer", "")
    explanation = q_dict.get("explanation", "")
    is_correct = validate_user_answer(user_answer, correct_ans)

    game_over = False
    winner = None
    next_turn = "red" if team == "blue" else "blue"

    if is_correct:
        if team == "blue":
            room.blue_score += 10
            room.blue_correct += 1
            room.rope_position = max(-float(room.winning_score), room.rope_position - room.pull_strength)
        else:
            room.red_score += 10
            room.red_correct += 1
            room.rope_position = min(float(room.winning_score), room.rope_position + room.pull_strength)

        if room.rope_position <= -float(room.winning_score):
            game_over = True
            winner = "blue"
        elif room.rope_position >= float(room.winning_score):
            game_over = True
            winner = "red"
    else:
        if team == "blue":
            room.blue_wrong += 1
        else:
            room.red_wrong += 1

    # Pass turn to opponent with a fresh question so they cannot calculate before!
    room.active_turn = next_turn
    if next_turn == "blue":
        room.current_blue_question = get_random_question(room.category, room.difficulty).to_dict()
    else:
        room.current_red_question = get_random_question(room.category, room.difficulty).to_dict()

    if game_over:
        room.status = "finished"
        room.winner = winner

    room.save()

    return JsonResponse({
        "success": is_correct,
        "team": team,
        "active_turn": room.active_turn,
        "user_answer": user_answer,
        "correct_answer": correct_ans,
        "explanation": explanation,
        "blue_score": room.blue_score,
        "red_score": room.red_score,
        "rope_position": room.rope_position,
        "next_blue_question": room.current_blue_question,
        "next_red_question": room.current_red_question,
        "game_over": game_over,
        "winner": winner,
    })


def api_get_question(request):
    category = request.GET.get("category", "addition")
    difficulty = request.GET.get("difficulty", "easy")
    q = get_random_question(category, difficulty).to_dict()
    return JsonResponse({"success": True, "question": q})


@csrf_exempt
def api_check_answer(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=405)
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        data = request.POST
    
    user_ans = data.get("answer", "")
    correct_ans = data.get("correct_answer", "")
    is_correct = validate_user_answer(user_ans, correct_ans)
    return JsonResponse({
        "correct": is_correct,
        "user_answer": user_ans,
        "correct_answer": correct_ans,
    })


def api_room_status(request, room_code):
    try:
        room = GameRoom.objects.get(room_code=room_code.upper())
    except GameRoom.DoesNotExist:
        return JsonResponse({"error": "Room not found"}, status=404)
    
    players = list(room.players.filter(is_online=True).values("id", "name", "team", "correct_answers", "wrong_answers"))
    return JsonResponse({
        "room_code": room.room_code,
        "status": room.status,
        "time_remaining": room.time_remaining,
        "blue_score": room.blue_score,
        "red_score": room.red_score,
        "rope_position": room.rope_position,
        "winner": room.winner,
        "current_blue_question": room.current_blue_question,
        "current_red_question": room.current_red_question,
        "players": players,
    })


def missing_letters_view(request):
    """
    Dedicated Missing Letters – Spelling Race Game Page.
    Spelling competition combined with a Rabbit (Red Team) vs Tortoise (Blue Team) racing game.
    """
    grade = request.GET.get("grade", "2")
    category = request.GET.get("category", "all")
    steps = int(request.GET.get("steps", "7"))
    timer_limit = int(request.GET.get("timer", "12"))
    initial_questions = get_round_questions(grade=grade, category=category)

    return render(request, "game/missing_letters.html", {
        "initial_questions_json": json.dumps(initial_questions),
        "selected_grade": grade,
        "selected_category": category,
        "steps_to_win": steps,
        "timer_limit": timer_limit,
        **_game_seo_ctx("missing_letters"),
    })


def api_spelling_round(request):
    """API endpoint to fetch fresh round questions for Red Team and Blue Team."""
    grade = request.GET.get("grade", "2")
    category = request.GET.get("category", "all")
    round_data = get_round_questions(grade=grade, category=category)
    return JsonResponse(round_data)


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Treasure Hunt – Maths Edition
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def treasure_hunt_view(request):
    """Hidden from site — redirect back to landing page."""
    return redirect("game:index")


@csrf_exempt
def api_treasure_question(request):
    """Return a math question for the given island and difficulty."""
    island_id = request.GET.get("island", "beach")
    difficulty = request.GET.get("difficulty", "easy")
    q = get_treasure_question(island_id=island_id, difficulty=difficulty)
    return JsonResponse({"success": True, "question": q})


@csrf_exempt
def api_treasure_answer(request):
    """Check a treasure hunt answer and return result + rewards."""
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=405)
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        data = request.POST

    user_answer = data.get("answer", "")
    correct_answer = data.get("correct_answer", "")
    island_id = data.get("island", "beach")

    is_correct = check_treasure_answer(user_answer, correct_answer)
    island = get_island_info(island_id)

    result = {
        "correct": is_correct,
        "user_answer": user_answer,
        "correct_answer": correct_answer,
    }

    if is_correct and island:
        result["coins_earned"] = island["coin_reward"]
        result["gems_earned"] = island["gem_reward"]
    else:
        result["coins_earned"] = 0
        result["gems_earned"] = 0

    return JsonResponse(result)


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Animal Habitat Adventure
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def animal_habitat_view(request):
    """Hidden from site — redirect back to landing page."""
    return redirect("game:index")


def api_animal_habitat_data(request):
    """Return all habitats and all 50+ animals as JSON."""
    return JsonResponse({
        "success": True,
        "habitats": HABITATS,
        "animals": ANIMALS,
        "total_animals": len(ANIMALS),
    })


def api_animal_habitat_random(request):
    """Return a random animal with optional difficulty or excluded list."""
    diff = request.GET.get("difficulty", None)
    exclude = request.GET.get("exclude", "").split(",")
    exclude_ids = [e.strip() for e in exclude if e.strip()]
    animal = get_random_animal(exclude_ids=exclude_ids, difficulty=diff)
    return JsonResponse({
        "success": True,
        "animal": animal,
    })


@csrf_exempt
def api_animal_habitat_check(request):
    """Validate whether an animal was dragged/tapped to the correct habitat."""
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=405)
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        data = request.POST

    animal_id = data.get("animal_id", "")
    target_habitat_id = data.get("habitat_id", "")

    is_correct, animal, correct_habitat, hint = validate_placement(animal_id, target_habitat_id)

    return JsonResponse({
        "success": True,
        "correct": is_correct,
        "animal": animal,
        "correct_habitat": correct_habitat,
        "hint": hint,
    })


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Robot Maze – Coding & Logical Thinking Game
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def robot_maze_view(request):
    """Hidden from site — redirect back to landing page."""
    return redirect("game:index")


def api_robot_worlds(request):
    """API endpoint providing all worlds, levels, commands, and skins."""
    return JsonResponse({
        "success": True,
        "worlds": WORLDS,
        "commands": COMMAND_TYPES,
        "skins": ROBOT_SKINS,
        "directions": DIRECTIONS,
    })


@csrf_exempt
def api_robot_check_solution(request):
    """Validates level completion and awards stars and coins."""
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=405)
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        data = request.POST

    world_id = data.get("world_id", "garden")
    level_id = int(data.get("level_id", 1))
    reached_goal = data.get("reached_goal", False)
    stars_collected = int(data.get("stars_collected", 0))
    blocks_used = int(data.get("blocks_used", 0))

    level, world = get_level(world_id, level_id)

    earned_stars = 0
    if reached_goal:
        earned_stars += 1  # 1 star for reaching goal
        total_possible_stars = len(level.get("stars", []))
        if total_possible_stars == 0 or stars_collected >= total_possible_stars:
            earned_stars += 1  # 2nd star for all collectibles
        if blocks_used <= level.get("target_blocks", 999):
            earned_stars += 1  # 3rd star for code optimization

    coins_earned = earned_stars * 25

    return JsonResponse({
        "success": True,
        "completed": reached_goal,
        "stars": earned_stars,
        "coins": coins_earned,
        "target_blocks": level.get("target_blocks", 10),
        "blocks_used": blocks_used,
    })


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Magic Coloring Studio – Kids Painting & Coloring Game
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def coloring_studio_view(request):
    """Render the full-screen Magic Coloring Studio application."""
    initial_drawing_id = request.GET.get("drawing", "baby_elephant")
    initial_category_id = request.GET.get("category", "animals")
    
    current_drawing = get_coloring_drawing(initial_drawing_id)
    
    return render(request, "game/coloring_studio.html", {
        "drawings_json": json.dumps(COLORING_DRAWINGS),
        "categories_json": json.dumps(COLORING_CATEGORIES),
        "palettes_json": json.dumps(COLOR_PALETTES),
        "tools_json": json.dumps(COLORING_TOOLS),
        "initial_drawing": current_drawing,
        "initial_drawing_id": current_drawing["id"],
        "initial_category_id": initial_category_id,
        **_game_seo_ctx("coloring_studio"),
    })


def api_coloring_drawings(request):
    """API endpoint returning all coloring categories and drawings."""
    cat_id = request.GET.get("category")
    if cat_id:
        drawings = get_coloring_drawings_by_category(cat_id)
    else:
        drawings = COLORING_DRAWINGS
        
    return JsonResponse({
        "success": True,
        "categories": COLORING_CATEGORIES,
        "drawings": drawings,
        "palettes": COLOR_PALETTES,
        "tools": COLORING_TOOLS,
    })


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Memory Match – Card-Flipping Memory Game
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def _game_seo_ctx(game_id):
    g = kp_seo.get_game_seo(game_id)
    return {
        "game_seo": g,
        "game_ld": kp_seo.build_game_schema(g),
        "breadcrumb_ld": kp_seo.build_breadcrumb_schema([
            ("Home", "/"),
            ("Educational Games", "/educational-games/"),
            (g["name"], g["url_path"]),
        ]),
        "faq_ld": kp_seo.build_faq_schema(g["faqs"]) if g.get("faqs") else "",
    }


def memory_match_view(request):
    """Render the standalone Memory Match browser game."""
    return render(request, "game/memory_match.html", _game_seo_ctx("memory_match"))


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Higher or Lower – Number Prediction Game
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def higher_or_lower_view(request):
    """Render the standalone Higher or Lower number prediction game."""
    return render(request, "game/higher_or_lower.html", _game_seo_ctx("higher_or_lower"))


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Whack-a-Number – Arcade Reflex Game
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def whack_a_number_view(request):
    """Render the standalone Whack-a-Number arcade game."""
    return render(request, "game/whack_a_number.html", _game_seo_ctx("whack_a_number"))


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Word Scramble – Vocabulary Puzzle Game
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def word_scramble_view(request):
    """Render the standalone Word Scramble puzzle game."""
    return render(request, "game/word_scramble.html", _game_seo_ctx("word_scramble"))


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Pet Doctor – Cute Animal Care Game
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def pet_doctor_view(request):
    """Render the standalone Pet Doctor animal-care game."""
    return render(request, "game/pet_doctor.html")


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Coin Collector – Kids Money Arcade Game
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def coin_collector_view(request):
    """Render the standalone Coin Collector money game."""
    return render(request, "game/coin_collector.html", _game_seo_ctx("coin_collector"))


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Pizza Fractions – Cute Cartoon Fraction Game
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def pizza_fractions_view(request):
    """Render the standalone Pizza Fractions game."""
    return render(request, "game/pizza_fractions.html", _game_seo_ctx("pizza_fractions"))


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Number Catcher – Arcade Falling-Bubble Maths Game
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def number_catcher_view(request):
    """Render the standalone Number Catcher arcade game."""
    return render(request, "game/number_catcher.html", _game_seo_ctx("number_catcher"))


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Little Learners (Ages 2–5) – Early Learning Hub
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def little_learners_view(request):
    """Render the dedicated Little Learners (Ages 2–5) early learning page."""
    return render(request, "game/little_learners.html", _game_seo_ctx("little_learners"))


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Junior Learners (Ages 6–9) – Interactive Learning Games Hub
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def junior_learners_view(request):
    """Render the dedicated Junior Learners (Ages 6–9) interactive learning page."""
    return render(request, "game/junior_learners.html", _game_seo_ctx("junior_learners"))


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Smart Learners (Ages 9–12) – Advanced Learning & Brain Games Hub
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def smart_learners_view(request):
    """Render the dedicated Smart Learners (Ages 9–12) learning games page."""
    return render(request, "game/smart_learners.html", _game_seo_ctx("smart_learners"))


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# GK Team Battle – Two-Team General Knowledge Challenge (Ages 2–12)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def gk_team_battle_view(request):
    """Render the standalone GK Team Battle two-team quiz game."""
    return render(request, "game/gk_team_battle.html", _game_seo_ctx("gk_team_battle"))


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Table World – Interactive Multiplication Tables (Ages 5–12)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def table_world_view(request):
    """Render the standalone Table World interactive multiplication learning hub."""
    return render(request, "game/table_world.html", _game_seo_ctx("table_world"))


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Multiplication Tables SEO Hub & Individual Pages (1–20)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def math_tables_hub_view(request):
    """Main /math-tables/ SEO hub covering multiplication tables 1 to 20."""
    tables = kp_seo.get_all_math_tables_summary()
    faqs = [
        ("What multiplication tables are included on KiddoPlay?", "All traditional multiplication tables from 1 to 20, each with ×1 to ×10 charts, extended ×11 to ×20 rows, audio reading, memory tricks, and printable views."),
        ("Can children listen to multiplication tables in English and Hindi?", "Yes! Every table page includes browser audio reading, and Table World adds rhythmic Sing Along beats in both English and Hindi."),
        ("Are these multiplication tables free to print?", "Yes. Every table page includes a Print button that formats just the multiplication chart cleanly for home or classroom study."),
    ]
    return render(request, "game/seo/math_tables_hub.html", {
        "tables": tables,
        "faqs": faqs,
        "canonical_url": f"{settings.SITE_URL}/math-tables/",
        "breadcrumb_ld": kp_seo.build_breadcrumb_schema([
            ("Home", "/"),
            ("Maths Games", "/math-games/"),
            ("Math Tables 1–20", "/math-tables/"),
        ]),
        "item_list_ld": kp_seo.build_item_list_schema(
            "Multiplication Tables 1 to 20",
            [(f"Table of {t['num']}", t["url_path"]) for t in tables],
        ),
        "faq_ld": kp_seo.build_faq_schema(faqs),
    })


def math_table_detail_view(request, table_num):
    """Individual server-rendered SEO page for multiplication table 1–20."""
    if table_num < 1 or table_num > 20:
        raise Http404("Table number must be between 1 and 20.")
    table = kp_seo.get_math_table_seo(table_num)
    learning_ld = kp_seo.to_json_ld({
        "@context": "https://schema.org",
        "@type": "LearningResource",
        "name": table["h1"],
        "description": table["meta_description"],
        "url": table["canonical_url"],
        "isAccessibleForFree": True,
        "educationalLevel": "Ages 5–12",
        "learningResourceType": "Multiplication table chart and practice",
        "inLanguage": ["en", "hi"],
        "publisher": {"@type": "Organization", "name": "KiddoPlay", "url": f"{settings.SITE_URL}/"},
    })
    return render(request, "game/seo/math_table_detail.html", {
        "table": table,
        "all_nums": list(range(1, 21)),
        "breadcrumb_ld": kp_seo.build_breadcrumb_schema([
            ("Home", "/"),
            ("Math Tables", "/math-tables/"),
            (f"Table of {table_num}", f"/math-tables/{table_num}/"),
        ]),
        "learning_ld": learning_ld,
        "faq_ld": kp_seo.build_faq_schema(table["faqs"]),
    })


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Educational Category & Age-Roadmap SEO Pages
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def category_page_view(request, slug):
    """Render a populated, indexable educational category SEO landing page."""
    cat = kp_seo.CATEGORIES_SEO.get(slug)
    if not cat:
        raise Http404("Category not found.")
    games = [kp_seo.get_game_seo(gid) for gid in cat["game_ids"] if gid in kp_seo.GAMES_BY_ID]
    related_cats = [kp_seo.CATEGORIES_SEO[s] for s in cat.get("related_cats", []) if s in kp_seo.CATEGORIES_SEO]
    crumbs = [("Home", "/")]
    if slug != "educational-games":
        crumbs.append(("Educational Games", "/educational-games/"))
    crumbs.append((cat["h1"], cat["url_path"]))
    return render(request, "game/seo/category_page.html", {
        "cat": cat,
        "games": games,
        "related_cats": related_cats,
        "canonical_url": f"{settings.SITE_URL}{cat['url_path']}",
        "breadcrumb_ld": kp_seo.build_breadcrumb_schema(crumbs),
        "item_list_ld": kp_seo.build_item_list_schema(
            cat["h1"],
            [(g["name"], g["url_path"]) for g in games],
        ),
        "faq_ld": kp_seo.build_faq_schema(cat.get("faqs", [])),
    })


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Official KiddoPlay Info, Legal, Support & SEO Pages
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def about_view(request):
    """About KiddoPlay page."""
    return render(request, "game/info_page.html", {
        "page_slug": "about",
        "page_template": "game/info/about.html",
        "hero_title": "About KiddoPlay",
        "hero_subtitle": "Play. Learn. Grow. Making education fun through interactive games for curious young minds aged 2–12.",
        "hero_eyebrow": "Our Story & Mission",
        "page_title": "About Us – KiddoPlay | Play. Learn. Grow.",
        "meta_description": (
            "Discover KiddoPlay (KiddoPlay.in) — our mission, vision, and free interactive "
            "educational games helping children aged 2–12, parents, and teachers make learning joyful."
        ),
        "meta_keywords": "About KiddoPlay, kids educational platform, free learning games, KiddoPlay.in, educational games India",
        "canonical_url": f"{settings.SITE_URL}/about/",
    })


def contact_view(request):
    """Contact KiddoPlay page (verified contact details only; no fake email or broken form)."""
    return render(request, "game/info_page.html", {
        "page_slug": "contact",
        "page_template": "game/info/contact.html",
        "hero_title": "Contact Us",
        "hero_subtitle": "Official support and feedback information for KiddoPlay.in.",
        "hero_eyebrow": "Support & Feedback",
        "page_title": "Contact Us – KiddoPlay | KiddoPlay.in",
        "meta_description": (
            "Find official contact guidance for KiddoPlay.in covering general enquiries, game suggestions, "
            "technical support, problem reporting, and parent feedback."
        ),
        "meta_keywords": "Contact KiddoPlay, KiddoPlay.in support, report a problem, game suggestions, parent feedback",
        "canonical_url": f"{settings.SITE_URL}/contact/",
    })


def privacy_view(request):
    """Privacy Policy page grounded in the actual application."""
    return render(request, "game/info_page.html", {
        "page_slug": "privacy",
        "page_template": "game/info/privacy.html",
        "hero_title": "Privacy Policy",
        "hero_subtitle": "Transparent details on browser storage, classroom rooms, children's privacy, and third-party requests on KiddoPlay.in.",
        "hero_eyebrow": "Legal & Privacy",
        "page_title": "Privacy Policy – KiddoPlay | Child-Safe Learning",
        "meta_description": (
            "Read how KiddoPlay.in handles data, localStorage, cookies, optional classroom rooms, "
            "Google Fonts requests, and children's privacy across ages 2–12."
        ),
        "meta_keywords": "KiddoPlay privacy policy, child privacy India, DPDP Act kids games, ad-free learning games, KiddoPlay.in",
        "canonical_url": f"{settings.SITE_URL}/privacy/",
        "last_updated": "December 28, 2026",
    })


def terms_view(request):
    """Terms and Conditions page."""
    return render(request, "game/info_page.html", {
        "page_slug": "terms",
        "page_template": "game/info/terms.html",
        "hero_title": "Terms and Conditions",
        "hero_subtitle": "Clear, plain-language terms for using KiddoPlay.in at home or in the classroom.",
        "hero_eyebrow": "Legal & Terms",
        "page_title": "Terms and Conditions – KiddoPlay | KiddoPlay.in",
        "meta_description": (
            "Read the Terms and Conditions for KiddoPlay (https://kiddoplay.in), including acceptable use, "
            "parental supervision, intellectual property, educational limitations, and liability."
        ),
        "meta_keywords": "KiddoPlay terms and conditions, terms of use, KiddoPlay.in, educational games terms",
        "canonical_url": f"{settings.SITE_URL}/terms/",
        "last_updated": "December 28, 2026",
    })


def parents_view(request):
    """Parents & Teachers guide page."""
    return render(request, "game/info_page.html", {
        "page_slug": "parents",
        "page_template": "game/info/parents.html",
        "hero_title": "Parents & Teachers",
        "hero_subtitle": "Everything families and educators need to guide safe, meaningful learning for ages 2–12.",
        "hero_eyebrow": "Family & Classroom Guide",
        "page_title": "Parents & Teachers Guide – KiddoPlay | Safe Learning for Kids",
        "meta_description": (
            "Learn how KiddoPlay works for ages 2–12, its educational benefits, parental supervision tips, "
            "healthy screen-time guidance, and how teachers use classroom battles and smartboards."
        ),
        "meta_keywords": "KiddoPlay parents guide, classroom learning games, teachers smartboard games, screen time guidance, kids learning India",
        "canonical_url": f"{settings.SITE_URL}/parents/",
    })


def faq_view(request):
    """Frequently Asked Questions page with interactive accordion."""
    return render(request, "game/info_page.html", {
        "page_slug": "faq",
        "page_template": "game/info/faq.html",
        "hero_title": "Frequently Asked Questions",
        "hero_subtitle": "Quick, honest answers about KiddoPlay games, age groups, accounts, devices, classrooms, and safety.",
        "hero_eyebrow": "Help Center",
        "page_title": "FAQs – KiddoPlay | Help & Common Questions",
        "meta_description": (
            "Get answers to common questions about KiddoPlay.in — whether games are free, supported ages 2–12, "
            "account requirements, mobile play, classroom use, and reporting problems."
        ),
        "meta_keywords": "KiddoPlay FAQ, kids games help, free educational games questions, KiddoPlay.in",
        "canonical_url": f"{settings.SITE_URL}/faq/",
    })


def child_safety_view(request):
    """Child Safety page."""
    return render(request, "game/info_page.html", {
        "page_slug": "child_safety",
        "page_template": "game/info/child_safety.html",
        "hero_title": "Child Safety",
        "hero_subtitle": "Our commitment to age-appropriate content, privacy-first design, and healthy digital habits.",
        "hero_eyebrow": "Safety First",
        "page_title": "Child Safety – KiddoPlay | Safe Online Learning for Kids",
        "meta_description": (
            "See how KiddoPlay keeps online learning safe with age-appropriate games, no ads or public chat, "
            "parent-gated controls, local-only progress, and responsible gaming habits."
        ),
        "meta_keywords": "KiddoPlay child safety, safe online games for kids, ad-free educational website, parental controls",
        "canonical_url": f"{settings.SITE_URL}/child-safety/",
        "last_updated": "December 28, 2026",
    })


def cookies_view(request):
    """Cookie & Browser Storage Policy page."""
    return render(request, "game/info_page.html", {
        "page_slug": "cookies",
        "page_template": "game/info/cookies.html",
        "hero_title": "Cookie Policy",
        "hero_subtitle": "Honest details about cookies, local browser storage, preferences, and third-party requests on KiddoPlay.in.",
        "hero_eyebrow": "Legal & Storage",
        "page_title": "Cookie Policy – KiddoPlay | Cookies & Browser Storage",
        "meta_description": (
            "Understand exactly how KiddoPlay.in uses essential Django cookies, localStorage for game progress "
            "and sound preferences, and third-party resources like Google Fonts."
        ),
        "meta_keywords": "KiddoPlay cookie policy, localStorage kids games, browser storage policy, KiddoPlay.in",
        "canonical_url": f"{settings.SITE_URL}/cookies/",
        "last_updated": "December 28, 2026",
    })


def sitemap_xml(request):
    """Generate dynamic sitemap.xml from centralized game/seo.py configuration."""
    base_url = settings.SITE_URL.rstrip("/")
    today = date.today().isoformat()
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ]
    for path, priority, changefreq in kp_seo.get_all_sitemap_entries():
        loc = f"{base_url}{path}"
        lines.extend([
            "  <url>",
            f"    <loc>{loc}</loc>",
            f"    <lastmod>{today}</lastmod>",
            f"    <changefreq>{changefreq}</changefreq>",
            f"    <priority>{priority}</priority>",
            "  </url>",
        ])
    lines.append("</urlset>")
    return HttpResponse("\n".join(lines), content_type="application/xml; charset=utf-8")


def robots_txt(request):
    """Serve robots.txt; disallow crawling on Vercel preview deployments."""
    import os
    host = request.get_host().split(":")[0].lower()
    vercel_env = os.environ.get("VERCEL_ENV", "").lower()
    if vercel_env == "preview" or host.endswith(".vercel.app"):
        content = "\n".join([
            "User-agent: *",
            "Disallow: /",
            "",
        ])
        return HttpResponse(content, content_type="text/plain; charset=utf-8")

    base_url = settings.SITE_URL.rstrip("/")
    content = "\n".join([
        "User-agent: *",
        "Allow: /",
        "Disallow: /admin/",
        "Disallow: /api/",
        "",
        f"Sitemap: {base_url}/sitemap.xml",
        "",
    ])
    return HttpResponse(content, content_type="text/plain; charset=utf-8")


def manifest_webmanifest(request):
    """Serve PWA manifest at /manifest.webmanifest."""
    manifest_path = settings.BASE_DIR / "game" / "static" / "manifest.webmanifest"
    return HttpResponse(
        manifest_path.read_text(encoding="utf-8"),
        content_type="application/manifest+json; charset=utf-8",
    )

