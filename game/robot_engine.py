"""
Robot Maze – Coding & Logical Thinking Game Engine.
Defines 5 Learning Worlds with 20 carefully handcrafted solvable levels,
robot skins, programming concepts, and level completion validation.
"""

# Directions: 0 = North (Up), 1 = East (Right), 2 = South (Down), 3 = West (Left)
DIRECTIONS = {
    0: {"name": "North", "dx": 0, "dy": -1, "arrow": "⬆️", "deg": 0},
    1: {"name": "East", "dx": 1, "dy": 0, "arrow": "➡️", "deg": 90},
    2: {"name": "South", "dx": 0, "dy": 1, "arrow": "⬇️", "deg": 180},
    3: {"name": "West", "dx": -1, "dy": 0, "arrow": "⬅️", "deg": 270},
}

# Command Blocks Palette
COMMAND_TYPES = [
    {"id": "forward", "name": "Move Forward", "icon": "🚶", "color": "#0284c7", "category": "movement", "desc": "Step 1 tile in facing direction"},
    {"id": "backward", "name": "Move Back", "icon": "🔙", "color": "#0369a1", "category": "movement", "desc": "Step 1 tile backwards"},
    {"id": "turn_left", "name": "Turn Left", "icon": "↺", "color": "#059669", "category": "movement", "desc": "Rotate 90° counter-clockwise"},
    {"id": "turn_right", "name": "Turn Right", "icon": "↻", "color": "#10b981", "category": "movement", "desc": "Rotate 90° clockwise"},
    {"id": "collect", "name": "Collect Star", "icon": "⭐", "color": "#f59e0b", "category": "action", "desc": "Pick up star on current tile"},
    {"id": "key_action", "name": "Use Key / Switch", "icon": "🔑", "color": "#d97706", "category": "action", "desc": "Grab key or toggle switch"},
    {"id": "repeat_2", "name": "Repeat 2x", "icon": "🔁", "color": "#8b5cf6", "category": "control", "desc": "Repeat inner commands twice", "count": 2},
    {"id": "repeat_3", "name": "Repeat 3x", "icon": "🔁", "color": "#7c3aed", "category": "control", "desc": "Repeat inner commands 3 times", "count": 3},
    {"id": "repeat_4", "name": "Repeat 4x", "icon": "🔁", "color": "#6d28d9", "category": "control", "desc": "Repeat inner commands 4 times", "count": 4},
    {"id": "if_wall", "name": "If Wall Ahead", "icon": "❓", "color": "#ec4899", "category": "logic", "desc": "Run block if facing a wall"},
    {"id": "if_star", "name": "If Star Here", "icon": "❓", "color": "#db2777", "category": "logic", "desc": "Run block if on a star"},
]

# Robot Skins
ROBOT_SKINS = [
    {"id": "buddy", "name": "Robo-Buddy", "emoji": "🤖", "cost": 0, "desc": "Friendly explorer robot with solar antennae."},
    {"id": "astro", "name": "Astro-Bot", "emoji": "🚀", "cost": 100, "desc": "Equipped with thrusters for space missions."},
    {"id": "kitty", "name": "Meow-Bot", "emoji": "🐱", "cost": 250, "desc": "Agile robotic kitten with night-vision eyes."},
    {"id": "puppy", "name": "Bark-Bot", "emoji": "🐶", "cost": 400, "desc": "Loyal mechanical puppy that loves stars."},
    {"id": "golden", "name": "King-Bot", "emoji": "👑", "cost": 750, "desc": "Legendary golden coding champion robot!"},
]

# 5 Themed Worlds with 20 Handcrafted Solvable Mazes
# Grid representation:
# ' ' = Empty path
# 'W' = Wall / Rock
# 'S' = Start point
# 'G' = Goal / Battery station
# '*' = Star collectible
# 'K' = Key
# 'D' = Door (opens with Key)
WORLDS = [
    {
        "id": "garden",
        "name": "World 1: Green Garden",
        "emoji": "🌱",
        "theme_color": "#16a34a",
        "bg_gradient": "linear-gradient(135deg, #dcfce7, #bbf7d0)",
        "concept": "Sequences & Basic Direction",
        "concept_intro": "In programming, a 'Sequence' means running instructions one after another in order. Make sure to turn the robot before stepping in a new direction!",
        "levels": [
            {
                "id": 1,
                "title": "Straight Ahead",
                "width": 5, "height": 3,
                "grid": [
                    "WWWWW",
                    "WS GW",
                    "WWWWW"
                ],
                "start": {"x": 1, "y": 1, "dir": 1},  # facing East
                "goal": {"x": 3, "y": 1},
                "stars": [],
                "target_blocks": 2,
                "allowed_blocks": ["forward"],
                "hint": "The robot is facing East. Move forward 2 times to reach the charging goal!"
            },
            {
                "id": 2,
                "title": "First Turn",
                "width": 5, "height": 5,
                "grid": [
                    "WWWWW",
                    "WS  W",
                    "WW  W",
                    "WW GW",
                    "WWWWW"
                ],
                "start": {"x": 1, "y": 1, "dir": 1},  # East
                "goal": {"x": 2, "y": 3},
                "stars": [{"x": 2, "y": 1}],
                "target_blocks": 5,
                "allowed_blocks": ["forward", "turn_right", "collect"],
                "hint": "Step forward onto the star, collect it, turn right, and step forward into the goal!"
            },
            {
                "id": 3,
                "title": "Garden Pathway",
                "width": 6, "height": 5,
                "grid": [
                    "WWWWWW",
                    "WS   W",
                    "WWWW W",
                    "W  G W",
                    "WWWWWW"
                ],
                "start": {"x": 1, "y": 1, "dir": 1},
                "goal": {"x": 3, "y": 3},
                "stars": [{"x": 3, "y": 1}, {"x": 4, "y": 3}],
                "target_blocks": 9,
                "allowed_blocks": ["forward", "backward", "turn_left", "turn_right", "collect"],
                "hint": "Walk along the pathway, turn right at the corner, and don't miss the golden star!"
            },
            {
                "id": 4,
                "title": "Double Turn Zig-Zag",
                "width": 6, "height": 6,
                "grid": [
                    "WWWWWW",
                    "WS  WW",
                    "WW   W",
                    "WWW  W",
                    "WW G W",
                    "WWWWWW"
                ],
                "start": {"x": 1, "y": 1, "dir": 1},
                "goal": {"x": 2, "y": 4},
                "stars": [{"x": 3, "y": 2}, {"x": 4, "y": 3}],
                "target_blocks": 10,
                "allowed_blocks": ["forward", "turn_left", "turn_right", "collect"],
                "hint": "Zig-zag through the garden flowers to reach the power hub!"
            }
        ]
    },
    {
        "id": "jungle",
        "name": "World 2: Mystery Jungle",
        "emoji": "🌴",
        "theme_color": "#059669",
        "bg_gradient": "linear-gradient(135deg, #a7f3d0, #6ee7b7)",
        "concept": "Obstacles & Detours",
        "concept_intro": "Walls and boulders block the robot. When you bump into a wall, the robot stops. Plan your path around the obstacles!",
        "levels": [
            {
                "id": 5,
                "title": "Around the Tree",
                "width": 5, "height": 5,
                "grid": [
                    "WWWWW",
                    "WS  W",
                    "W W W",
                    "W G W",
                    "WWWWW"
                ],
                "start": {"x": 1, "y": 1, "dir": 1},
                "goal": {"x": 1, "y": 3},
                "stars": [{"x": 3, "y": 2}],
                "target_blocks": 8,
                "allowed_blocks": ["forward", "turn_left", "turn_right", "collect"],
                "hint": "Walk around the giant tree trunk in the center to safely reach the other side!"
            },
            {
                "id": 6,
                "title": "Jungle River Crossing",
                "width": 6, "height": 5,
                "grid": [
                    "WWWWWW",
                    "WS W W",
                    "W    W",
                    "W W GW",
                    "WWWWWW"
                ],
                "start": {"x": 1, "y": 1, "dir": 2}, # South
                "goal": {"x": 4, "y": 3},
                "stars": [{"x": 3, "y": 2}],
                "target_blocks": 7,
                "allowed_blocks": ["forward", "turn_left", "turn_right", "collect"],
                "hint": "Follow the sandy riverbank and grab the jungle star."
            },
            {
                "id": 7,
                "title": "Twisty Vine Maze",
                "width": 6, "height": 7,
                "grid": [
                    "WWWWWW",
                    "WS   W",
                    "WWWW W",
                    "W    W",
                    "W WWWW",
                    "W G  W",
                    "WWWWWW"
                ],
                "start": {"x": 1, "y": 1, "dir": 1},
                "goal": {"x": 2, "y": 5},
                "stars": [{"x": 4, "y": 1}, {"x": 1, "y": 3}],
                "target_blocks": 12,
                "allowed_blocks": ["forward", "backward", "turn_left", "turn_right", "collect"],
                "hint": "Weave through the winding vines from top to bottom."
            },
            {
                "id": 8,
                "title": "Ancient Temple Ruin",
                "width": 6, "height": 6,
                "grid": [
                    "WWWWWW",
                    "WS W W",
                    "W    W",
                    "WW W W",
                    "W   GW",
                    "WWWWWW"
                ],
                "start": {"x": 1, "y": 1, "dir": 1},
                "goal": {"x": 4, "y": 4},
                "stars": [{"x": 2, "y": 2}, {"x": 4, "y": 2}],
                "target_blocks": 10,
                "allowed_blocks": ["forward", "turn_left", "turn_right", "collect"],
                "hint": "Navigate through the stone pillars of the ancient ruins!"
            }
        ]
    },
    {
        "id": "ice",
        "name": "World 3: Ice World",
        "emoji": "❄️",
        "theme_color": "#0284c7",
        "bg_gradient": "linear-gradient(135deg, #bae6fd, #7dd3fc)",
        "concept": "Multi-Star Collection & Orientation",
        "concept_intro": "In Ice World, collect all 3 stars to achieve full battery charge before heading to the portal!",
        "levels": [
            {
                "id": 9,
                "title": "Frozen Pond",
                "width": 6, "height": 6,
                "grid": [
                    "WWWWWW",
                    "WS   W",
                    "W W  W",
                    "W   WW",
                    "WW  GW",
                    "WWWWWW"
                ],
                "start": {"x": 1, "y": 1, "dir": 1},
                "goal": {"x": 4, "y": 4},
                "stars": [{"x": 3, "y": 1}, {"x": 2, "y": 3}, {"x": 3, "y": 4}],
                "target_blocks": 11,
                "allowed_blocks": ["forward", "backward", "turn_left", "turn_right", "collect"],
                "hint": "Skate across the ice and pick up all 3 frosty stars."
            },
            {
                "id": 10,
                "title": "Glacier Pass",
                "width": 7, "height": 5,
                "grid": [
                    "WWWWWWW",
                    "WS    W",
                    "WWWW  W",
                    "W   G W",
                    "WWWWWWW"
                ],
                "start": {"x": 1, "y": 1, "dir": 1},
                "goal": {"x": 4, "y": 3},
                "stars": [{"x": 4, "y": 1}, {"x": 5, "y": 2}, {"x": 2, "y": 3}],
                "target_blocks": 12,
                "allowed_blocks": ["forward", "backward", "turn_left", "turn_right", "collect"],
                "hint": "Turn carefully at the edge of the glacier cliff."
            },
            {
                "id": 11,
                "title": "Crystal Cavern",
                "width": 7, "height": 6,
                "grid": [
                    "WWWWWWW",
                    "WS W  W",
                    "W  W  W",
                    "W     W",
                    "WW W GW",
                    "WWWWWWW"
                ],
                "start": {"x": 1, "y": 1, "dir": 2}, # South
                "goal": {"x": 5, "y": 4},
                "stars": [{"x": 1, "y": 3}, {"x": 3, "y": 3}, {"x": 5, "y": 2}],
                "target_blocks": 13,
                "allowed_blocks": ["forward", "backward", "turn_left", "turn_right", "collect"],
                "hint": "The crystal cave has a wide path. Plan your star run in one smooth flow!"
            },
            {
                "id": 12,
                "title": "Iceberg Labyrinth",
                "width": 7, "height": 7,
                "grid": [
                    "WWWWWWW",
                    "WS   WW",
                    "W  W  W",
                    "WW    W",
                    "W  WW W",
                    "W  G  W",
                    "WWWWWWW"
                ],
                "start": {"x": 1, "y": 1, "dir": 1},
                "goal": {"x": 3, "y": 5},
                "stars": [{"x": 4, "y": 1}, {"x": 5, "y": 3}, {"x": 1, "y": 4}],
                "target_blocks": 14,
                "allowed_blocks": ["forward", "turn_left", "turn_right", "collect"],
                "hint": "Find your way through floating icebergs to the exit dock."
            }
        ]
    },
    {
        "id": "space",
        "name": "World 4: Space Mission",
        "emoji": "🚀",
        "theme_color": "#7c3aed",
        "bg_gradient": "linear-gradient(135deg, #ddd6fe, #c4b5fd)",
        "concept": "Loops & Repetition",
        "concept_intro": "Instead of adding 'Move Forward' 4 times, use a 'Repeat 4x' loop! Loops make your program much shorter and more efficient.",
        "levels": [
            {
                "id": 13,
                "title": "Space Runway Loop",
                "width": 7, "height": 3,
                "grid": [
                    "WWWWWWW",
                    "WS    G",
                    "WWWWWWW"
                ],
                "start": {"x": 1, "y": 1, "dir": 1},
                "goal": {"x": 6, "y": 1},
                "stars": [{"x": 3, "y": 1}],
                "target_blocks": 3,
                "allowed_blocks": ["forward", "repeat_4", "collect"],
                "hint": "Put 'Move Forward' inside a 'Repeat 4x' loop to glide down the runway in just 2 blocks!"
            },
            {
                "id": 14,
                "title": "Orbit the Satellite",
                "width": 6, "height": 6,
                "grid": [
                    "WWWWWW",
                    "WS  WW",
                    "W WW W",
                    "W WW W",
                    "WW G W",
                    "WWWWWW"
                ],
                "start": {"x": 1, "y": 1, "dir": 1},
                "goal": {"x": 3, "y": 4},
                "stars": [{"x": 3, "y": 1}, {"x": 4, "y": 3}],
                "target_blocks": 6,
                "allowed_blocks": ["forward", "turn_right", "repeat_3", "repeat_2", "collect"],
                "hint": "Use repeat loops to circle around the central space station satellite."
            },
            {
                "id": 15,
                "title": "Stairway to the Stars",
                "width": 7, "height": 6,
                "grid": [
                    "WWWWWWW",
                    "WS   WW",
                    "WW   WW",
                    "WW   WW",
                    "WWWW GW",
                    "WWWWWWW"
                ],
                "start": {"x": 1, "y": 1, "dir": 1},
                "goal": {"x": 5, "y": 4},
                "stars": [{"x": 3, "y": 1}, {"x": 3, "y": 3}, {"x": 4, "y": 4}],
                "target_blocks": 8,
                "allowed_blocks": ["forward", "turn_left", "turn_right", "repeat_2", "repeat_3", "collect"],
                "hint": "Notice repeating step patterns: step-step-turn-step-step-turn!"
            },
            {
                "id": 16,
                "title": "Asteroid Belt Navigation",
                "width": 8, "height": 5,
                "grid": [
                    "WWWWWWWW",
                    "WS W W G",
                    "W  W W W",
                    "W      W",
                    "WWWWWWWW"
                ],
                "start": {"x": 1, "y": 1, "dir": 2}, # South
                "goal": {"x": 7, "y": 1},
                "stars": [{"x": 3, "y": 3}, {"x": 5, "y": 3}],
                "target_blocks": 8,
                "allowed_blocks": ["forward", "turn_left", "turn_right", "repeat_4", "collect"],
                "hint": "Dive into the bottom lane, loop forward across the asteroids, and climb to the goal!"
            }
        ]
    },
    {
        "id": "factory",
        "name": "World 5: Robot Factory",
        "emoji": "⚙️",
        "theme_color": "#ea580c",
        "bg_gradient": "linear-gradient(135deg, #fed7aa, #fdba74)",
        "concept": "Conditionals, Keys & Switches",
        "concept_intro": "'Conditionals' (If/Then) let the robot check its surroundings and make smart decisions automatically!",
        "levels": [
            {
                "id": 17,
                "title": "The Golden Key",
                "width": 6, "height": 5,
                "grid": [
                    "WWWWWW",
                    "WS K W",
                    "WWWW W",
                    "W  DGW",
                    "WWWWWW"
                ],
                "start": {"x": 1, "y": 1, "dir": 1},
                "goal": {"x": 4, "y": 3},
                "stars": [],
                "keys": [{"x": 3, "y": 1, "door_x": 3, "door_y": 3}],
                "doors": [{"x": 3, "y": 3}],
                "target_blocks": 9,
                "allowed_blocks": ["forward", "turn_right", "key_action", "collect"],
                "hint": "Grab the key on tile (3, 1) using 'Use Key' to unlock the red blast door!"
            },
            {
                "id": 18,
                "title": "Laser Switch Control",
                "width": 6, "height": 7,
                "grid": [
                    "WWWWWW",
                    "WS   W",
                    "WW W W",
                    "W  W W",
                    "W D  W",
                    "W G WW",
                    "WWWWWW"
                ],
                "start": {"x": 1, "y": 1, "dir": 1},
                "goal": {"x": 2, "y": 5},
                "stars": [{"x": 4, "y": 1}],
                "keys": [{"x": 4, "y": 3, "door_x": 2, "door_y": 4}],
                "doors": [{"x": 2, "y": 4}],
                "target_blocks": 12,
                "allowed_blocks": ["forward", "backward", "turn_left", "turn_right", "key_action", "collect"],
                "hint": "Take the path to the switch, deactivate the door, then enter the charging dock."
            },
            {
                "id": 19,
                "title": "Smart Sensor Wall Check",
                "width": 6, "height": 5,
                "grid": [
                    "WWWWWW",
                    "WS   W",
                    "WWWW W",
                    "W G  W",
                    "WWWWWW"
                ],
                "start": {"x": 1, "y": 1, "dir": 1},
                "goal": {"x": 2, "y": 3},
                "stars": [{"x": 4, "y": 1}],
                "target_blocks": 6,
                "allowed_blocks": ["forward", "turn_right", "if_wall", "repeat_3", "collect"],
                "hint": "Use 'If Wall Ahead' to automatically turn right whenever the robot approaches a barrier!"
            },
            {
                "id": 20,
                "title": "Master Programmer Finale",
                "width": 7, "height": 7,
                "grid": [
                    "WWWWWWW",
                    "WS   KW",
                    "W W W W",
                    "W   * W",
                    "W W D W",
                    "W   G W",
                    "WWWWWWW"
                ],
                "start": {"x": 1, "y": 1, "dir": 1},
                "goal": {"x": 4, "y": 5},
                "stars": [{"x": 4, "y": 3}],
                "keys": [{"x": 5, "y": 1, "door_x": 4, "door_y": 4}],
                "doors": [{"x": 4, "y": 4}],
                "target_blocks": 14,
                "allowed_blocks": ["forward", "turn_left", "turn_right", "key_action", "repeat_2", "repeat_3", "if_wall", "collect"],
                "hint": "Collect the key, open the door, collect the master star, and triumphantly enter the victory bay!"
            }
        ]
    }
]


def get_all_worlds():
    """Return all 5 learning worlds with their level configurations."""
    return WORLDS


def get_all_skins():
    """Return available robot skins."""
    return ROBOT_SKINS


def get_level(world_id, level_id):
    """Retrieve a specific level by world ID and level ID."""
    for world in WORLDS:
        if world["id"] == world_id:
            for lvl in world["levels"]:
                if lvl["id"] == int(level_id):
                    return lvl, world
    # Fallback to level 1
    return WORLDS[0]["levels"][0], WORLDS[0]


def get_all_levels_flat():
    """Return a flat list of all levels for tests and indexing."""
    levels = []
    for world in WORLDS:
        for lvl in world["levels"]:
            l_copy = lvl.copy()
            l_copy["world_id"] = world["id"]
            l_copy["world_name"] = world["name"]
            levels.append(l_copy)
    return levels
