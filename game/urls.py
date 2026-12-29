from django.urls import path
from game import views

app_name = "game"

urlpatterns = [
    path("", views.index, name="index"),
    path("smartboard/", views.smartboard_static_view, name="smartboard_static"),
    path("smartboard", views.smartboard_static_view),
    path("smartboard/<str:room_code>/", views.smartboard_view, name="smartboard"),
    path("join/", views.join_view, name="join_default"),
    path("join/<str:room_code>/", views.join_view, name="join"),
    path("teacher/", views.teacher_dashboard, name="teacher"),
    path("practice/", views.practice_view, name="practice"),
    
    # Dedicated Missing Letters – Spelling Race Game
    path("games/missing-letters/", views.missing_letters_view, name="missing_letters"),
    path("games/missing-letters", views.missing_letters_view),
    path("api/spelling/round/", views.api_spelling_round, name="api_spelling_round"),

    # Treasure Hunt – Maths Edition
    path("games/treasure-hunt/", views.treasure_hunt_view, name="treasure_hunt"),
    path("games/treasure-hunt", views.treasure_hunt_view),
    path("api/treasure/question/", views.api_treasure_question, name="api_treasure_question"),
    path("api/treasure/answer/", views.api_treasure_answer, name="api_treasure_answer"),

    # Animal Habitat Adventure
    path("games/animal-habitat/", views.animal_habitat_view, name="animal_habitat"),
    path("games/animal-habitat", views.animal_habitat_view),
    path("api/animal-habitat/data/", views.api_animal_habitat_data, name="api_animal_habitat_data"),
    path("api/animal-habitat/random/", views.api_animal_habitat_random, name="api_animal_habitat_random"),
    path("api/animal-habitat/check/", views.api_animal_habitat_check, name="api_animal_habitat_check"),

    # Robot Maze – Coding & Logical Thinking
    path("games/robot-maze/", views.robot_maze_view, name="robot_maze"),
    path("games/robot-maze", views.robot_maze_view),
    path("api/robot/worlds/", views.api_robot_worlds, name="api_robot_worlds"),
    path("api/robot/check/", views.api_robot_check_solution, name="api_robot_check_solution"),

    # Magic Coloring Studio – Kids Painting & Coloring Game
    path("games/coloring-studio/", views.coloring_studio_view, name="coloring_studio"),
    path("games/coloring-studio", views.coloring_studio_view),
    path("api/coloring/drawings/", views.api_coloring_drawings, name="api_coloring_drawings"),

    # Memory Match – Card-Flipping Memory Game
    path("games/memory-match/", views.memory_match_view, name="memory_match"),
    path("games/memory-match", views.memory_match_view),

    # Higher or Lower – Number Prediction Game
    path("games/higher-or-lower/", views.higher_or_lower_view, name="higher_or_lower"),
    path("games/higher-or-lower", views.higher_or_lower_view),

    # Whack-a-Number – Arcade Reflex Game
    path("games/whack-a-number/", views.whack_a_number_view, name="whack_a_number"),
    path("games/whack-a-number", views.whack_a_number_view),

    # Word Scramble – Vocabulary Puzzle Game
    path("games/word-scramble/", views.word_scramble_view, name="word_scramble"),
    path("games/word-scramble", views.word_scramble_view),

    # Pet Doctor – Cute Animal Care Game
    path("games/pet-doctor/", views.pet_doctor_view, name="pet_doctor"),
    path("games/pet-doctor", views.pet_doctor_view),

    # Coin Collector – Kids Money Arcade Game
    path("games/coin-collector/", views.coin_collector_view, name="coin_collector"),
    path("games/coin-collector", views.coin_collector_view),

    # Pizza Fractions – Cute Cartoon Fraction Game
    path("games/pizza-fractions/", views.pizza_fractions_view, name="pizza_fractions"),
    path("games/pizza-fractions", views.pizza_fractions_view),

    # Number Catcher – Arcade Falling-Bubble Maths Game
    path("games/number-catcher/", views.number_catcher_view, name="number_catcher"),
    path("games/number-catcher", views.number_catcher_view),

    # Little Learners (Ages 2–5) – Early Learning Hub
    path("little-learners/", views.little_learners_view, name="little_learners"),
    path("little-learners", views.little_learners_view),

    # Junior Learners (Ages 6–9) – Interactive Learning Games Hub
    path("junior-learners/", views.junior_learners_view, name="junior_learners"),
    path("junior-learners", views.junior_learners_view),

    # Smart Learners (Ages 9–12) – Advanced Learning & Brain Games Hub
    path("smart-learners/", views.smart_learners_view, name="smart_learners"),
    path("smart-learners", views.smart_learners_view),

    # GK Team Battle – Two-Team General Knowledge Challenge (Ages 2–12)
    path("games/gk-team-battle/", views.gk_team_battle_view, name="gk_team_battle"),
    path("games/gk-team-battle", views.gk_team_battle_view),

    # Table World – Interactive Multiplication Tables (Ages 5–12)
    path("table-world/", views.table_world_view, name="table_world"),
    path("table-world", views.table_world_view),

    # Multiplication Tables SEO Hub & Individual Pages (1–20)
    path("math-tables/", views.math_tables_hub_view, name="math_tables_hub"),
    path("math-tables", views.math_tables_hub_view),
    path("math-tables/<int:table_num>/", views.math_table_detail_view, name="math_table_detail"),
    path("math-tables/<int:table_num>", views.math_table_detail_view),

    # Educational Category & Age-Roadmap SEO Landing Pages
    path("educational-games/", views.category_page_view, {"slug": "educational-games"}, name="cat_educational"),
    path("educational-games", views.category_page_view, {"slug": "educational-games"}),
    path("math-games/", views.category_page_view, {"slug": "math-games"}, name="cat_math"),
    path("math-games", views.category_page_view, {"slug": "math-games"}),
    path("english-games/", views.category_page_view, {"slug": "english-games"}, name="cat_english"),
    path("english-games", views.category_page_view, {"slug": "english-games"}),
    path("memory-games/", views.category_page_view, {"slug": "memory-games"}, name="cat_memory"),
    path("memory-games", views.category_page_view, {"slug": "memory-games"}),
    path("brain-games/", views.category_page_view, {"slug": "brain-games"}, name="cat_brain"),
    path("brain-games", views.category_page_view, {"slug": "brain-games"}),
    path("general-knowledge-games/", views.category_page_view, {"slug": "general-knowledge-games"}, name="cat_gk"),
    path("general-knowledge-games", views.category_page_view, {"slug": "general-knowledge-games"}),
    path("multiplayer-games/", views.category_page_view, {"slug": "multiplayer-games"}, name="cat_multiplayer"),
    path("multiplayer-games", views.category_page_view, {"slug": "multiplayer-games"}),
    path("learning-games/", views.category_page_view, {"slug": "learning-games"}, name="cat_learning"),
    path("learning-games", views.category_page_view, {"slug": "learning-games"}),

    # Info, Legal, Support & SEO Pages
    path("about/", views.about_view, name="about"),
    path("about", views.about_view),
    path("contact/", views.contact_view, name="contact"),
    path("contact", views.contact_view),
    path("privacy/", views.privacy_view, name="privacy"),
    path("privacy", views.privacy_view),
    path("terms/", views.terms_view, name="terms"),
    path("terms", views.terms_view),
    path("parents/", views.parents_view, name="parents"),
    path("parents", views.parents_view),
    path("faq/", views.faq_view, name="faq"),
    path("faq", views.faq_view),
    path("child-safety/", views.child_safety_view, name="child_safety"),
    path("child-safety", views.child_safety_view),
    path("cookies/", views.cookies_view, name="cookies"),
    path("cookies", views.cookies_view),
    path("sitemap.xml", views.sitemap_xml, name="sitemap_xml"),
    path("robots.txt", views.robots_txt, name="robots_txt"),
    path("manifest.webmanifest", views.manifest_webmanifest, name="manifest_webmanifest"),
    
    # API Endpoints
    path("api/rooms/create/", views.api_create_room, name="api_create_room"),
    path("api/rooms/<str:room_code>/status/", views.api_room_status, name="api_room_status"),
    path("api/rooms/<str:room_code>/submit/", views.api_submit_answer, name="api_submit_answer"),
    path("api/rooms/<str:room_code>/timeout/", views.api_turn_timeout, name="api_turn_timeout"),
    path("api/rooms/<str:room_code>/update_settings/", views.api_update_room_difficulty, name="api_update_room_difficulty"),
    path("api/questions/random/", views.api_get_question, name="api_get_question"),
    path("api/questions/check/", views.api_check_answer, name="api_check_answer"),
]
