import json
from django.test import TestCase, Client
from django.urls import reverse
from game.models import GameRoom, Player, MatchAnalytics
from game.math_engine import (
    CATEGORIES,
    DIFFICULTIES,
    get_random_question,
    validate_user_answer,
    MathQuestion,
)


class MathEngineTests(TestCase):
    def test_all_categories_and_difficulties(self):
        """Ensure all 10 categories produce valid questions across all 5 difficulties."""
        for cat_id, _, _ in CATEGORIES:
            for diff_id, _ in DIFFICULTIES:
                q = get_random_question(cat_id, diff_id)
                self.assertIsInstance(q, MathQuestion)
                self.assertTrue(len(q.prompt) > 0)
                self.assertTrue(len(q.answer) > 0)
                self.assertTrue(len(q.explanation) > 0)

    def test_answer_validation_integers(self):
        self.assertTrue(validate_user_answer("42", "42"))
        self.assertTrue(validate_user_answer(" 42 ", "42"))
        self.assertFalse(validate_user_answer("41", "42"))

    def test_answer_validation_fractions(self):
        # Equivalent fractions test
        self.assertTrue(validate_user_answer("1/2", "2/4"))
        self.assertTrue(validate_user_answer("2/4", "1/2"))
        self.assertTrue(validate_user_answer("3/6", "1/2"))
        self.assertTrue(validate_user_answer("4/8", "2/4"))
        self.assertFalse(validate_user_answer("1/3", "1/2"))

    def test_answer_validation_decimals(self):
        self.assertTrue(validate_user_answer("3.5", "3.5"))
        self.assertTrue(validate_user_answer("3.50", "3.5"))
        self.assertTrue(validate_user_answer("0.5", "1/2"))


class GameRoomModelTests(TestCase):
    def setUp(self):
        self.room = GameRoom.objects.create(
            name="Classroom Tug War",
            mode="classroom_battle",
            category="addition",
            difficulty="medium",
            duration=90,
            winning_score=100,
            pull_strength=10.0,
            blue_team_name="Blue Titans",
            red_team_name="Red Dragons",
        )

    def test_room_code_generation(self):
        self.assertTrue(len(self.room.room_code) >= 6)

    def test_reset_game(self):
        self.room.blue_score = 40
        self.room.red_score = 20
        self.room.rope_position = -30.0
        self.room.status = "finished"
        self.room.save()

        self.room.reset_game()
        self.assertEqual(self.room.blue_score, 0)
        self.assertEqual(self.room.red_score, 0)
        self.assertEqual(self.room.rope_position, 0.0)
        self.assertEqual(self.room.status, "waiting")
        self.assertIsNotNone(self.room.current_blue_question)
        self.assertIsNotNone(self.room.current_red_question)


class ViewsAndApiTests(TestCase):
    def setUp(self):
        self.client = Client()
        self.room = GameRoom.objects.create(
            room_code="TEST99",
            name="Unit Test Room",
            mode="classroom_battle",
            category="addition",
            difficulty="medium",
        )

    def test_index_view(self):
        res = self.client.get(reverse("game:index"))
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "KiddoPlay")
        self.assertContains(res, "KiddoPlay – Free Educational Games for Kids Ages 2–12")
        self.assertContains(res, "Play. Learn. Grow.")
        self.assertContains(res, "KiddoPlay.in. All rights reserved.")
        self.assertContains(res, "https://kiddoplay.in/")

    def test_smartboard_view(self):
        res = self.client.get(reverse("game:smartboard", args=[self.room.room_code]))
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "Blue Titans")
        self.assertContains(res, "Red Dragons")

    def test_join_views(self):
        res = self.client.get(reverse("game:join_default"))
        self.assertEqual(res.status_code, 200)
        res_room = self.client.get(reverse("game:join", args=[self.room.room_code]))
        self.assertEqual(res_room.status_code, 200)
        self.assertContains(res_room, self.room.room_code)

    def test_teacher_dashboard(self):
        res = self.client.get(reverse("game:teacher"))
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "Teacher Control Command Center")

    def test_practice_view(self):
        res = self.client.get(reverse("game:practice"))
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "Practice &amp; Learn Arena")
        self.assertContains(res, "KiddoPlay")

    def test_api_create_room(self):
        data = {
            "name": "Math Battle 101",
            "mode": "vs_computer",
            "category": "multiplication",
            "difficulty": "hard",
            "duration": 60,
        }
        res = self.client.post(
            reverse("game:api_create_room"),
            data=json.dumps(data),
            content_type="application/json"
        )
        self.assertEqual(res.status_code, 200)
        json_data = res.json()
        self.assertTrue(json_data["success"])
        self.assertTrue("room_code" in json_data)

    def test_api_check_answer(self):
        res = self.client.post(
            reverse("game:api_check_answer"),
            data=json.dumps({"answer": "15", "correct_answer": "15"}),
            content_type="application/json"
        )
        self.assertEqual(res.status_code, 200)
        self.assertTrue(res.json()["correct"])

        res_false = self.client.post(
            reverse("game:api_check_answer"),
            data=json.dumps({"answer": "14", "correct_answer": "15"}),
            content_type="application/json"
        )
        self.assertFalse(res_false.json()["correct"])

    def test_missing_letters_game_view(self):
        """Ensure /games/missing-letters loads with Rabbit (Red) vs Tortoise (Blue)."""
        res = self.client.get("/games/missing-letters/")
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "Rabbit (Red Team) vs Tortoise (Blue Team)")
        self.assertContains(res, "Red Team")
        self.assertContains(res, "Blue Team")
        self.assertContains(res, "Speedy Rabbit")
        self.assertContains(res, "Mighty Tortoise")

        # Also test without trailing slash
        res_no_slash = self.client.get("/games/missing-letters")
        self.assertEqual(res_no_slash.status_code, 200)

    def test_api_spelling_round(self):
        """Ensure API returns a valid pair of spelling questions for Red and Blue."""
        res = self.client.get(reverse("game:api_spelling_round") + "?grade=2&category=animals")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("red", data)
        self.assertIn("blue", data)
        self.assertTrue(len(data["red"]["word"]) > 0)
        self.assertTrue(len(data["blue"]["word"]) > 0)
        self.assertEqual(len(data["red"]["options"]), 4)
        self.assertEqual(len(data["blue"]["options"]), 4)
        self.assertIn(data["red"]["correct_letter"], data["red"]["options"])
        self.assertIn(data["blue"]["correct_letter"], data["blue"]["options"])


class TreasureHuntTests(TestCase):
    def setUp(self):
        self.client = Client()

    def test_treasure_engine_questions(self):
        """Test question generation for all 4 islands and 3 difficulties."""
        from game.treasure_engine import ISLANDS, DIFFICULTY_LEVELS, get_treasure_question
        for island in ISLANDS:
            for diff_id, _ in DIFFICULTY_LEVELS:
                q = get_treasure_question(island_id=island["id"], difficulty=diff_id)
                self.assertIsNotNone(q)
                self.assertIn("prompt", q)
                self.assertIn("answer", q)
                self.assertIn("explanation", q)
                self.assertIn("hint", q)
                self.assertEqual(q["island_id"], island["id"])
                self.assertGreater(q["coin_reward"], 0)

    def test_treasure_hunt_page_view(self):
        """Ensure /games/treasure-hunt/ is hidden and redirects to landing page."""
        res = self.client.get("/games/treasure-hunt/")
        self.assertRedirects(res, reverse("game:index"))

        # Test without trailing slash
        res_no_slash = self.client.get("/games/treasure-hunt")
        self.assertRedirects(res_no_slash, reverse("game:index"))

    def test_api_treasure_question(self):
        """Ensure question API returns valid JSON structure."""
        res = self.client.get(reverse("game:api_treasure_question") + "?island=beach&difficulty=easy")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data["success"])
        self.assertEqual(data["question"]["island_id"], "beach")
        self.assertTrue(len(data["question"]["prompt"]) > 0)

    def test_api_treasure_answer(self):
        """Ensure answer checking API rewards coins and gems on correct answers."""
        # Correct answer
        res_correct = self.client.post(
            reverse("game:api_treasure_answer"),
            data=json.dumps({"answer": "10", "correct_answer": "10", "island": "beach"}),
            content_type="application/json"
        )
        self.assertEqual(res_correct.status_code, 200)
        data_c = res_correct.json()
        self.assertTrue(data_c["correct"])
        self.assertGreater(data_c["coins_earned"], 0)

        # Incorrect answer
        res_wrong = self.client.post(
            reverse("game:api_treasure_answer"),
            data=json.dumps({"answer": "99", "correct_answer": "10", "island": "beach"}),
            content_type="application/json"
        )
        self.assertEqual(res_wrong.status_code, 200)
        data_w = res_wrong.json()
        self.assertFalse(data_w["correct"])
        self.assertEqual(data_w["coins_earned"], 0)


class AnimalHabitatTests(TestCase):
    def setUp(self):
        self.client = Client()

    def test_animal_database_count(self):
        """Ensure at least 50 animals exist and 5 habitats exist."""
        from game.animal_engine import ANIMALS, HABITATS
        self.assertGreaterEqual(len(ANIMALS), 50)
        self.assertEqual(len(HABITATS), 5)

        habitat_ids = {h["id"] for h in HABITATS}
        self.assertEqual(habitat_ids, {"jungle", "ocean", "desert", "forest", "farm"})

        # Every habitat has at least 10 animals
        for hid in habitat_ids:
            count = sum(1 for a in ANIMALS if a["habitat"] == hid)
            self.assertGreaterEqual(count, 10, f"Habitat {hid} has fewer than 10 animals")

    def test_animal_habitat_view(self):
        """Ensure /games/animal-habitat/ is hidden and redirects to landing page."""
        res = self.client.get("/games/animal-habitat/")
        self.assertRedirects(res, reverse("game:index"))

        # Test without trailing slash
        res_no_slash = self.client.get("/games/animal-habitat")
        self.assertRedirects(res_no_slash, reverse("game:index"))

    def test_api_animal_habitat_data(self):
        """Ensure the data API returns all habitats and animals."""
        res = self.client.get(reverse("game:api_animal_habitat_data"))
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data["success"])
        self.assertEqual(len(data["habitats"]), 5)
        self.assertGreaterEqual(data["total_animals"], 50)

    def test_api_animal_habitat_random(self):
        """Ensure random animal API endpoint works."""
        res = self.client.get(reverse("game:api_animal_habitat_random"))
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data["success"])
        self.assertIn("name", data["animal"])
        self.assertIn("habitat", data["animal"])

    def test_api_animal_habitat_check_placement(self):
        """Ensure placement validation gives correct response, fact, and hint."""
        # Correct placement: Lion in jungle
        res_correct = self.client.post(
            reverse("game:api_animal_habitat_check"),
            data=json.dumps({"animal_id": "lion", "habitat_id": "jungle"}),
            content_type="application/json"
        )
        self.assertEqual(res_correct.status_code, 200)
        data_c = res_correct.json()
        self.assertTrue(data_c["correct"])
        self.assertEqual(data_c["animal"]["name"], "Lion")

        # Wrong placement: Lion in ocean
        res_wrong = self.client.post(
            reverse("game:api_animal_habitat_check"),
            data=json.dumps({"animal_id": "lion", "habitat_id": "ocean"}),
            content_type="application/json"
        )
        self.assertEqual(res_wrong.status_code, 200)
        data_w = res_wrong.json()
        self.assertFalse(data_w["correct"])
        self.assertTrue(len(data_w["hint"]) > 0)


class RobotMazeTests(TestCase):
    def setUp(self):
        self.client = Client()

    def test_robot_engine_worlds_and_levels(self):
        """Ensure all 5 worlds and 20 handcrafted levels are well-formed and valid."""
        from game.robot_engine import get_all_worlds, get_all_levels_flat
        worlds = get_all_worlds()
        self.assertEqual(len(worlds), 5)

        levels = get_all_levels_flat()
        self.assertEqual(len(levels), 20)

        world_ids = [w["id"] for w in worlds]
        self.assertEqual(world_ids, ["garden", "jungle", "ice", "space", "factory"])

        for lvl in levels:
            self.assertIn("start", lvl)
            self.assertIn("goal", lvl)
            self.assertIn("grid", lvl)
            self.assertIn("width", lvl)
            self.assertIn("height", lvl)
            self.assertEqual(len(lvl["grid"]), lvl["height"])
            self.assertEqual(len(lvl["grid"][0]), lvl["width"])

            # Check that start and goal are within bounds
            self.assertTrue(0 <= lvl["start"]["x"] < lvl["width"])
            self.assertTrue(0 <= lvl["start"]["y"] < lvl["height"])
            self.assertTrue(0 <= lvl["goal"]["x"] < lvl["width"])
            self.assertTrue(0 <= lvl["goal"]["y"] < lvl["height"])

    def test_robot_maze_view(self):
        """Ensure /games/robot-maze/ is hidden and redirects to landing page."""
        res = self.client.get("/games/robot-maze/")
        self.assertRedirects(res, reverse("game:index"))

        # Test without trailing slash
        res_no_slash = self.client.get("/games/robot-maze")
        self.assertRedirects(res_no_slash, reverse("game:index"))

    def test_api_robot_worlds(self):
        """Ensure worlds API returns all worlds, commands, skins, directions."""
        res = self.client.get(reverse("game:api_robot_worlds"))
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data["success"])
        self.assertEqual(len(data["worlds"]), 5)
        self.assertGreaterEqual(len(data["commands"]), 10)
        self.assertGreaterEqual(len(data["skins"]), 5)

    def test_api_robot_check_solution(self):
        """Ensure solution validation awards stars and coins."""
        # Completed level 1 within target blocks
        res = self.client.post(
            reverse("game:api_robot_check_solution"),
            data=json.dumps({
                "world_id": "garden",
                "level_id": 1,
                "reached_goal": True,
                "stars_collected": 0,
                "blocks_used": 2,
            }),
            content_type="application/json"
        )
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data["success"])
        self.assertTrue(data["completed"])
        self.assertGreaterEqual(data["stars"], 2)
        self.assertGreaterEqual(data["coins"], 50)


class MagicColoringStudioTests(TestCase):
    def setUp(self):
        self.client = Client()

    def test_coloring_engine_data(self):
        """Ensure categories, drawings, palettes, and tools are valid."""
        from game.coloring_engine import (
            CATEGORIES,
            COLOR_PALETTES,
            TOOLS,
            DRAWINGS,
            get_drawing,
            get_drawings_by_category,
        )

        self.assertEqual(len(CATEGORIES), 8)
        self.assertGreaterEqual(len(DRAWINGS), 15)
        self.assertIn("classic", COLOR_PALETTES)
        self.assertGreaterEqual(len(COLOR_PALETTES["classic"]), 12)
        self.assertGreaterEqual(len(TOOLS), 5)

        # Check drawing attributes
        for d in DRAWINGS:
            self.assertIn("id", d)
            self.assertIn("title", d)
            self.assertIn("category", d)
            self.assertIn("svg_content", d)
            self.assertIn("svg_viewbox", d)
            self.assertTrue(any(c["id"] == d["category"] for c in CATEGORIES))

        # Check helper functions
        elephant = get_drawing("baby_elephant")
        self.assertEqual(elephant["id"], "baby_elephant")

        animal_drawings = get_drawings_by_category("animals")
        self.assertGreaterEqual(len(animal_drawings), 3)

    def test_coloring_studio_view(self):
        """Ensure /games/coloring-studio/ returns HTTP 200 with the full studio UI."""
        res = self.client.get("/games/coloring-studio/")
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "Magic Coloring Studio")
        self.assertContains(res, "Paint Bucket")
        self.assertContains(res, "Paintbrush")
        self.assertContains(res, "Baby Elephant")

        # Test without trailing slash
        res_no_slash = self.client.get("/games/coloring-studio")
        self.assertEqual(res_no_slash.status_code, 200)

    def test_api_coloring_drawings(self):
        """Ensure /api/coloring/drawings/ returns JSON catalog."""
        res = self.client.get(reverse("game:api_coloring_drawings"))
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data["success"])
        self.assertEqual(len(data["categories"]), 8)
        self.assertGreaterEqual(len(data["drawings"]), 15)

    def test_index_contains_coloring_button_and_card(self):
        """Ensure home page includes the Magic Coloring Studio button and game card."""
        res = self.client.get(reverse("game:index"))
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "Magic Coloring Studio")
        self.assertContains(res, "/games/coloring-studio")


class MemoryMatchTests(TestCase):
    def setUp(self):
        self.client = Client()

    def test_memory_match_view(self):
        """Ensure /games/memory-match/ renders cleanly with core controls."""
        res = self.client.get("/games/memory-match/")
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "Memory Match")
        self.assertContains(res, "Flip, remember, match and win!")
        self.assertContains(res, "Daily Challenge")
        self.assertContains(res, "Share Result")

        res_no_slash = self.client.get("/games/memory-match")
        self.assertEqual(res_no_slash.status_code, 200)

    def test_index_contains_memory_match_card(self):
        """Ensure landing page links to Memory Match inside the Games section."""
        res = self.client.get(reverse("game:index"))
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "Memory Match")
        self.assertContains(res, "/games/memory-match")


class HigherOrLowerTests(TestCase):
    def setUp(self):
        self.client = Client()

    def test_higher_or_lower_view(self):
        """Ensure /games/higher-or-lower/ renders cleanly with core controls."""
        res = self.client.get("/games/higher-or-lower/")
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "Higher")
        self.assertContains(res, "Lower")
        self.assertContains(res, "Think Fast. Guess Smart. How Far Can You Go?")
        self.assertContains(res, "Daily Challenge")
        self.assertContains(res, "Share Score")

        res_no_slash = self.client.get("/games/higher-or-lower")
        self.assertEqual(res_no_slash.status_code, 200)

    def test_index_contains_higher_or_lower_card(self):
        """Ensure landing page links to Higher or Lower inside the Games section."""
        res = self.client.get(reverse("game:index"))
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "Higher or Lower")
        self.assertContains(res, "/games/higher-or-lower")


class WhackANumberTests(TestCase):
    def setUp(self):
        self.client = Client()

    def test_whack_a_number_view(self):
        """Ensure /games/whack-a-number/ renders cleanly with core controls."""
        res = self.client.get("/games/whack-a-number/")
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "Whack-a-")
        self.assertContains(res, "Spot It. Tap It. Smash Your High Score!")
        self.assertContains(res, "Classic")
        self.assertContains(res, "Challenge")
        self.assertContains(res, "Save Score Card")

        res_no_slash = self.client.get("/games/whack-a-number")
        self.assertEqual(res_no_slash.status_code, 200)

    def test_index_contains_whack_a_number_card(self):
        """Ensure landing page links to Whack-a-Number inside the Games section."""
        res = self.client.get(reverse("game:index"))
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "Whack-a-Number")
        self.assertContains(res, "/games/whack-a-number")


class WordScrambleTests(TestCase):
    def setUp(self):
        self.client = Client()

    def test_word_scramble_view(self):
        """Ensure /games/word-scramble/ renders cleanly with core controls."""
        res = self.client.get("/games/word-scramble/")
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "Word")
        self.assertContains(res, "Scramble")
        self.assertContains(res, "Unscramble Your Brain. Discover the Word!")
        self.assertContains(res, "Word of the Day")
        self.assertContains(res, "Daily 10 Words")
        self.assertContains(res, "Submit")

        res_no_slash = self.client.get("/games/word-scramble")
        self.assertEqual(res_no_slash.status_code, 200)

    def test_index_contains_word_scramble_card(self):
        """Ensure landing page links to Word Scramble inside the Games section."""
        res = self.client.get(reverse("game:index"))
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "Word Scramble")
        self.assertContains(res, "/games/word-scramble")


class LittleLearnersTests(TestCase):
    def setUp(self):
        self.client = Client()

    def test_little_learners_view(self):
        """Ensure /little-learners/ renders cleanly with safe local-only setup."""
        res = self.client.get("/little-learners/")
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "Little Learners")
        self.assertContains(res, "Ages 2–5")
        self.assertContains(res, "For Grown-Ups")
        self.assertContains(res, "Parent Controls")
        self.assertContains(res, "little_learners_data.js")
        self.assertContains(res, "little_learners_audio_map.js")
        self.assertContains(res, "little_learners_audio.js")
        self.assertContains(res, "little_learners.js")
        self.assertContains(res, "data-audio-base=")
        # Child safety: no external third-party URLs, ads, or tracking inside the page
        content = res.content.decode("utf-8").replace("https://kiddoplay.in", "").replace("https://schema.org", "")
        self.assertNotIn("http://", content)
        self.assertNotIn("https://", content)

        # Also works without trailing slash
        res_no_slash = self.client.get("/little-learners")
        self.assertEqual(res_no_slash.status_code, 200)

    def test_index_contains_little_learners_card(self):
        """Ensure homepage links to Little Learners with the requested subtitle."""
        res = self.client.get(reverse("game:index"))
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "Little Learners")
        self.assertContains(res, "Fun Learning for Ages 2–5")
        self.assertContains(res, "/little-learners/")


class JuniorLearnersTests(TestCase):
    def setUp(self):
        self.client = Client()

    def test_junior_learners_view(self):
        """Ensure /junior-learners/ renders cleanly with safe local-only setup."""
        res = self.client.get("/junior-learners/")
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "Junior Learners")
        self.assertContains(res, "Ages 6–9")
        self.assertContains(res, "10 Playable Games")
        self.assertContains(res, "6 Learning Categories")
        self.assertContains(res, "junior_learners_audio.js")
        self.assertContains(res, "junior_learners_data.js")
        self.assertContains(res, "junior_learners.js")
        # Child safety: no external third-party URLs, ads, or tracking inside the page
        content = res.content.decode("utf-8").replace("https://kiddoplay.in", "").replace("https://schema.org", "")
        self.assertNotIn("http://", content)
        self.assertNotIn("https://", content)

        # Also works without trailing slash
        res_no_slash = self.client.get("/junior-learners")
        self.assertEqual(res_no_slash.status_code, 200)

    def test_index_contains_junior_learners_card_and_hero_button(self):
        """Ensure homepage links to Junior Learners with the requested subtitle."""
        res = self.client.get(reverse("game:index"))
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "Junior Learners")
        self.assertContains(res, "Think, Learn &amp; Play – Ages 6–9")
        self.assertContains(res, "/junior-learners/")
        self.assertContains(res, "heroJuniorLearnersBtn")


class SmartLearnersTests(TestCase):
    def setUp(self):
        self.client = Client()

    def test_smart_learners_view(self):
        """Ensure /smart-learners/ renders cleanly with safe local-only setup."""
        res = self.client.get("/smart-learners/")
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "Smart Learners")
        self.assertContains(res, "Ages 9–12")
        self.assertContains(res, "12 Interactive Games")
        self.assertContains(res, "6 Learning Categories")
        self.assertContains(res, "smart_learners_audio.js")
        self.assertContains(res, "smart_learners_data.js")
        self.assertContains(res, "smart_learners.js")
        # Child safety: no external third-party URLs, ads, or tracking inside the page
        content = res.content.decode("utf-8").replace("https://kiddoplay.in", "").replace("https://schema.org", "")
        self.assertNotIn("http://", content)
        self.assertNotIn("https://", content)

        # Also works without trailing slash
        res_no_slash = self.client.get("/smart-learners")
        self.assertEqual(res_no_slash.status_code, 200)

    def test_index_contains_smart_learners_card_and_hero_button(self):
        """Ensure homepage links to Smart Learners with the requested subtitle."""
        res = self.client.get(reverse("game:index"))
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "Smart Learners")
        self.assertContains(res, "Think Bigger. Solve Smarter. Learn More.")
        self.assertContains(res, "/smart-learners/")
        self.assertContains(res, "heroSmartLearnersBtn")


class VictoryPunchTests(TestCase):
    def setUp(self):
        self.client = Client()
        self.room = GameRoom.objects.create(
            room_code="PUNCH1",
            name="Victory Punch Room",
            mode="classroom_battle",
            category="addition",
            difficulty="easy",
        )

    def test_smartboard_includes_victory_punch_assets(self):
        res = self.client.get(reverse("game:smartboard", args=[self.room.room_code]))
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "victory_punch.css")
        self.assertContains(res, "victory_punch.js")

    def test_missing_letters_includes_victory_punch_assets(self):
        res = self.client.get("/games/missing-letters/")
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "victory_punch.css")
        self.assertContains(res, "victory_punch.js")

    def test_index_does_not_include_victory_punch_demo_bar(self):
        res = self.client.get(reverse("game:index"))
        self.assertEqual(res.status_code, 200)
        self.assertNotContains(res, "demoRedWinBtn")
        self.assertNotContains(res, "demoBlueWinBtn")
        self.assertNotContains(res, "demoTieBtn")


class GkTeamBattleTests(TestCase):
    def setUp(self):
        self.client = Client()

    def test_gk_team_battle_view(self):
        res = self.client.get("/games/gk-team-battle/")
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "GK Team Battle")
        self.assertContains(res, "Quick Match")
        self.assertContains(res, "Standard Match")
        self.assertContains(res, "Grand Challenge")
        self.assertContains(res, "victory_punch.css")
        self.assertContains(res, "victory_punch.js")
        self.assertContains(res, "gk_team_battle_data.js")
        self.assertContains(res, "gk_team_battle.js")
        content = res.content.decode("utf-8").replace("https://kiddoplay.in", "").replace("https://schema.org", "")
        self.assertNotIn("http://", content)
        self.assertNotIn("https://", content)

        # Also works without trailing slash
        res_no_slash = self.client.get("/games/gk-team-battle")
        self.assertEqual(res_no_slash.status_code, 200)

    def test_index_contains_gk_team_battle_card(self):
        res = self.client.get(reverse("game:index"))
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "GK Team Battle")
        self.assertContains(res, "/games/gk-team-battle/")

    def test_index_contains_footer_sections(self):
        res = self.client.get(reverse("game:index"))
        self.assertEqual(res.status_code, 200)
        # Four-column footer headings
        self.assertContains(res, "Explore Games")
        self.assertContains(res, "Learning by Age")
        self.assertContains(res, "Company &amp; Support")
        # Column 1
        self.assertContains(res, "Play. Learn. Grow.")
        self.assertContains(res, "Making learning fun through interactive educational games for curious young minds.")
        self.assertContains(res, "KiddoPlay.in")
        # Column 2 & 3 links
        for label in [
            "All Games",
            "Maths Games",
            "Math Tables (1–20)",
            "English Games",
            "Memory Games",
            "Brain Games",
            "General Knowledge",
            "Multiplayer Games",
            "Ages 2–5",
            "Ages 6–9",
            "Ages 9–12",
            "Parents &amp; Teachers",
        ]:
            self.assertContains(res, label)
        # Column 4 links
        for label in [
            "About Us",
            "Contact Us",
            "FAQs",
            "Child Safety",
            "Privacy Policy",
            "Terms &amp; Conditions",
            "Cookie Policy",
        ]:
            self.assertContains(res, label)
        # Bottom bar
        self.assertContains(res, "KiddoPlay.in. All rights reserved.")
        self.assertContains(res, "Made with")
        self.assertContains(res, "for curious young minds.")


class TableWorldTests(TestCase):
    def setUp(self):
        self.client = Client()

    def test_table_world_view_and_zero_external_links(self):
        res = self.client.get(reverse("game:table_world"))
        self.assertEqual(res.status_code, 200)
        for text in [
            "Table World",
            "Don’t Just Memorize. Play, Sing and Remember!",
            "Learn Tables",
            "Sing Along",
            "Play &amp; Practice",
            "Table Staircase",
            "Magical Table Train",
            "Memory Magic",
            "Build Your Table",
            "Achievement Poster",
            "Table Boss Challenge",
            "My Table World Passport",
            "हिन्दी (Hindi)",
            "table_world_data.js",
            "table_world_audio.js",
            "table_world.js",
            "table_world.css",
            "https://kiddoplay.in/table-world/",
        ]:
            self.assertContains(res, text)

        # Zero external third-party URLs inside Table World page
        content = res.content.decode("utf-8").replace("https://kiddoplay.in", "").replace("https://schema.org", "")
        self.assertNotIn("http://", content)
        self.assertNotIn("https://", content)

        # Also works without trailing slash
        res_no_slash = self.client.get("/table-world")
        self.assertEqual(res_no_slash.status_code, 200)

    def test_table_world_homepage_card_and_sitemap(self):
        home = self.client.get(reverse("game:index"))
        self.assertEqual(home.status_code, 200)
        self.assertContains(home, "card_table_world")
        self.assertContains(home, "heroTableWorldBtn")
        self.assertContains(home, "Table World")
        self.assertContains(home, "Learn Tables")
        self.assertContains(home, "Sing Along")
        self.assertContains(home, "Play &amp; Practice")
        self.assertContains(home, "/table-world/?mode=learn")
        self.assertContains(home, "/table-world/?mode=sing")
        self.assertContains(home, "/table-world/?mode=practice")

        sm = self.client.get(reverse("game:sitemap_xml"))
        self.assertContains(sm, "https://kiddoplay.in/table-world/")

    def test_table_world_dataset_has_20_worlds(self):
        from pathlib import Path
        data_file = Path("game/static/js/table_world_data.js").read_text(encoding="utf-8")
        for expected in [
            "Twin Island",
            "Dinosaur Jungle",
            "Magical Train",
            "Candy Kingdom",
            "Ocean Adventure",
            "Space Galaxy",
            "Animal Safari",
            "Treasure Island",
            "Robot City",
            "Champion Citadel",
        ]:
            self.assertIn(expected, data_file)
        for num in range(1, 21):
            self.assertIn(f"num: {num},", data_file)


class KiddoPlayBrandingAndSeoTests(TestCase):
    def setUp(self):
        self.client = Client()

    def test_info_and_legal_pages(self):
        from datetime import date
        current_year = str(date.today().year)
        pages = [
            ("game:about", "/about/", "About KiddoPlay", "Our Mission", False),
            ("game:terms", "/terms/", "Terms and Conditions", "Limitation of Liability", True),
            ("game:privacy", "/privacy/", "Privacy Policy", "Third-Party Services", True),
            ("game:contact", "/contact/", "Contact Us", "Game Suggestions", False),
            ("game:parents", "/parents/", "Parents &amp; Teachers", "Responsible Screen-Time Guidance", False),
            ("game:faq", "/faq/", "Frequently Asked Questions", "Is KiddoPlay free?", False),
            ("game:child_safety", "/child-safety/", "Child Safety", "Responsible Gaming Habits", True),
            ("game:cookies", "/cookies/", "Cookie Policy", "Local Browser Storage", True),
        ]
        seen_titles = set()
        seen_descriptions = set()
        for route_name, path, heading, key_phrase, needs_review_notice in pages:
            res = self.client.get(reverse(route_name))
            self.assertEqual(res.status_code, 200, f"{route_name} returned {res.status_code}")
            self.assertContains(res, heading)
            self.assertContains(res, key_phrase)
            self.assertContains(res, f'<link rel="canonical" href="https://kiddoplay.in{path}">')
            self.assertContains(res, "Play. Learn. Grow.")
            self.assertContains(res, f"© {current_year} KiddoPlay.in. All rights reserved.")
            self.assertContains(res, "for curious young minds.")
            if needs_review_notice:
                self.assertContains(res, "Owner Review")
            # Ensure no trailing-slash-free 404
            res_no_slash = self.client.get(path.rstrip("/"))
            self.assertEqual(res_no_slash.status_code, 200)
            # Verify unique <title> and meta description
            html = res.content.decode("utf-8")
            import re
            t_match = re.search(r"<title>(.*?)</title>", html, re.S)
            d_match = re.search(r'<meta name="description" content="(.*?)"', html, re.S)
            self.assertIsNotNone(t_match)
            self.assertIsNotNone(d_match)
            self.assertNotIn(t_match.group(1), seen_titles)
            self.assertNotIn(d_match.group(1), seen_descriptions)
            seen_titles.add(t_match.group(1))
            seen_descriptions.add(d_match.group(1))

    def test_contact_page_has_no_fake_email_or_broken_form(self):
        res = self.client.get(reverse("game:contact"))
        self.assertEqual(res.status_code, 200)
        self.assertNotContains(res, "mailto:")
        self.assertNotContains(res, "<form")
        self.assertNotContains(res, "@kiddoplay.in")

    def test_faq_accordion_structure(self):
        res = self.client.get(reverse("game:faq"))
        self.assertEqual(res.status_code, 200)
        for q in [
            "What is KiddoPlay?",
            "Is KiddoPlay free?",
            "Which age groups can play?",
            "Do children need an account?",
            "Can I play on mobile?",
            "Can teachers use KiddoPlay in classrooms?",
            "How can I report a problem?",
        ]:
            self.assertContains(res, q)
        self.assertContains(res, "aria-expanded=")
        self.assertContains(res, "FAQPage")

    def test_all_footer_links_resolve(self):
        footer_urls = [
            reverse("game:index"),
            reverse("game:practice"),
            reverse("game:missing_letters"),
            reverse("game:junior_learners"),
            reverse("game:memory_match"),
            reverse("game:gk_team_battle"),
            reverse("game:little_learners"),
            reverse("game:smart_learners"),
            reverse("game:parents"),
            reverse("game:about"),
            reverse("game:contact"),
            reverse("game:faq"),
            reverse("game:child_safety"),
            reverse("game:privacy"),
            reverse("game:terms"),
            reverse("game:cookies"),
        ]
        for url in footer_urls:
            res = self.client.get(url)
            self.assertEqual(res.status_code, 200, f"Footer link {url} failed with {res.status_code}")

    def test_teacher_panel_uses_four_column_footer(self):
        res = self.client.get(reverse("game:teacher"))
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, "Explore Games")
        self.assertContains(res, "Learning by Age")
        self.assertContains(res, "Company &amp; Support")
        self.assertContains(res, "Cookie Policy")

    def test_sitemap_robots_and_manifest(self):
        sm = self.client.get(reverse("game:sitemap_xml"))
        self.assertEqual(sm.status_code, 200)
        self.assertIn("application/xml", sm["Content-Type"])
        for path in [
            "/",
            "/little-learners/",
            "/junior-learners/",
            "/smart-learners/",
            "/about/",
            "/terms/",
            "/privacy/",
            "/contact/",
            "/parents/",
            "/faq/",
            "/child-safety/",
            "/cookies/",
        ]:
            self.assertContains(sm, f"https://kiddoplay.in{path}")

        rb = self.client.get(reverse("game:robots_txt"))
        self.assertEqual(rb.status_code, 200)
        self.assertContains(rb, "Sitemap: https://kiddoplay.in/sitemap.xml")

        mf = self.client.get(reverse("game:manifest_webmanifest"))
        self.assertEqual(mf.status_code, 200)
        data = json.loads(mf.content.decode("utf-8"))
        self.assertEqual(data["short_name"], "KiddoPlay")
        self.assertIn("KiddoPlay", data["name"])

    def test_shareable_games_include_kiddoplay_branding(self):
        for path in [
            "/games/memory-match/",
            "/games/higher-or-lower/",
            "/games/whack-a-number/",
            "/games/word-scramble/",
        ]:
            res = self.client.get(path)
            self.assertEqual(res.status_code, 200)
            self.assertContains(res, "KiddoPlay")
            self.assertContains(res, "KiddoPlay.in")
            self.assertContains(res, f"https://kiddoplay.in{path}")
            self.assertContains(res, "kiddoplay-favicon.svg")

    def test_responsive_viewport_and_accessibility_zoom(self):
        """Ensure all key pages allow accessibility zoom, set viewport-fit=cover, and load responsive assets."""
        for path in [
            "/",
            "/table-world/",
            "/little-learners/",
            "/junior-learners/",
            "/smart-learners/",
            "/games/gk-team-battle/",
            "/games/missing-letters/",
            "/games/coloring-studio/",
            "/games/memory-match/",
            "/games/higher-or-lower/",
            "/games/whack-a-number/",
            "/games/word-scramble/",
            "/games/coin-collector/",
            "/games/pizza-fractions/",
            "/games/number-catcher/",
            "/practice/",
            "/teacher/",
            "/join/",
            "/about/",
            "/faq/",
            "/parents/",
            "/contact/",
            "/privacy/",
            "/terms/",
            "/child-safety/",
            "/cookies/",
        ]:
            res = self.client.get(path)
            self.assertEqual(res.status_code, 200, f"{path} failed")
            self.assertContains(res, "viewport-fit=cover", msg_prefix=f"{path}: ")
            self.assertNotContains(res, "user-scalable=no", msg_prefix=f"{path}: ")
            self.assertNotContains(res, "maximum-scale=1.0", msg_prefix=f"{path}: ")

        # Verify homepage hamburger menu, search/filter bar, and collapsible mobile footer hooks
        home = self.client.get("/")
        self.assertContains(home, "data-kp-nav-toggle")
        self.assertContains(home, "kpGameSearch")
        self.assertContains(home, "data-kp-cat=")
        self.assertContains(home, "responsive.css")
        self.assertContains(home, "responsive_nav.js")
        self.assertContains(home, "kp-footer-toggle")


class KiddoPlaySeoSystemTests(TestCase):
    def setUp(self):
        self.client = Client()

    def test_centralized_game_seo_uniqueness(self):
        from game.seo import GAMES_SEO, get_game_seo
        titles, descs, paths = set(), set(), set()
        for g in GAMES_SEO:
            enriched = get_game_seo(g["id"])
            self.assertNotIn(enriched["seo_title"], titles, f"Duplicate title: {g['id']}")
            self.assertNotIn(enriched["meta_description"], descs, f"Duplicate desc: {g['id']}")
            self.assertNotIn(enriched["canonical_url"], paths, f"Duplicate canonical: {g['id']}")
            titles.add(enriched["seo_title"])
            descs.add(enriched["meta_description"])
            paths.add(enriched["canonical_url"])
            res = self.client.get(enriched["url_path"])
            self.assertEqual(res.status_code, 200, f"{enriched['url_path']} failed")
            self.assertContains(res, "application/ld+json")

    def test_math_tables_hub_and_all_20_pages(self):
        hub = self.client.get(reverse("game:math_tables_hub"))
        self.assertEqual(hub.status_code, 200)
        self.assertContains(hub, "Multiplication Tables 1 to 20")
        self.assertContains(hub, "https://kiddoplay.in/math-tables/")
        self.assertContains(hub, "ItemList")

        seen_titles = set()
        for n in range(1, 21):
            res = self.client.get(reverse("game:math_table_detail", args=[n]))
            self.assertEqual(res.status_code, 200)
            expected_title = f"Table of {n} – Learn and Practice {n} Times Table | KiddoPlay"
            self.assertNotIn(expected_title, seen_titles)
            seen_titles.add(expected_title)
            self.assertContains(res, expected_title)
            self.assertContains(res, f"Multiplication Table of {n}")
            self.assertContains(res, f"https://kiddoplay.in/math-tables/{n}/")
            self.assertContains(res, "LearningResource")
            self.assertContains(res, "FAQPage")

        # Out-of-range returns 404
        self.assertEqual(self.client.get("/math-tables/0/").status_code, 404)
        self.assertEqual(self.client.get("/math-tables/21/").status_code, 404)

    def test_educational_category_pages(self):
        from game.seo import CATEGORIES_SEO
        for slug, cat in CATEGORIES_SEO.items():
            res = self.client.get(cat["url_path"])
            self.assertEqual(res.status_code, 200, f"Category {slug} failed")
            self.assertContains(res, cat["h1"])
            self.assertContains(res, f"https://kiddoplay.in{cat['url_path']}")
            self.assertContains(res, "ItemList")
            self.assertContains(res, "BreadcrumbList")

    def test_sitemap_contains_seo_pages_and_excludes_hidden(self):
        sm = self.client.get(reverse("game:sitemap_xml"))
        self.assertEqual(sm.status_code, 200)
        for path in [
            "/educational-games/",
            "/math-games/",
            "/english-games/",
            "/memory-games/",
            "/brain-games/",
            "/general-knowledge-games/",
            "/multiplayer-games/",
            "/learning-games/",
            "/math-tables/",
            "/math-tables/1/",
            "/math-tables/7/",
            "/math-tables/20/",
        ]:
            self.assertContains(sm, f"https://kiddoplay.in{path}")
        # Hidden/redirected routes must NOT appear in sitemap
        for hidden in ["/games/treasure-hunt/", "/games/animal-habitat/", "/games/robot-maze/"]:
            self.assertNotContains(sm, hidden)

    def test_vercel_production_readiness(self):
        from pathlib import Path

        vj = json.loads(Path("vercel.json").read_text(encoding="utf-8"))
        self.assertEqual(vj.get("buildCommand"), ".venv/bin/python build_static.py")
        self.assertEqual(vj.get("outputDirectory"), "dist")
        self.assertTrue(vj.get("trailingSlash"))
        self.assertTrue(any(r.get("destination") == "https://kiddoplay.in/:path*" for r in vj.get("redirects", [])))
        self.assertTrue(any("X-Robots-Tag" in str(h.get("headers", [])) for h in vj.get("headers", [])))

        # Verify static build output exists and contains core pages/files
        dist = Path("dist")
        if dist.exists():
            for rel in [
                "index.html",
                "404.html",
                "sitemap.xml",
                "robots.txt",
                "manifest.webmanifest",
                "table-world/index.html",
                "math-tables/index.html",
                "math-tables/7/index.html",
                "educational-games/index.html",
                "smartboard/index.html",
                "static/js/math_engine_local.js",
                "static/js/spelling_data_local.js",
            ]:
                self.assertTrue((dist / rel).exists(), f"Missing dist/{rel}")

        # Verify static smartboard arena works via Django route too
        sb = self.client.get("/smartboard/?mode=classroom_battle&category=addition&difficulty=easy")
        self.assertEqual(sb.status_code, 200)
        self.assertContains(sb, "math_engine_local.js")
        self.assertContains(sb, "isLocalStatic = true")

        # Preview deployment host must block indexing
        rb_prev = self.client.get("/robots.txt", HTTP_HOST="kiddoplay-preview.vercel.app")
        self.assertEqual(rb_prev.status_code, 200)
        self.assertContains(rb_prev, "Disallow: /")
        self.assertIn("noindex", rb_prev.get("X-Robots-Tag", ""))

        # Production host allows crawling and points to sitemap
        rb_prod = self.client.get("/robots.txt", HTTP_HOST="kiddoplay.in")
        self.assertEqual(rb_prod.status_code, 200)
        self.assertContains(rb_prod, "Sitemap: https://kiddoplay.in/sitemap.xml")
        self.assertNotIn("X-Robots-Tag", rb_prod)

        # Custom 404 renders friendly KiddoPlay page
        with self.settings(DEBUG=False, SECURE_SSL_REDIRECT=False):
            r404 = self.client.get("/nonexistent-page-check/")
            self.assertEqual(r404.status_code, 404)
            self.assertContains(r404, "Oops! This page wandered off!", status_code=404)





