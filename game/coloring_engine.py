"""
Magic Coloring Studio – Kids Painting & Coloring Game Engine
Provides categories, high-quality SVG outline illustrations, color palettes,
learning hints, and validation for child-friendly digital coloring.
"""

CATEGORIES = [
    {"id": "animals", "name": "Cute Animals", "emoji": "🦁", "desc": "Lions, elephants, bunnies, kittens & puppies"},
    {"id": "birds", "name": "Lovely Birds", "emoji": "🦜", "desc": "Parrots, peacocks, owls & flamingos"},
    {"id": "fruits", "name": "Yummy Fruits", "emoji": "🍎", "desc": "Apples, bananas, mangoes & watermelons"},
    {"id": "vehicles", "name": "Cool Vehicles", "emoji": "🚗", "desc": "Cars, buses, airplanes & trains"},
    {"id": "nature", "name": "Beautiful Nature", "emoji": "🌸", "desc": "Rainbows, trees, sunflowers & mountains"},
    {"id": "cartoons", "name": "Fun Cartoons", "emoji": "🤖", "desc": "Cute original friendly characters"},
    {"id": "underwater", "name": "Ocean World", "emoji": "🐬", "desc": "Dolphins, whales, turtles & octopuses"},
    {"id": "fantasy", "name": "Magical Fantasy", "emoji": "🦄", "desc": "Unicorns, baby dragons & fairy castles"},
]

COLOR_PALETTES = {
    "classic": [
        {"name": "Ruby Red", "hex": "#ef4444"},
        {"name": "Bright Orange", "hex": "#f97316"},
        {"name": "Sunshine Yellow", "hex": "#facc15"},
        {"name": "Lime Green", "hex": "#84cc16"},
        {"name": "Emerald Green", "hex": "#10b981"},
        {"name": "Ocean Cyan", "hex": "#06b6d4"},
        {"name": "Royal Blue", "hex": "#3b82f6"},
        {"name": "Purple Violet", "hex": "#8b5cf6"},
        {"name": "Bubblegum Pink", "hex": "#ec4899"},
        {"name": "Soft Peach", "hex": "#fed7aa"},
        {"name": "Warm Brown", "hex": "#92400e"},
        {"name": "Slate Gray", "hex": "#94a3b8"},
        {"name": "Snow White", "hex": "#ffffff"},
        {"name": "Midnight Black", "hex": "#0f172a"},
    ],
    "pastel": [
        {"name": "Pastel Pink", "hex": "#fbcfe8"},
        {"name": "Pastel Lavender", "hex": "#e9d5ff"},
        {"name": "Pastel Sky", "hex": "#bae6fd"},
        {"name": "Pastel Mint", "hex": "#a7f3d0"},
        {"name": "Pastel Lemon", "hex": "#fef08a"},
        {"name": "Pastel Peach", "hex": "#fed7aa"},
        {"name": "Pastel Coral", "hex": "#fecdd3"},
        {"name": "Pastel Lilac", "hex": "#ddd6fe"},
    ],
    "neon": [
        {"name": "Electric Pink", "hex": "#ff007f"},
        {"name": "Neon Yellow", "hex": "#e2f704"},
        {"name": "Laser Cyan", "hex": "#00f0ff"},
        {"name": "Radioactive Green", "hex": "#39ff14"},
        {"name": "Ultra Violet", "hex": "#bf00ff"},
        {"name": "Blazing Orange", "hex": "#ff6600"},
    ],
    "glitter": [
        {"name": "Glitter Gold", "hex": "#f59e0b", "glitter": True},
        {"name": "Glitter Silver", "hex": "#e2e8f0", "glitter": True},
        {"name": "Glitter Rose", "hex": "#f43f5e", "glitter": True},
        {"name": "Glitter Emerald", "hex": "#059669", "glitter": True},
        {"name": "Glitter Sapphire", "hex": "#2563eb", "glitter": True},
        {"name": "Glitter Amethyst", "hex": "#7c3aed", "glitter": True},
    ]
}

TOOLS = [
    {"id": "brush", "name": "Paintbrush", "icon": "🖌️", "desc": "Smooth freehand painting"},
    {"id": "bucket", "name": "Paint Bucket", "icon": "🪣", "desc": "Tap any section to fill"},
    {"id": "marker", "name": "Crayon / Marker", "icon": "🖍️", "desc": "Rich textured strokes"},
    {"id": "glitter", "name": "Glitter Sparkle", "icon": "✨", "desc": "Sparkling magical paint"},
    {"id": "rainbow", "name": "Rainbow Brush", "icon": "🌈", "desc": "Draws in cycling rainbow hues"},
    {"id": "eraser", "name": "Eraser", "icon": "🧹", "desc": "Erase painting without touching outlines"},
]

# ─────────────────────────────────────────────────────────────────────────────
# DRAWING COLLECTION
# Each drawing features semantic SVG regions with clean line-art outlines.
# ─────────────────────────────────────────────────────────────────────────────

DRAWINGS = [
    # ── Category 1: Animals ────────────────────────────────────────────────
    {
        "id": "baby_elephant",
        "title": "Cute Baby Elephant",
        "category": "animals",
        "emoji": "🐘",
        "difficulty": "Easy",
        "learning_prompt": "Can you color this sweet baby elephant soft gray or blue, with lovely pink inner ears?",
        "suggested_colors": [
            {"region": "Head & Body", "color": "#94a3b8", "hint": "Soft gray or sky blue"},
            {"region": "Inner Ears", "color": "#fbcfe8", "hint": "Gentle baby pink"},
            {"region": "Cheeks", "color": "#f472b6", "hint": "Rosy blush pink"},
        ],
        "svg_viewbox": "0 0 600 500",
        "svg_content": """
        <!-- Left Big Ear -->
        <path id="ear_left_outer" class="color-region" d="M 230 240 C 130 180 80 230 90 320 C 100 390 190 400 235 340 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5" stroke-linejoin="round"/>
        <path id="ear_left_inner" class="color-region" d="M 215 255 C 150 210 115 245 120 315 C 130 365 190 375 220 330 Z" fill="#ffffff" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round"/>

        <!-- Right Big Ear -->
        <path id="ear_right_outer" class="color-region" d="M 370 240 C 470 180 520 230 510 320 C 500 390 410 400 365 340 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5" stroke-linejoin="round"/>
        <path id="ear_right_inner" class="color-region" d="M 385 255 C 450 210 485 245 480 315 C 470 365 410 375 380 330 Z" fill="#ffffff" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round"/>

        <!-- Body & Back -->
        <path id="body_main" class="color-region" d="M 250 330 C 240 370 230 430 250 470 C 270 480 330 480 350 470 C 370 430 360 370 350 330 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>

        <!-- Back Tail -->
        <path id="tail" class="color-region" d="M 375 410 Q 420 420 415 440 Q 405 450 390 435 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <path id="tail_tuft" class="color-region" d="M 415 440 Q 435 445 425 460 Q 410 455 415 440 Z" fill="#1e293b"/>

        <!-- Left Leg -->
        <path id="leg_left" class="color-region" d="M 235 380 C 210 410 220 475 270 475 C 285 475 290 420 280 380 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <ellipse cx="245" cy="465" rx="6" ry="4" fill="#ffffff" stroke="#1e293b" stroke-width="2.5"/>
        <ellipse cx="258" cy="467" rx="6" ry="4" fill="#ffffff" stroke="#1e293b" stroke-width="2.5"/>

        <!-- Right Leg -->
        <path id="leg_right" class="color-region" d="M 365 380 C 390 410 380 475 330 475 C 315 475 310 420 320 380 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <ellipse cx="355" cy="465" rx="6" ry="4" fill="#ffffff" stroke="#1e293b" stroke-width="2.5"/>
        <ellipse cx="342" cy="467" rx="6" ry="4" fill="#ffffff" stroke="#1e293b" stroke-width="2.5"/>

        <!-- Round Head -->
        <path id="head_main" class="color-region" d="M 210 220 C 210 120 390 120 390 220 C 395 285 365 330 300 330 C 235 330 205 285 210 220 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>

        <!-- Cute Hair Tuft on Head -->
        <path d="M 295 125 Q 300 100 310 105 Q 303 115 308 123" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
        <path d="M 305 125 Q 320 108 325 118" fill="none" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/>

        <!-- Little Curled Trunk -->
        <path id="trunk_main" class="color-region" d="M 285 260 C 275 320 280 360 305 365 C 325 365 325 335 305 330 C 295 325 295 290 315 260 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4" stroke-linejoin="round"/>
        <path d="M 290 280 Q 300 285 308 280" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
        <path d="M 293 295 Q 302 300 307 295" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>

        <!-- Left Big Sparkle Eye -->
        <ellipse cx="265" cy="240" rx="16" ry="20" fill="#1e293b"/>
        <circle cx="261" cy="233" r="6" fill="#ffffff"/>
        <circle cx="270" cy="247" r="3" fill="#ffffff"/>

        <!-- Right Big Sparkle Eye -->
        <ellipse cx="335" cy="240" rx="16" ry="20" fill="#1e293b"/>
        <circle cx="331" cy="233" r="6" fill="#ffffff"/>
        <circle cx="340" cy="247" r="3" fill="#ffffff"/>

        <!-- Cheeks -->
        <ellipse id="cheek_left" class="color-region" cx="242" cy="265" rx="10" ry="7" fill="#ffffff" stroke="#1e293b" stroke-width="2" stroke-dasharray="2,2"/>
        <ellipse id="cheek_right" class="color-region" cx="358" cy="265" rx="10" ry="7" fill="#ffffff" stroke="#1e293b" stroke-width="2" stroke-dasharray="2,2"/>

        <!-- Eyebrows & Smile -->
        <path d="M 252 215 Q 265 208 276 217" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
        <path d="M 324 217 Q 335 208 348 215" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
        <path d="M 315 305 Q 325 315 320 325" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
        """
    },
    {
        "id": "playful_lion",
        "title": "Playful Little Lion",
        "category": "animals",
        "emoji": "🦁",
        "difficulty": "Easy",
        "learning_prompt": "Color the fluffy mane golden orange, and the lion body sunshine yellow!",
        "suggested_colors": [
            {"region": "Mane", "color": "#f97316", "hint": "Vibrant orange or brown"},
            {"region": "Face & Body", "color": "#facc15", "hint": "Sunshine yellow"},
            {"region": "Nose & Ears", "color": "#f472b6", "hint": "Baby pink"},
        ],
        "svg_viewbox": "0 0 500 500",
        "svg_content": """
        <!-- Lion Mane -->
        <circle id="mane" class="color-region" cx="250" cy="210" r="140" fill="#ffffff" stroke="#1e293b" stroke-width="5" stroke-dasharray="18,10"/>
        <!-- Lion Ears -->
        <circle id="ear_left" class="color-region" cx="160" cy="120" r="32" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <circle id="ear_left_in" class="color-region" cx="160" cy="120" r="18" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
        <circle id="ear_right" class="color-region" cx="340" cy="120" r="32" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <circle id="ear_right_in" class="color-region" cx="340" cy="120" r="18" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>

        <!-- Lion Body -->
        <path id="body" class="color-region" d="M 180 320 C 160 400 170 460 210 470 C 230 475 270 475 290 470 C 330 460 340 400 320 320 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <ellipse id="belly" class="color-region" cx="250" cy="410" rx="45" ry="50" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>

        <!-- Paws -->
        <circle id="paw_left" class="color-region" cx="190" cy="465" r="24" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <circle id="paw_right" class="color-region" cx="310" cy="465" r="24" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>

        <!-- Lion Head -->
        <circle id="head" class="color-region" cx="250" cy="210" r="95" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>

        <!-- Eyes -->
        <circle cx="215" cy="190" r="14" fill="#1e293b"/>
        <circle cx="211" cy="185" r="5" fill="#ffffff"/>
        <circle cx="285" cy="190" r="14" fill="#1e293b"/>
        <circle cx="281" cy="185" r="5" fill="#ffffff"/>

        <!-- Cheeks -->
        <ellipse id="cheek_l" class="color-region" cx="195" cy="225" rx="10" ry="7" fill="#ffffff" stroke="#1e293b" stroke-width="2"/>
        <ellipse id="cheek_r" class="color-region" cx="305" cy="225" rx="10" ry="7" fill="#ffffff" stroke="#1e293b" stroke-width="2"/>

        <!-- Nose & Mouth -->
        <polygon id="nose" class="color-region" points="250,225 235,210 265,210" fill="#1e293b"/>
        <path d="M 250 225 L 250 245 C 240 260 220 250 220 240 M 250 245 C 260 260 280 250 280 240" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
        """
    },
    {
        "id": "playful_rabbit",
        "title": "Bouncing Bunny",
        "category": "animals",
        "emoji": "🐰",
        "difficulty": "Easy",
        "learning_prompt": "Color the bunny pure white or beige, with a crunchy orange carrot!",
        "suggested_colors": [
            {"region": "Ears & Body", "color": "#f1f5f9", "hint": "Soft white or cream"},
            {"region": "Inner Ears", "color": "#fbcfe8", "hint": "Soft pink"},
            {"region": "Carrot", "color": "#f97316", "hint": "Crisp orange with green leaves"},
        ],
        "svg_viewbox": "0 0 500 500",
        "svg_content": """
        <!-- Bunny Ears -->
        <path id="ear_l" class="color-region" d="M 190 200 C 150 90 170 30 205 30 C 235 30 235 110 220 200 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <path id="ear_l_in" class="color-region" d="M 195 180 C 170 100 185 55 205 55 C 220 55 220 115 210 180 Z" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
        <path id="ear_r" class="color-region" d="M 310 200 C 350 90 330 30 295 30 C 265 30 265 110 280 200 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <path id="ear_r_in" class="color-region" d="M 305 180 C 330 100 315 55 295 55 C 280 55 280 115 290 180 Z" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>

        <!-- Bunny Body -->
        <ellipse id="body" class="color-region" cx="250" cy="380" rx="90" ry="85" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <ellipse id="belly" class="color-region" cx="250" cy="390" rx="55" ry="55" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>

        <!-- Head -->
        <circle id="head" class="color-region" cx="250" cy="240" r="85" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>

        <!-- Carrot Held in Paw -->
        <path id="carrot" class="color-region" d="M 310 320 L 370 380 Q 360 395 340 370 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <path id="carrot_leaf" class="color-region" d="M 310 320 Q 300 290 315 295 Q 325 315 310 320 Z" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>

        <!-- Eyes -->
        <ellipse cx="220" cy="225" rx="12" ry="16" fill="#1e293b"/>
        <circle cx="217" cy="218" r="5" fill="#ffffff"/>
        <ellipse cx="280" cy="225" rx="12" ry="16" fill="#1e293b"/>
        <circle cx="277" cy="218" r="5" fill="#ffffff"/>

        <!-- Cute Nose & Mouth -->
        <ellipse id="nose" class="color-region" cx="250" cy="250" rx="8" ry="6" fill="#1e293b"/>
        <path d="M 250 256 L 250 268 C 240 278 225 272 225 264 M 250 268 C 260 278 275 272 275 264" fill="none" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/>

        <!-- Paws -->
        <ellipse id="paw_l" class="color-region" cx="190" cy="455" rx="30" ry="18" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <ellipse id="paw_r" class="color-region" cx="310" cy="455" rx="30" ry="18" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        """
    },
    {
        "id": "graceful_butterfly",
        "title": "Magical Butterfly",
        "category": "animals",
        "emoji": "🦋",
        "difficulty": "Easy",
        "learning_prompt": "Color the butterfly wings with vibrant rainbow patterns!",
        "suggested_colors": [
            {"region": "Upper Wings", "color": "#3b82f6", "hint": "Bright blue or purple"},
            {"region": "Lower Wings", "color": "#ec4899", "hint": "Magenta pink or yellow"},
            {"region": "Wing Circles", "color": "#facc15", "hint": "Golden sunshine"},
        ],
        "svg_viewbox": "0 0 500 500",
        "svg_content": """
        <!-- Top Left Wing -->
        <path id="wing_tl" class="color-region" d="M 250 220 C 180 100 60 120 70 240 C 80 310 190 280 250 250 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5" stroke-linejoin="round"/>
        <circle id="dot_tl1" class="color-region" cx="130" cy="210" r="22" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
        <circle id="dot_tl2" class="color-region" cx="180" cy="180" r="14" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>

        <!-- Top Right Wing -->
        <path id="wing_tr" class="color-region" d="M 250 220 C 320 100 440 120 430 240 C 420 310 310 280 250 250 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5" stroke-linejoin="round"/>
        <circle id="dot_tr1" class="color-region" cx="370" cy="210" r="22" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
        <circle id="dot_tr2" class="color-region" cx="320" cy="180" r="14" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>

        <!-- Bottom Left Wing -->
        <path id="wing_bl" class="color-region" d="M 250 270 C 180 290 100 340 120 420 C 150 470 230 410 250 330 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5" stroke-linejoin="round"/>
        <circle id="dot_bl" class="color-region" cx="170" cy="380" r="16" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>

        <!-- Bottom Right Wing -->
        <path id="wing_br" class="color-region" d="M 250 270 C 320 290 400 340 380 420 C 350 470 270 410 250 330 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5" stroke-linejoin="round"/>
        <circle id="dot_br" class="color-region" cx="330" cy="380" r="16" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>

        <!-- Butterfly Body & Head -->
        <ellipse id="body" class="color-region" cx="250" cy="280" rx="14" ry="70" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <circle id="head" class="color-region" cx="250" cy="185" r="22" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>

        <!-- Antennae -->
        <path d="M 245 170 C 220 130 180 120 170 140" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
        <circle id="ant_l" class="color-region" cx="170" cy="140" r="7" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
        <path d="M 255 170 C 280 130 320 120 330 140" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
        <circle id="ant_r" class="color-region" cx="330" cy="140" r="7" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
        """
    },

    # ── Category 2: Birds ──────────────────────────────────────────────────
    {
        "id": "tropical_parrot",
        "title": "Tropical Parrot",
        "category": "birds",
        "emoji": "🦜",
        "difficulty": "Medium",
        "learning_prompt": "Color the parrot body emerald green, wings ruby red, and beak sunny yellow!",
        "suggested_colors": [
            {"region": "Feathers", "color": "#10b981", "hint": "Emerald green"},
            {"region": "Wing", "color": "#ef4444", "hint": "Ruby red"},
            {"region": "Beak", "color": "#facc15", "hint": "Bright yellow"},
        ],
        "svg_viewbox": "0 0 500 500",
        "svg_content": """
        <!-- Tree Branch Perch -->
        <rect id="branch" class="color-region" x="60" y="380" width="380" height="26" rx="12" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <circle id="leaf1" class="color-region" cx="90" cy="370" r="16" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
        <circle id="leaf2" class="color-region" cx="110" cy="360" r="14" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>

        <!-- Long Tail Feathers -->
        <path id="tail_1" class="color-region" d="M 200 370 C 170 420 150 470 170 480 C 190 480 220 420 230 370 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <path id="tail_2" class="color-region" d="M 220 370 C 200 430 190 480 210 490 C 230 490 240 430 250 370 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>

        <!-- Parrot Body -->
        <path id="body" class="color-region" d="M 200 190 C 170 260 180 360 260 380 C 290 380 320 340 310 270 C 310 210 270 180 200 190 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>

        <!-- Wing Feathers -->
        <path id="wing_layer1" class="color-region" d="M 220 230 C 190 270 180 340 240 350 C 270 350 280 290 270 240 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <path id="wing_layer2" class="color-region" d="M 200 290 Q 220 350 240 360" fill="none" stroke="#1e293b" stroke-width="3.5"/>

        <!-- Head -->
        <circle id="head" class="color-region" cx="250" cy="140" r="55" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <circle id="crest" class="color-region" cx="230" cy="80" r="18" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>

        <!-- Beak -->
        <path id="beak_upper" class="color-region" d="M 290 120 C 350 140 350 190 310 190 C 295 180 290 150 290 120 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <path id="beak_lower" class="color-region" d="M 290 180 C 320 180 310 205 290 200 Z" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>

        <!-- Eye -->
        <circle id="eye_patch" class="color-region" cx="265" cy="130" r="16" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
        <circle cx="268" cy="130" r="8" fill="#1e293b"/>
        <circle cx="266" cy="127" r="3" fill="#ffffff"/>

        <!-- Claws on Branch -->
        <path d="M 230 380 Q 235 395 240 380 M 245 380 Q 250 395 255 380" fill="none" stroke="#1e293b" stroke-width="4.5" stroke-linecap="round"/>
        """
    },

    # ── Category 3: Fruits ─────────────────────────────────────────────────
    {
        "id": "crisp_apple",
        "title": "Crisp Juicy Apple",
        "category": "fruits",
        "emoji": "🍎",
        "difficulty": "Easy",
        "learning_prompt": "Color the apple a rich ruby red or granny-smith green, with a green leaf!",
        "suggested_colors": [
            {"region": "Apple Body", "color": "#ef4444", "hint": "Ruby red or lime green"},
            {"region": "Leaf", "color": "#10b981", "hint": "Emerald green"},
            {"region": "Stem", "color": "#92400e", "hint": "Warm woody brown"},
        ],
        "svg_viewbox": "0 0 500 500",
        "svg_content": """
        <!-- Apple Body -->
        <path id="apple_body" class="color-region" d="M 250 160 C 180 110 80 180 90 310 C 100 420 190 460 250 450 C 310 460 400 420 410 310 C 420 180 320 110 250 160 Z" fill="#ffffff" stroke="#1e293b" stroke-width="5" stroke-linejoin="round"/>
        
        <!-- Apple Stem -->
        <path id="stem" class="color-region" d="M 245 160 C 240 100 260 70 275 60 C 280 65 270 95 260 160 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>

        <!-- Green Leaf -->
        <path id="leaf" class="color-region" d="M 265 110 C 320 60 380 90 370 140 C 320 160 275 140 265 110 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <path d="M 270 120 Q 320 120 360 130" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>

        <!-- Cute Kawaii Smile on Apple -->
        <ellipse cx="200" cy="300" rx="10" ry="14" fill="#1e293b"/>
        <circle cx="197" cy="295" r="4" fill="#ffffff"/>
        <ellipse cx="300" cy="300" rx="10" ry="14" fill="#1e293b"/>
        <circle cx="297" cy="295" r="4" fill="#ffffff"/>
        <path d="M 235 325 Q 250 345 265 325" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
        <ellipse id="blush_l" class="color-region" cx="180" cy="320" rx="10" ry="6" fill="#ffffff" stroke="#1e293b" stroke-width="2"/>
        <ellipse id="blush_r" class="color-region" cx="320" cy="320" rx="10" ry="6" fill="#ffffff" stroke="#1e293b" stroke-width="2"/>
        """
    },
    {
        "id": "watermelon_slice",
        "title": "Sweet Watermelon",
        "category": "fruits",
        "emoji": "🍉",
        "difficulty": "Easy",
        "learning_prompt": "Color the inner slice pink/red, the middle rind white, and the outer rind green!",
        "suggested_colors": [
            {"region": "Flesh", "color": "#ef4444", "hint": "Juicy red or pink"},
            {"region": "Outer Rind", "color": "#10b981", "hint": "Dark green"},
            {"region": "Seeds", "color": "#0f172a", "hint": "Midnight black"},
        ],
        "svg_viewbox": "0 0 500 500",
        "svg_content": """
        <!-- Outer Green Rind -->
        <path id="rind_outer" class="color-region" d="M 60 260 C 110 440 390 440 440 260 L 410 240 C 370 390 130 390 90 240 Z" fill="#ffffff" stroke="#1e293b" stroke-width="5" stroke-linejoin="round"/>

        <!-- Middle White Rind Layer -->
        <path id="rind_inner" class="color-region" d="M 90 240 C 130 390 370 390 410 240 L 390 230 C 350 360 150 360 110 230 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>

        <!-- Red Juicy Flesh -->
        <path id="flesh" class="color-region" d="M 110 230 C 150 360 350 360 390 230 L 250 90 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>

        <!-- Seeds -->
        <path id="seed1" class="color-region" d="M 190 230 Q 195 210 200 230 Q 195 245 190 230 Z" fill="#1e293b"/>
        <path id="seed2" class="color-region" d="M 250 210 Q 255 190 260 210 Q 255 225 250 210 Z" fill="#1e293b"/>
        <path id="seed3" class="color-region" d="M 310 230 Q 315 210 320 230 Q 315 245 310 230 Z" fill="#1e293b"/>
        <path id="seed4" class="color-region" d="M 220 280 Q 225 260 230 280 Q 225 295 220 280 Z" fill="#1e293b"/>
        <path id="seed5" class="color-region" d="M 280 280 Q 285 260 290 280 Q 285 295 280 280 Z" fill="#1e293b"/>
        """
    },

    # ── Category 4: Vehicles ───────────────────────────────────────────────
    {
        "id": "speedy_car",
        "title": "Speedy Little Car",
        "category": "vehicles",
        "emoji": "🚗",
        "difficulty": "Easy",
        "learning_prompt": "Color the car body sporty red or cobalt blue, with shiny black tires!",
        "suggested_colors": [
            {"region": "Car Body", "color": "#3b82f6", "hint": "Vibrant blue or red"},
            {"region": "Windows", "color": "#bae6fd", "hint": "Sky blue glass"},
            {"region": "Tires", "color": "#0f172a", "hint": "Midnight black"},
        ],
        "svg_viewbox": "0 0 500 500",
        "svg_content": """
        <!-- Road Under Car -->
        <line x1="40" y1="410" x2="460" y2="410" stroke="#1e293b" stroke-width="5" stroke-linecap="round"/>
        <line x1="180" y1="430" x2="320" y2="430" stroke="#1e293b" stroke-width="4" stroke-dasharray="16,12"/>

        <!-- Car Body -->
        <path id="car_body" class="color-region" d="M 80 320 C 70 280 110 270 140 270 L 180 190 C 200 160 300 160 330 190 L 380 270 C 420 270 440 290 430 350 C 420 370 380 370 380 370 L 100 370 Z" fill="#ffffff" stroke="#1e293b" stroke-width="5" stroke-linejoin="round"/>

        <!-- Windows -->
        <path id="window_front" class="color-region" d="M 270 185 L 320 185 L 355 255 L 270 255 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <path id="window_back" class="color-region" d="M 195 255 L 255 255 L 255 185 L 205 185 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>

        <!-- Headlight & Taillight -->
        <path id="headlight" class="color-region" d="M 425 300 Q 435 315 425 330 Z" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
        <path id="taillight" class="color-region" d="M 85 300 Q 75 315 85 330 Z" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>

        <!-- Left Wheel -->
        <circle id="wheel_l_tire" class="color-region" cx="155" cy="375" r="42" fill="#ffffff" stroke="#1e293b" stroke-width="5"/>
        <circle id="wheel_l_rim" class="color-region" cx="155" cy="375" r="22" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <circle cx="155" cy="375" r="8" fill="#1e293b"/>

        <!-- Right Wheel -->
        <circle id="wheel_r_tire" class="color-region" cx="355" cy="375" r="42" fill="#ffffff" stroke="#1e293b" stroke-width="5"/>
        <circle id="wheel_r_rim" class="color-region" cx="355" cy="375" r="22" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <circle cx="355" cy="375" r="8" fill="#1e293b"/>
        """
    },

    # ── Category 5: Nature ─────────────────────────────────────────────────
    {
        "id": "smiling_sun",
        "title": "Smiling Summer Sun",
        "category": "nature",
        "emoji": "☀️",
        "difficulty": "Easy",
        "learning_prompt": "Color the sun warm golden yellow with bright orange solar rays!",
        "suggested_colors": [
            {"region": "Sun Face", "color": "#facc15", "hint": "Sunshine yellow"},
            {"region": "Sun Rays", "color": "#f97316", "hint": "Bright fiery orange"},
            {"region": "Cheeks", "color": "#f472b6", "hint": "Rosy blush pink"},
        ],
        "svg_viewbox": "0 0 500 500",
        "svg_content": """
        <!-- Sun Rays -->
        <g stroke="#1e293b" stroke-width="4.5" stroke-linejoin="round">
          <polygon id="ray1" class="color-region" points="250,50 235,110 265,110" fill="#ffffff"/>
          <polygon id="ray2" class="color-region" points="390,110 345,150 365,170" fill="#ffffff"/>
          <polygon id="ray3" class="color-region" points="450,250 390,235 390,265" fill="#ffffff"/>
          <polygon id="ray4" class="color-region" points="390,390 365,330 345,350" fill="#ffffff"/>
          <polygon id="ray5" class="color-region" points="250,450 265,390 235,390" fill="#ffffff"/>
          <polygon id="ray6" class="color-region" points="110,390 155,350 135,330" fill="#ffffff"/>
          <polygon id="ray7" class="color-region" points="50,250 110,265 110,235" fill="#ffffff"/>
          <polygon id="ray8" class="color-region" points="110,110 135,170 155,150" fill="#ffffff"/>
        </g>

        <!-- Center Sun Circle -->
        <circle id="sun_circle" class="color-region" cx="250" cy="250" r="125" fill="#ffffff" stroke="#1e293b" stroke-width="5"/>

        <!-- Kawaii Face -->
        <ellipse cx="205" cy="235" rx="12" ry="16" fill="#1e293b"/>
        <circle cx="202" cy="229" r="4" fill="#ffffff"/>
        <ellipse cx="295" cy="235" rx="12" ry="16" fill="#1e293b"/>
        <circle cx="292" cy="229" r="4" fill="#ffffff"/>

        <!-- Smile & Cheeks -->
        <path d="M 225 270 Q 250 305 275 270" fill="none" stroke="#1e293b" stroke-width="4.5" stroke-linecap="round"/>
        <ellipse id="blush_left" class="color-region" cx="185" cy="265" rx="12" ry="8" fill="#ffffff" stroke="#1e293b" stroke-width="2"/>
        <ellipse id="blush_right" class="color-region" cx="315" cy="265" rx="12" ry="8" fill="#ffffff" stroke="#1e293b" stroke-width="2"/>
        """
    },
    {
        "id": "magical_rainbow",
        "title": "Magical Rainbow & Clouds",
        "category": "nature",
        "emoji": "🌈",
        "difficulty": "Easy",
        "learning_prompt": "Color each arc of the rainbow: Red, Orange, Yellow, Green, Blue, Purple!",
        "suggested_colors": [
            {"region": "Arc 1", "color": "#ef4444", "hint": "Red"},
            {"region": "Arc 2", "color": "#f97316", "hint": "Orange"},
            {"region": "Arc 3", "color": "#facc15", "hint": "Yellow"},
            {"region": "Arc 4", "color": "#10b981", "hint": "Green"},
            {"region": "Arc 5", "color": "#3b82f6", "hint": "Blue"},
            {"region": "Arc 6", "color": "#8b5cf6", "hint": "Purple"},
        ],
        "svg_viewbox": "0 0 500 500",
        "svg_content": """
        <!-- Rainbow Bands -->
        <path id="arc_red" class="color-region" d="M 90 350 A 160 160 0 0 1 410 350 L 385 350 A 135 135 0 0 0 115 350 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <path id="arc_orange" class="color-region" d="M 115 350 A 135 135 0 0 1 385 350 L 360 350 A 110 110 0 0 0 140 350 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <path id="arc_yellow" class="color-region" d="M 140 350 A 110 110 0 0 1 360 350 L 335 350 A 85 85 0 0 0 165 350 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <path id="arc_green" class="color-region" d="M 165 350 A 85 85 0 0 1 335 350 L 310 350 A 60 60 0 0 0 190 350 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <path id="arc_blue" class="color-region" d="M 190 350 A 60 60 0 0 1 310 350 L 285 350 A 35 35 0 0 0 215 350 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>

        <!-- Left Fluffy Cloud -->
        <path id="cloud_left" class="color-region" d="M 70 380 C 40 380 40 330 70 330 C 80 290 130 290 145 320 C 175 320 185 370 155 385 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>

        <!-- Right Fluffy Cloud -->
        <path id="cloud_right" class="color-region" d="M 330 380 C 300 380 300 330 330 330 C 340 290 390 290 405 320 C 435 320 445 370 415 385 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        """
    },

    # ── Category 6: Cartoons ───────────────────────────────────────────────
    {
        "id": "cute_panda",
        "title": "Little Panda Hero",
        "category": "cartoons",
        "emoji": "🐼",
        "difficulty": "Easy",
        "learning_prompt": "Color the panda's ears and eye patches black, and give him a red superhero cape!",
        "suggested_colors": [
            {"region": "Ears & Patches", "color": "#0f172a", "hint": "Midnight black"},
            {"region": "Hero Cape", "color": "#ef4444", "hint": "Heroic red"},
            {"region": "Body & Face", "color": "#ffffff", "hint": "Pure white"},
        ],
        "svg_viewbox": "0 0 500 500",
        "svg_content": """
        <!-- Superhero Cape Behind -->
        <path id="cape" class="color-region" d="M 180 280 C 110 340 100 460 170 480 C 250 490 330 490 350 470 C 390 420 370 340 320 280 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>

        <!-- Panda Ears -->
        <circle id="ear_left" class="color-region" cx="170" cy="140" r="35" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <circle id="ear_right" class="color-region" cx="330" cy="140" r="35" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>

        <!-- Panda Body -->
        <ellipse id="body" class="color-region" cx="250" cy="380" rx="95" ry="90" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <ellipse id="belly" class="color-region" cx="250" cy="390" rx="60" ry="55" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>

        <!-- Paws -->
        <circle id="paw_l" class="color-region" cx="180" cy="455" r="28" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <circle id="paw_r" class="color-region" cx="320" cy="455" r="28" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>

        <!-- Panda Head -->
        <circle id="head" class="color-region" cx="250" cy="230" r="95" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>

        <!-- Eye Patches -->
        <ellipse id="patch_l" class="color-region" cx="210" cy="225" rx="22" ry="28" transform="rotate(-15 210 225)" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <circle cx="212" cy="225" r="8" fill="#ffffff"/>
        <circle cx="212" cy="225" r="4" fill="#1e293b"/>

        <ellipse id="patch_r" class="color-region" cx="290" cy="225" rx="22" ry="28" transform="rotate(15 290 225)" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <circle cx="288" cy="225" r="8" fill="#ffffff"/>
        <circle cx="288" cy="225" r="4" fill="#1e293b"/>

        <!-- Nose & Smile -->
        <ellipse id="nose" class="color-region" cx="250" cy="255" rx="14" ry="10" fill="#1e293b"/>
        <path d="M 250 265 L 250 275 C 240 285 230 280 230 270 M 250 275 C 260 285 270 280 270 270" fill="none" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/>
        """
    },

    # ── Category 7: Underwater ─────────────────────────────────────────────
    {
        "id": "playful_dolphin",
        "title": "Jumping Dolphin",
        "category": "underwater",
        "emoji": "🐬",
        "difficulty": "Easy",
        "learning_prompt": "Color the dolphin ocean cyan or royal blue, jumping over sea green waves!",
        "suggested_colors": [
            {"region": "Dolphin Body", "color": "#06b6d4", "hint": "Ocean cyan"},
            {"region": "Belly", "color": "#ffffff", "hint": "Soft white"},
            {"region": "Waves", "color": "#3b82f6", "hint": "Deep ocean blue"},
        ],
        "svg_viewbox": "0 0 500 500",
        "svg_content": """
        <!-- Ocean Waves -->
        <path id="wave1" class="color-region" d="M 40 430 C 80 400 120 400 160 430 C 200 460 240 460 280 430 C 320 400 360 400 400 430 L 460 430 L 460 480 L 40 480 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <path id="wave2" class="color-region" d="M 60 450 C 100 420 140 420 180 450 C 220 480 260 480 300 450 C 340 420 380 420 420 450" fill="none" stroke="#1e293b" stroke-width="3"/>

        <!-- Water Bubbles -->
        <circle id="bubble1" class="color-region" cx="110" cy="360" r="14" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
        <circle id="bubble2" class="color-region" cx="140" cy="330" r="9" fill="#ffffff" stroke="#1e293b" stroke-width="2.5"/>
        <circle id="bubble3" class="color-region" cx="370" cy="350" r="12" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>

        <!-- Dolphin Body Curved in Jump -->
        <path id="dolphin_body" class="color-region" d="M 120 270 C 130 140 290 100 380 170 C 410 195 400 240 340 260 C 260 285 200 340 160 380 C 145 365 140 330 160 300 Z" fill="#ffffff" stroke="#1e293b" stroke-width="5" stroke-linejoin="round"/>

        <!-- Dolphin Belly -->
        <path id="dolphin_belly" class="color-region" d="M 230 255 C 310 240 350 220 340 260 C 260 285 200 340 160 380 C 150 365 155 330 180 290 Z" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>

        <!-- Dorsal Fin -->
        <path id="fin_dorsal" class="color-region" d="M 250 125 C 270 70 305 85 300 135 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>

        <!-- Pectoral Fin -->
        <path id="fin_side" class="color-region" d="M 270 240 C 270 290 240 300 245 260 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>

        <!-- Tail Fluke -->
        <path id="tail_fluke" class="color-region" d="M 160 380 C 120 380 90 410 100 425 C 120 420 140 405 160 400 C 180 405 200 420 220 425 C 230 410 200 380 160 380 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>

        <!-- Snout & Smile -->
        <path d="M 380 170 C 415 180 415 195 385 205" fill="none" stroke="#1e293b" stroke-width="4.5"/>
        <circle cx="340" cy="180" r="7" fill="#1e293b"/>
        <circle cx="338" cy="178" r="2.5" fill="#ffffff"/>
        <path d="M 350 205 Q 365 215 380 205" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
        """
    },

    # ── Category 8: Fantasy ────────────────────────────────────────────────
    {
        "id": "baby_unicorn",
        "title": "Magical Baby Unicorn",
        "category": "fantasy",
        "emoji": "🦄",
        "difficulty": "Easy",
        "learning_prompt": "Color the magical horn sparkling gold, and paint the mane in pastel rainbow colors!",
        "suggested_colors": [
            {"region": "Magic Horn", "color": "#facc15", "hint": "Glittering gold"},
            {"region": "Mane", "color": "#ec4899", "hint": "Pastel pink or violet"},
            {"region": "Body", "color": "#f8fafc", "hint": "Pure snow white"},
        ],
        "svg_viewbox": "0 0 500 500",
        "svg_content": """
        <!-- Magic Star Sparkles -->
        <polygon id="star1" class="color-region" points="110,120 115,130 125,135 115,140 110,150 105,140 95,135 105,130" fill="#ffffff" stroke="#1e293b" stroke-width="2.5"/>
        <polygon id="star2" class="color-region" points="390,90 395,100 405,105 395,110 390,120 385,110 375,105 385,100" fill="#ffffff" stroke="#1e293b" stroke-width="2.5"/>

        <!-- Twisted Golden Horn -->
        <polygon id="horn" class="color-region" points="250,50 235,130 265,130" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <line x1="240" y1="105" x2="260" y2="95" stroke="#1e293b" stroke-width="3"/>
        <line x1="243" y1="80" x2="257" y2="70" stroke="#1e293b" stroke-width="3"/>

        <!-- Unicorn Ears -->
        <path id="ear_l" class="color-region" d="M 195 130 C 180 80 200 65 215 90 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <path id="ear_r" class="color-region" d="M 305 130 C 320 80 300 65 285 90 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>

        <!-- Flowing Mane Locks -->
        <path id="mane_lock1" class="color-region" d="M 210 130 C 160 150 140 210 170 230 C 190 210 200 170 210 130 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <path id="mane_lock2" class="color-region" d="M 290 130 C 340 150 360 210 330 230 C 310 210 300 170 290 130 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>

        <!-- Body -->
        <path id="body" class="color-region" d="M 190 300 C 160 380 180 460 220 465 C 240 470 260 470 280 465 C 320 460 340 380 310 300 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>

        <!-- Hooves -->
        <path id="hoof_l" class="color-region" d="M 195 440 L 235 440 L 230 465 L 190 465 Z" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
        <path id="hoof_r" class="color-region" d="M 265 440 L 305 440 L 310 465 L 270 465 Z" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>

        <!-- Head -->
        <circle id="head" class="color-region" cx="250" cy="200" r="85" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>

        <!-- Large Sparkle Anime Eye -->
        <ellipse cx="220" cy="195" rx="14" ry="18" fill="#1e293b"/>
        <circle cx="217" cy="188" r="6" fill="#ffffff"/>
        <circle cx="225" cy="202" r="3" fill="#ffffff"/>

        <ellipse cx="280" cy="195" rx="14" ry="18" fill="#1e293b"/>
        <circle cx="277" cy="188" r="6" fill="#ffffff"/>
        <circle cx="285" cy="202" r="3" fill="#ffffff"/>

        <!-- Rosy Cheeks -->
        <ellipse id="blush_l" class="color-region" cx="195" cy="225" rx="12" ry="7" fill="#ffffff" stroke="#1e293b" stroke-width="2"/>
        <ellipse id="blush_r" class="color-region" cx="305" cy="225" rx="12" ry="7" fill="#ffffff" stroke="#1e293b" stroke-width="2"/>

        <!-- Cute Muzzle -->
        <ellipse id="muzzle" class="color-region" cx="250" cy="245" rx="25" ry="18" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
        <circle cx="242" cy="242" r="2.5" fill="#1e293b"/>
        <circle cx="258" cy="242" r="2.5" fill="#1e293b"/>
        <path d="M 245 252 Q 250 258 255 252" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
        """
    },
    {
        "id": "wise_owl",
        "title": "Wise Little Owl",
        "category": "birds",
        "emoji": "🦉",
        "difficulty": "Easy",
        "learning_prompt": "Color the owl warm brown or purple, with big yellow eyes sitting on a branch!",
        "suggested_colors": [
            {"region": "Feathers", "color": "#92400e", "hint": "Warm brown or slate"},
            {"region": "Belly", "color": "#fed7aa", "hint": "Soft cream or peach"},
            {"region": "Big Eyes", "color": "#facc15", "hint": "Bright yellow"},
        ],
        "svg_viewbox": "0 0 500 500",
        "svg_content": """
        <!-- Tree Branch -->
        <rect id="branch" class="color-region" x="40" y="400" width="420" height="26" rx="12" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <!-- Owl Body -->
        <ellipse id="body" class="color-region" cx="250" cy="270" rx="100" ry="130" fill="#ffffff" stroke="#1e293b" stroke-width="5"/>
        <!-- Owl Belly -->
        <ellipse id="belly" class="color-region" cx="250" cy="300" rx="65" ry="85" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
        <!-- Feather Tuft Ears -->
        <polygon id="ear_l" class="color-region" points="160,180 140,110 200,160" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <polygon id="ear_r" class="color-region" points="340,180 360,110 300,160" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <!-- Big Owl Eyes -->
        <circle id="eye_ring_l" class="color-region" cx="205" cy="220" r="38" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <circle id="eye_l" class="color-region" cx="205" cy="220" r="22" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
        <circle cx="205" cy="220" r="12" fill="#1e293b"/>
        <circle cx="200" cy="215" r="4" fill="#ffffff"/>

        <circle id="eye_ring_r" class="color-region" cx="295" cy="220" r="38" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <circle id="eye_r" class="color-region" cx="295" cy="220" r="22" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
        <circle cx="295" cy="220" r="12" fill="#1e293b"/>
        <circle cx="290" cy="215" r="4" fill="#ffffff"/>

        <!-- Little Beak -->
        <polygon id="beak" class="color-region" points="250,235 240,265 260,265" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
        <!-- Claws on Branch -->
        <ellipse id="claw_l" class="color-region" cx="215" cy="400" rx="16" ry="10" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
        <ellipse id="claw_r" class="color-region" cx="285" cy="400" rx="16" ry="10" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
        """
    },
    {
        "id": "sweet_banana",
        "title": "Bunch of Bananas",
        "category": "fruits",
        "emoji": "🍌",
        "difficulty": "Easy",
        "learning_prompt": "Color the bananas cheerful sunshine yellow with brown stems!",
        "suggested_colors": [
            {"region": "Bananas", "color": "#facc15", "hint": "Sunshine yellow"},
            {"region": "Stem Tip", "color": "#92400e", "hint": "Warm woody brown"},
        ],
        "svg_viewbox": "0 0 500 500",
        "svg_content": """
        <!-- Banana Stem Base -->
        <path id="stem_crown" class="color-region" d="M 230 110 C 240 80 270 80 280 110 L 260 130 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <!-- Banana 1 (Left) -->
        <path id="banana_1" class="color-region" d="M 235 120 C 130 160 100 320 200 420 C 170 380 160 250 250 140 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5" stroke-linejoin="round"/>
        <!-- Banana 2 (Center) -->
        <path id="banana_2" class="color-region" d="M 255 125 C 190 200 170 340 280 430 C 260 380 250 250 275 140 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5" stroke-linejoin="round"/>
        <!-- Banana 3 (Right) -->
        <path id="banana_3" class="color-region" d="M 270 120 C 350 170 380 310 320 410 C 340 350 330 220 280 135 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5" stroke-linejoin="round"/>
        """
    },
    {
        "id": "school_bus",
        "title": "Happy School Bus",
        "category": "vehicles",
        "emoji": "🚌",
        "difficulty": "Medium",
        "learning_prompt": "Color the bus bright yellow, windows sky blue, and the wheels black!",
        "suggested_colors": [
            {"region": "Bus Body", "color": "#facc15", "hint": "Classic school yellow"},
            {"region": "Windows", "color": "#bae6fd", "hint": "Sky blue"},
            {"region": "Tires", "color": "#0f172a", "hint": "Black"},
        ],
        "svg_viewbox": "0 0 500 500",
        "svg_content": """
        <!-- Bus Main Body -->
        <path id="bus_body" class="color-region" d="M 70 320 L 70 190 C 70 160 100 150 140 150 L 400 150 C 430 150 440 180 440 230 L 440 320 Z" fill="#ffffff" stroke="#1e293b" stroke-width="5" stroke-linejoin="round"/>
        <!-- Bumper Strip -->
        <rect id="stripe" class="color-region" x="70" y="270" width="370" height="20" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
        <!-- Windows -->
        <rect id="win1" class="color-region" x="100" y="180" width="55" height="60" rx="8" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
        <rect id="win2" class="color-region" x="175" y="180" width="55" height="60" rx="8" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
        <rect id="win3" class="color-region" x="250" y="180" width="55" height="60" rx="8" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
        <rect id="win4" class="color-region" x="325" y="180" width="55" height="60" rx="8" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
        <!-- Front Windshield -->
        <path id="win_front" class="color-region" d="M 395 180 L 430 200 L 430 240 L 395 240 Z" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
        <!-- Wheels -->
        <circle id="wheel_l" class="color-region" cx="150" cy="335" r="38" fill="#ffffff" stroke="#1e293b" stroke-width="5"/>
        <circle id="rim_l" class="color-region" cx="150" cy="335" r="18" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
        <circle id="wheel_r" class="color-region" cx="360" cy="335" r="38" fill="#ffffff" stroke="#1e293b" stroke-width="5"/>
        <circle id="rim_r" class="color-region" cx="360" cy="335" r="18" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
        """
    },
    {
        "id": "steam_train",
        "title": "Choo-Choo Train",
        "category": "vehicles",
        "emoji": "🚂",
        "difficulty": "Medium",
        "learning_prompt": "Color the locomotive vibrant red or blue, with fluffy gray steam!",
        "suggested_colors": [
            {"region": "Locomotive", "color": "#ef4444", "hint": "Vibrant red"},
            {"region": "Cabin", "color": "#3b82f6", "hint": "Royal blue"},
            {"region": "Steam", "color": "#e2e8f0", "hint": "Fluffy white/gray"},
        ],
        "svg_viewbox": "0 0 500 500",
        "svg_content": """
        <!-- Steam Puffs -->
        <circle id="steam1" class="color-region" cx="170" cy="90" r="24" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
        <circle id="steam2" class="color-region" cx="210" cy="65" r="32" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
        <circle id="steam3" class="color-region" cx="260" cy="50" r="38" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
        <!-- Chimney Funnel -->
        <polygon id="funnel" class="color-region" points="140,150 170,150 180,190 130,190" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <!-- Train Boiler (Front) -->
        <rect id="boiler" class="color-region" x="110" y="190" width="180" height="110" rx="14" fill="#ffffff" stroke="#1e293b" stroke-width="5"/>
        <!-- Cowcatcher Cow Grill -->
        <polygon id="cowcatcher" class="color-region" points="60,330 110,260 110,330" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <!-- Driver Cabin (Back) -->
        <rect id="cabin" class="color-region" x="290" y="140" width="140" height="160" rx="10" fill="#ffffff" stroke="#1e293b" stroke-width="5"/>
        <!-- Cabin Window -->
        <rect id="cabin_win" class="color-region" x="320" y="165" width="80" height="65" rx="8" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
        <!-- Wheels -->
        <circle id="wheel_big" class="color-region" cx="355" cy="330" r="48" fill="#ffffff" stroke="#1e293b" stroke-width="5"/>
        <circle id="wheel_s1" class="color-region" cx="160" cy="335" r="32" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <circle id="wheel_s2" class="color-region" cx="245" cy="335" r="32" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <!-- Connecting Rod -->
        <rect x="160" y="330" width="195" height="10" rx="4" fill="#1e293b"/>
        """
    },
    {
        "id": "sunflower",
        "title": "Cheerful Sunflower",
        "category": "nature",
        "emoji": "🌻",
        "difficulty": "Easy",
        "learning_prompt": "Color the petals golden yellow, the center warm brown, and the stem leaf green!",
        "suggested_colors": [
            {"region": "Petals", "color": "#facc15", "hint": "Golden yellow"},
            {"region": "Center Seed Disc", "color": "#92400e", "hint": "Warm brown"},
            {"region": "Stem & Leaves", "color": "#10b981", "hint": "Emerald green"},
        ],
        "svg_viewbox": "0 0 500 500",
        "svg_content": """
        <!-- Stem -->
        <rect id="stem" class="color-region" x="240" y="270" width="20" height="200" rx="8" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <!-- Left Leaf -->
        <path id="leaf_l" class="color-region" d="M 240 370 C 170 340 120 370 140 430 C 190 440 230 400 240 370 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <!-- Right Leaf -->
        <path id="leaf_r" class="color-region" d="M 260 340 C 330 310 380 340 360 400 C 310 410 270 370 260 340 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <!-- Sunflower Petals Ring -->
        <g stroke="#1e293b" stroke-width="4">
          <ellipse id="petal1" class="color-region" cx="250" cy="80" rx="22" ry="42" fill="#ffffff"/>
          <ellipse id="petal2" class="color-region" cx="320" cy="110" rx="22" ry="42" transform="rotate(45 320 110)" fill="#ffffff"/>
          <ellipse id="petal3" class="color-region" cx="350" cy="180" rx="42" ry="22" fill="#ffffff"/>
          <ellipse id="petal4" class="color-region" cx="320" cy="250" rx="22" ry="42" transform="rotate(-45 320 250)" fill="#ffffff"/>
          <ellipse id="petal5" class="color-region" cx="250" cy="280" rx="22" ry="42" fill="#ffffff"/>
          <ellipse id="petal6" class="color-region" cx="180" cy="250" rx="22" ry="42" transform="rotate(45 180 250)" fill="#ffffff"/>
          <ellipse id="petal7" class="color-region" cx="150" cy="180" rx="42" ry="22" fill="#ffffff"/>
          <ellipse id="petal8" class="color-region" cx="180" cy="110" rx="22" ry="42" transform="rotate(-45 180 110)" fill="#ffffff"/>
        </g>
        <!-- Center Disc with Smile -->
        <circle id="flower_center" class="color-region" cx="250" cy="180" r="68" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <ellipse cx="225" cy="170" rx="8" ry="10" fill="#1e293b"/>
        <ellipse cx="275" cy="170" rx="8" ry="10" fill="#1e293b"/>
        <path d="M 235 195 Q 250 215 265 195" fill="none" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/>
        """
    },
    {
        "id": "friendly_octopus",
        "title": "Curious Octopus",
        "category": "underwater",
        "emoji": "🐙",
        "difficulty": "Easy",
        "learning_prompt": "Color the cute octopus coral pink or deep purple in the ocean!",
        "suggested_colors": [
            {"region": "Octopus Body", "color": "#ec4899", "hint": "Coral pink or purple"},
            {"region": "Tentacle Suckers", "color": "#fed7aa", "hint": "Soft peach"},
        ],
        "svg_viewbox": "0 0 500 500",
        "svg_content": """
        <!-- Big Round Octopus Head -->
        <path id="octo_head" class="color-region" d="M 140 220 C 140 100 360 100 360 220 C 360 290 320 310 250 310 C 180 310 140 290 140 220 Z" fill="#ffffff" stroke="#1e293b" stroke-width="5" stroke-linejoin="round"/>
        <!-- Tentacles -->
        <path id="tentacle_1" class="color-region" d="M 150 290 C 110 320 80 380 90 430 C 100 450 130 430 140 400 C 150 370 170 340 180 300 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <path id="tentacle_2" class="color-region" d="M 190 305 C 160 360 150 420 180 450 C 200 460 220 430 215 390 C 215 360 220 330 230 310 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <path id="tentacle_3" class="color-region" d="M 270 310 C 280 330 285 360 285 390 C 280 430 300 460 320 450 C 350 420 340 360 310 305 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <path id="tentacle_4" class="color-region" d="M 320 300 C 330 340 350 370 360 400 C 370 430 400 450 410 430 C 420 380 390 320 350 290 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <!-- Big Sparkle Eyes -->
        <ellipse cx="210" cy="220" rx="16" ry="20" fill="#1e293b"/>
        <circle cx="206" cy="214" r="6" fill="#ffffff"/>
        <ellipse cx="290" cy="220" rx="16" ry="20" fill="#1e293b"/>
        <circle cx="286" cy="214" r="6" fill="#ffffff"/>
        <!-- Cute Smile -->
        <path d="M 235 255 Q 250 275 265 255" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
        """
    },
    {
        "id": "fairy_castle",
        "title": "Fairy Tale Castle",
        "category": "fantasy",
        "emoji": "🏰",
        "difficulty": "Medium",
        "learning_prompt": "Color the castle stone walls pastel blue or lavender, and the roofs ruby red!",
        "suggested_colors": [
            {"region": "Castle Walls", "color": "#bae6fd", "hint": "Pastel sky or stone gray"},
            {"region": "Tower Roofs", "color": "#ec4899", "hint": "Royal magenta pink or purple"},
            {"region": "Gate Door", "color": "#92400e", "hint": "Woody brown"},
        ],
        "svg_viewbox": "0 0 500 500",
        "svg_content": """
        <!-- Main Central Wall -->
        <rect id="wall_main" class="color-region" x="180" y="240" width="140" height="180" fill="#ffffff" stroke="#1e293b" stroke-width="5"/>
        <!-- Arched Castle Gate -->
        <path id="castle_gate" class="color-region" d="M 215 420 L 215 340 C 215 310 285 310 285 340 L 285 420 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <!-- Left Tower -->
        <rect id="tower_l" class="color-region" x="100" y="200" width="80" height="220" fill="#ffffff" stroke="#1e293b" stroke-width="5"/>
        <polygon id="roof_l" class="color-region" points="90,200 140,90 190,200" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <polygon id="flag_l" class="color-region" points="140,90 170,75 140,65" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
        <!-- Right Tower -->
        <rect id="tower_r" class="color-region" x="320" y="200" width="80" height="220" fill="#ffffff" stroke="#1e293b" stroke-width="5"/>
        <polygon id="roof_r" class="color-region" points="310,200 360,90 410,200" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <polygon id="flag_r" class="color-region" points="360,90 390,75 360,65" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
        <!-- Center Spire -->
        <polygon id="spire_center" class="color-region" points="205,240 250,140 295,240" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
        <!-- Tower Windows -->
        <rect id="win_tl" class="color-region" x="128" y="250" width="24" height="40" rx="10" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
        <rect id="win_tr" class="color-region" x="348" y="250" width="24" height="40" rx="10" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
        """
    }
]

def get_drawing(drawing_id):
    """Retrieve drawing by ID, fallback to baby elephant."""
    for d in DRAWINGS:
        if d["id"] == drawing_id:
            return d
    return DRAWINGS[0]

def get_drawings_by_category(cat_id):
    """Filter drawings by category."""
    return [d for d in DRAWINGS if d["category"] == cat_id]
