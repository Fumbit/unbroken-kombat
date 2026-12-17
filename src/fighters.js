// Fighter Definitions, Moveset Frame Data & Custom Arcade Portraits

export const FIGHTERS = {
  voss: {
    id: 'voss',
    name: 'VOSS',
    epithet: 'THE IRON PENDULUM',
    style: 'Crutch-Braced Street Kicker',
    description:
      'An everyday mid-30s scrapper in a worn hoodie and blue jeans who relies on forearm crutches to move—planting them hard to whip unpredictable, long-range kicks.',
    signatureLabel: 'MOMENTUM & CRUTCH VAULT',
    signatureDesc:
      'Landing kicks & vaults builds Momentum. At 50%+ Momentum, Specials trigger EX Kinetic Overdrive.',
    quote: '"Don\'t judge the crutches—watch the feet."',
    maxHp: 1000,
    walkSpeed: 335,
    jumpVel: -760,
    width: 72,
    height: 174,
    meterName: 'MOMENTUM',
    meterType: 'momentum',
    meterColor: '#3ec5e8',
    accentColor: '#c9332b',
    stats: {
      power: 72,
      speed: 94,
      reach: 96,
      resilience: 74,
    },
    moves: {
      light: {
        name: 'Pendulum Snap Kick',
        startup: 0.11,
        active: 0.12,
        recovery: 0.16,
        damage: 58,
        chip: 10,
        hitstun: 0.3,
        blockstun: 0.16,
        knockbackX: 165,
        knockbackY: -60,
        range: 122,
        height: 46,
        offsetY: -96,
        heavy: false,
        meterGain: 10,
        meterCost: 0,
      },
      heavy: {
        name: 'Iron Arc Double Sweep',
        startup: 0.2,
        active: 0.16,
        recovery: 0.27,
        damage: 112,
        chip: 18,
        hitstun: 0.44,
        blockstun: 0.24,
        knockbackX: 330,
        knockbackY: -180,
        range: 158,
        height: 58,
        offsetY: -78,
        heavy: true,
        meterGain: 16,
        meterCost: 0,
      },
      special1: {
        name: 'Vault Cyclone',
        startup: 0.15,
        active: 0.28,
        recovery: 0.28,
        damage: 132,
        chip: 24,
        hitstun: 0.5,
        blockstun: 0.24,
        knockbackX: 250,
        knockbackY: -340,
        range: 132,
        height: 118,
        offsetY: -115,
        heavy: true,
        launchVelX: 160,
        launchVelY: -520,
        meterGain: 10,
        meterCost: 0,
        exCost: 50,
      },
      special2: {
        name: 'Pendulum Dropkick',
        startup: 0.18,
        active: 0.34,
        recovery: 0.3,
        damage: 145,
        chip: 26,
        hitstun: 0.52,
        blockstun: 0.26,
        knockbackX: 430,
        knockbackY: -220,
        range: 145,
        height: 62,
        offsetY: -94,
        heavy: true,
        launchVelX: 620,
        launchVelY: -165,
        meterGain: 12,
        meterCost: 0,
        exCost: 50,
      },
    },
    portraitSvg: `
      <svg viewBox="0 0 260 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Voss portrait">
        <defs>
          <radialGradient id="vossBg" cx="50%" cy="38%" r="72%">
            <stop offset="0%" stop-color="#3e271c"/>
            <stop offset="56%" stop-color="#1c1512"/>
            <stop offset="100%" stop-color="#0a0807"/>
          </radialGradient>
          <linearGradient id="vossSkin" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#e4ba98"/>
            <stop offset="58%" stop-color="#c99874"/>
            <stop offset="100%" stop-color="#8c5e41"/>
          </linearGradient>
          <linearGradient id="vossAluminum" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#d8e0e6"/>
            <stop offset="50%" stop-color="#8f9ca6"/>
            <stop offset="100%" stop-color="#4e5962"/>
          </linearGradient>
          <linearGradient id="vossHoodie" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#4c5560"/>
            <stop offset="60%" stop-color="#343b44"/>
            <stop offset="100%" stop-color="#1f242b"/>
          </linearGradient>
        </defs>
        <rect width="260" height="260" fill="url(#vossBg)"/>
        <!-- Torchlit temple pillars behind -->
        <rect x="14" y="18" width="24" height="242" fill="#17110e" opacity="0.8"/>
        <rect x="222" y="18" width="24" height="242" fill="#17110e" opacity="0.8"/>
        <circle cx="38" cy="110" r="36" fill="#ff7b24" opacity="0.16"/>
        <circle cx="222" cy="110" r="36" fill="#ff7b24" opacity="0.16"/>
        <!-- Everyday Aluminum Forearm Crutches -->
        <g stroke="#14181c" stroke-width="2">
          <rect x="30" y="128" width="11" height="140" rx="3" transform="rotate(-10 35 198)" fill="url(#vossAluminum)"/>
          <path d="M20 140 Q38 122 56 136 L52 148 Q38 136 26 150 Z" fill="#2e343a"/>
          <rect x="218" y="124" width="11" height="144" rx="3" transform="rotate(9 223 196)" fill="url(#vossAluminum)"/>
          <path d="M204 134 Q222 118 240 132 L235 144 Q222 132 209 146 Z" fill="#2e343a"/>
        </g>
        <!-- Casual Relaxed Mid-30s Pullover Hoodie (softer, non-muscular shoulders & torso) -->
        <path d="M40 260 L54 176 Q76 148 130 148 Q184 148 206 176 L220 260 Z" fill="url(#vossHoodie)" stroke="#121519" stroke-width="3"/>
        <!-- Bunched Hood Collar -->
        <path d="M84 148 Q106 168 130 172 Q154 168 176 148 Q166 132 130 134 Q94 132 84 148 Z" fill="#292f37" stroke="#121519" stroke-width="2.5"/>
        <!-- Hoodie Drawstrings & Kangaroo Pocket Seam -->
        <path d="M116 168 Q113 198 115 216" fill="none" stroke="#cfd4d9" stroke-width="3" stroke-linecap="round"/>
        <path d="M144 168 Q147 198 145 216" fill="none" stroke="#cfd4d9" stroke-width="3" stroke-linecap="round"/>
        <path d="M86 242 Q130 236 174 242" fill="none" stroke="#22272e" stroke-width="2.5"/>
        <!-- Hoodie Sleeves gripping crutches -->
        <path d="M54 176 Q38 202 44 258 L76 258 Q74 220 82 192 Z" fill="#3a424c" stroke="#14181d" stroke-width="2"/>
        <path d="M206 176 Q222 202 216 258 L184 258 Q186 220 178 192 Z" fill="#3a424c" stroke="#14181d" stroke-width="2"/>
        <!-- Peek of Blue Jeans Waistband at Bottom -->
        <rect x="76" y="248" width="108" height="14" fill="#2d5480" stroke="#13263b" stroke-width="2"/>
        <!-- Neck -->
        <rect x="112" y="118" width="36" height="32" rx="10" fill="url(#vossSkin)"/>
        <!-- Mid-30s Regular-Guy Head (slightly fuller cheeks & relaxed jaw) -->
        <path d="M92 78 Q92 38 130 38 Q168 38 168 78 L165 114 Q160 138 130 142 Q100 138 95 114 Z" fill="url(#vossSkin)" stroke="#2b1810" stroke-width="2.5"/>
        <!-- Scruffy 5-o'clock Stubble -->
        <path d="M96 106 Q104 134 130 140 Q156 134 164 106 Q156 118 144 116 Q130 112 116 116 Q104 118 96 106 Z" fill="#473328" opacity="0.48"/>
        <!-- Messy Everyday Mid-30s Brown Hair (slightly tousled, natural hairline) -->
        <path d="M90 80 Q88 46 112 34 Q134 26 156 36 Q174 48 170 80 Q162 62 150 56 Q134 52 114 58 Q100 62 90 80 Z" fill="#3a2a21" stroke="#1b120e" stroke-width="2"/>
        <path d="M108 38 Q126 48 144 37" fill="none" stroke="#533d31" stroke-width="2.5"/>
        <!-- Under-eye tiredness & gritty focus -->
        <path d="M104 82 L122 84" stroke="#2c1e17" stroke-width="3.8" stroke-linecap="round"/>
        <path d="M156 82 L138 84" stroke="#2c1e17" stroke-width="3.8" stroke-linecap="round"/>
        <ellipse cx="114" cy="91" rx="6.5" ry="3.2" fill="#f7f3ee"/>
        <ellipse cx="146" cy="91" rx="6.5" ry="3.2" fill="#f7f3ee"/>
        <circle cx="115" cy="91" r="2.5" fill="#231a14"/>
        <circle cx="145" cy="91" r="2.5" fill="#231a14"/>
        <path d="M107 97 Q114 99 120 97 M140 97 Q146 99 153 97" fill="none" stroke="#8f5d42" stroke-width="1.5" opacity="0.7"/>
        <!-- Nose & Wry Gritty Mouth -->
        <path d="M130 89 L127 106 L135 107" fill="none" stroke="#7d4d34" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M118 120 Q131 118 143 121" fill="none" stroke="#5c3221" stroke-width="2.6" stroke-linecap="round"/>
      </svg>
    `,
  },

  ken: {
    id: 'ken',
    name: 'KEN',
    epithet: 'THE BEARDED COLOSSUS',
    style: 'Heavy Powerhouse & Tactical Meter',
    description:
      'A towering bald powerhouse with iron-studded gauntlets whose earthshaker blows hit like artillery—powered by a tactical Metabolic Meter.',
    signatureLabel: 'METABOLIC METER & INSULIN RECHARGE',
    signatureDesc:
      'Heavy & Special attacks rapidly burn his Metabolic Meter. Press [R / SPACE] to brace, inject, refill 100%, and trigger an Overdrive Surge!',
    quote: '"Hit hard. Stay sharp. Never stay down."',
    maxHp: 1120,
    walkSpeed: 265,
    jumpVel: -690,
    width: 88,
    height: 186,
    meterName: 'INSULIN METER',
    meterType: 'metabolic',
    meterColor: '#2ec986',
    accentColor: '#e87a24',
    stats: {
      power: 98,
      speed: 64,
      reach: 80,
      resilience: 96,
    },
    moves: {
      light: {
        name: 'Colossus Cross',
        startup: 0.13,
        active: 0.12,
        recovery: 0.18,
        damage: 74,
        chip: 12,
        hitstun: 0.34,
        blockstun: 0.18,
        knockbackX: 205,
        knockbackY: -65,
        range: 108,
        height: 52,
        offsetY: -116,
        heavy: false,
        meterGain: 0,
        meterCost: 4,
      },
      heavy: {
        name: 'Earthshaker Haymaker',
        startup: 0.24,
        active: 0.15,
        recovery: 0.3,
        damage: 162,
        chip: 28,
        hitstun: 0.5,
        blockstun: 0.28,
        knockbackX: 420,
        knockbackY: -220,
        range: 132,
        height: 68,
        offsetY: -112,
        heavy: true,
        meterGain: 0,
        meterCost: 16,
      },
      special1: {
        name: 'Titan Shoulder Charge',
        startup: 0.18,
        active: 0.32,
        recovery: 0.3,
        damage: 158,
        chip: 30,
        hitstun: 0.52,
        blockstun: 0.26,
        knockbackX: 460,
        knockbackY: -195,
        range: 118,
        height: 92,
        offsetY: -102,
        heavy: true,
        armored: true,
        launchVelX: 540,
        launchVelY: 0,
        meterGain: 0,
        meterCost: 22,
      },
      special2: {
        name: 'Seismic Ground Slam',
        startup: 0.26,
        active: 0.24,
        recovery: 0.34,
        damage: 176,
        chip: 32,
        hitstun: 0.56,
        blockstun: 0.28,
        knockbackX: 390,
        knockbackY: -310,
        range: 205,
        height: 76,
        offsetY: -46,
        heavy: true,
        launchVelX: 140,
        launchVelY: -260,
        meterGain: 0,
        meterCost: 26,
      },
    },
    portraitSvg: `
      <svg viewBox="0 0 260 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ken portrait">
        <defs>
          <radialGradient id="kenBg" cx="50%" cy="38%" r="72%">
            <stop offset="0%" stop-color="#4e2e15"/>
            <stop offset="56%" stop-color="#1d1511"/>
            <stop offset="100%" stop-color="#090807"/>
          </radialGradient>
          <linearGradient id="kenSkin" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ecc09c"/>
            <stop offset="55%" stop-color="#ca9169"/>
            <stop offset="100%" stop-color="#834f32"/>
          </linearGradient>
          <linearGradient id="kenVest" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#473326"/>
            <stop offset="100%" stop-color="#1f1510"/>
          </linearGradient>
        </defs>
        <rect width="260" height="260" fill="url(#kenBg)"/>
        <rect x="14" y="18" width="24" height="242" fill="#17110e" opacity="0.8"/>
        <rect x="222" y="18" width="24" height="242" fill="#17110e" opacity="0.8"/>
        <circle cx="42" cy="96" r="40" fill="#e87a24" opacity="0.2"/>
        <circle cx="218" cy="96" r="40" fill="#2ec986" opacity="0.16"/>
        <!-- Massive Broad Shoulders & Leather Vest -->
        <path d="M18 260 L44 162 Q82 134 130 134 Q178 134 216 162 L242 260 Z" fill="url(#kenSkin)" stroke="#1a0e09" stroke-width="3"/>
        <path d="M56 150 L98 138 L108 260 L46 260 Z" fill="url(#kenVest)" stroke="#110b08" stroke-width="2.5"/>
        <path d="M204 150 L162 138 L152 260 L214 260 Z" fill="url(#kenVest)" stroke="#110b08" stroke-width="2.5"/>
        <!-- Chest Harness & Tactical Emerald Auto-Injector -->
        <path d="M72 146 L192 240 L176 256 L58 164 Z" fill="#2b241f" stroke="#0d0a08" stroke-width="2"/>
        <g transform="translate(152 170) rotate(-32)">
          <rect x="0" y="0" width="18" height="52" rx="5" fill="#708491" stroke="#0e1419" stroke-width="2"/>
          <rect x="4" y="12" width="10" height="24" rx="2" fill="#2ec986"/>
          <rect x="5" y="14" width="3" height="18" fill="#a8ffe0" opacity="0.8"/>
          <rect x="3" y="-6" width="12" height="8" rx="2" fill="#e87a24"/>
        </g>
        <!-- Thick Neck & Traps -->
        <path d="M98 118 L162 118 L172 152 L88 152 Z" fill="url(#kenSkin)"/>
        <!-- Bald Muscular Head -->
        <path d="M88 74 Q88 28 130 28 Q172 28 172 74 L168 116 Q162 142 130 148 Q98 142 92 116 Z" fill="url(#kenSkin)" stroke="#24130d" stroke-width="2.5"/>
        <!-- Highlight Sheen on Bald Head -->
        <ellipse cx="118" cy="46" rx="18" ry="8" fill="#ffe6cc" opacity="0.34" transform="rotate(-14 118 46)"/>
        <!-- Heavy Brow & Fierce Eyes -->
        <path d="M98 76 L124 83" stroke="#241610" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M162 76 L136 83" stroke="#241610" stroke-width="5.5" stroke-linecap="round"/>
        <ellipse cx="112" cy="88" rx="6.5" ry="3.2" fill="#fff"/>
        <ellipse cx="148" cy="88" rx="6.5" ry="3.2" fill="#fff"/>
        <circle cx="113" cy="88" r="2.6" fill="#18120e"/>
        <circle cx="147" cy="88" r="2.6" fill="#18120e"/>
        <!-- Broad Nose -->
        <path d="M130 85 L125 103 L135 104" fill="none" stroke="#754328" stroke-width="2.6" stroke-linecap="round"/>
        <!-- Thick Sculpted Full Beard -->
        <path d="M90 98 Q96 106 106 110 Q118 106 130 107 Q142 106 154 110 Q164 106 170 98 L168 132 Q158 164 130 172 Q102 164 92 132 Z" fill="#241914" stroke="#0d0806" stroke-width="2.5"/>
        <!-- Beard Texture Strokes & Mustache -->
        <path d="M108 113 Q130 106 152 113 Q144 123 130 120 Q116 123 108 113 Z" fill="#33231b"/>
        <path d="M116 125 Q130 129 144 125" fill="none" stroke="#d9a582" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M106 136 L112 156 M122 138 L124 164 M138 138 L136 164 M154 136 L148 156" stroke="#3c2b22" stroke-width="2.4" stroke-linecap="round"/>
        <!-- Studded Iron Gauntlet Fist Raised -->
        <g transform="translate(22 190)">
          <rect x="0" y="16" width="52" height="50" rx="10" fill="#3b3a3a" stroke="#0d0b0a" stroke-width="2.5"/>
          <circle cx="12" cy="24" r="4" fill="#d6a452"/>
          <circle cx="26" cy="22" r="4" fill="#d6a452"/>
          <circle cx="40" cy="24" r="4" fill="#d6a452"/>
        </g>
      </svg>
    `,
  },

  shanet: {
    id: 'shanet',
    name: 'SHANET',
    epithet: 'THE SONIC FORCE',
    style: 'Sonic Cry & Retrievable Shoe Zoner',
    description:
      'A commanding powerhouse in glasses who shatters guards with booming sonic yells and launches retrievable shoes across the arena—just keep her warm by the corner Space Heaters.',
    signatureLabel: 'SPACE HEATER WARMTH & SHOE RECOVERY',
    signatureDesc:
      'Yells & Shoe Throws drain Warmth. Return to either corner Space Heater to warm back up, and press [R] or walk over dropped shoes to recover them.',
    quote: '"Turn the heat up—and duck."',
    maxHp: 1080,
    walkSpeed: 278,
    jumpVel: -705,
    width: 86,
    height: 180,
    meterName: 'WARMTH',
    meterType: 'warmth',
    meterColor: '#f27824',
    accentColor: '#e6ba63',
    stats: {
      power: 88,
      speed: 72,
      reach: 98,
      resilience: 90,
    },
    moves: {
      light: {
        name: 'Sharp Palm Snap',
        startup: 0.12,
        active: 0.12,
        recovery: 0.16,
        damage: 64,
        chip: 10,
        hitstun: 0.3,
        blockstun: 0.16,
        knockbackX: 180,
        knockbackY: -60,
        range: 108,
        height: 48,
        offsetY: -112,
        heavy: false,
        meterGain: 0,
        meterCost: 0,
      },
      heavy: {
        name: 'Booming Sonic Shout',
        startup: 0.19,
        active: 0.18,
        recovery: 0.25,
        damage: 124,
        chip: 22,
        hitstun: 0.44,
        blockstun: 0.24,
        knockbackX: 390,
        knockbackY: -165,
        range: 215,
        height: 92,
        offsetY: -118,
        heavy: true,
        isSonic: true,
        meterGain: 0,
        meterCost: 14,
      },
      special1: {
        name: 'Acoustic Megaphone Roar',
        startup: 0.22,
        active: 0.28,
        recovery: 0.3,
        damage: 152,
        chip: 30,
        hitstun: 0.54,
        blockstun: 0.28,
        knockbackX: 510,
        knockbackY: -220,
        range: 340,
        height: 122,
        offsetY: -116,
        heavy: true,
        isSonic: true,
        meterGain: 0,
        meterCost: 24,
      },
      special2: {
        name: 'Flying Shoe Toss',
        startup: 0.16,
        active: 0.14,
        recovery: 0.24,
        damage: 118,
        chip: 20,
        hitstun: 0.42,
        blockstun: 0.22,
        knockbackX: 320,
        knockbackY: -160,
        range: 64,
        height: 52,
        offsetY: -108,
        heavy: true,
        isShoeThrow: true,
        meterGain: 0,
        meterCost: 16,
      },
    },
    portraitSvg: `
      <svg viewBox="0 0 260 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="ShaNet portrait">
        <defs>
          <radialGradient id="shaBg" cx="50%" cy="38%" r="72%">
            <stop offset="0%" stop-color="#5a2619"/>
            <stop offset="56%" stop-color="#211311"/>
            <stop offset="100%" stop-color="#0a0807"/>
          </radialGradient>
          <linearGradient id="shaSkin" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#8b5336"/>
            <stop offset="52%" stop-color="#6b3c25"/>
            <stop offset="100%" stop-color="#3e2012"/>
          </linearGradient>
          <linearGradient id="shaSweater" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#b84a28"/>
            <stop offset="58%" stop-color="#842b1a"/>
            <stop offset="100%" stop-color="#48160f"/>
          </linearGradient>
        </defs>
        <rect width="260" height="260" fill="url(#shaBg)"/>
        <!-- Torchlit Temple Pillars + Subtle Golden Soundwave Rings -->
        <rect x="14" y="18" width="24" height="242" fill="#17110e" opacity="0.8"/>
        <rect x="222" y="18" width="24" height="242" fill="#17110e" opacity="0.8"/>
        <circle cx="130" cy="112" r="96" fill="none" stroke="#f0b865" stroke-width="2" opacity="0.22"/>
        <circle cx="130" cy="112" r="118" fill="none" stroke="#e87a24" stroke-width="1.5" opacity="0.14"/>
        <!-- Voluminous Natural Curly Hair Crown / High Puff -->
        <g fill="#161110" stroke="#080606" stroke-width="2">
          <circle cx="130" cy="40" r="34"/>
          <circle cx="96" cy="54" r="24"/>
          <circle cx="164" cy="54" r="24"/>
          <circle cx="84" cy="84" r="22"/>
          <circle cx="176" cy="84" r="22"/>
          <circle cx="110" cy="30" r="20"/>
          <circle cx="150" cy="30" r="20"/>
        </g>
        <!-- Full Broad Shoulders & Cozy Knit Cardigan / Sweater -->
        <path d="M16 260 L38 172 Q76 142 130 142 Q184 142 222 172 L244 260 Z" fill="url(#shaSweater)" stroke="#140b09" stroke-width="3"/>
        <!-- Inner Dark Fitted Top -->
        <path d="M98 144 L162 144 L152 260 L108 260 Z" fill="#1c1818"/>
        <!-- Cozy Scarf / Collar Lapels -->
        <path d="M84 146 Q102 184 110 260 L82 260 L66 168 Z" fill="#9c381f" stroke="#290e09" stroke-width="2"/>
        <path d="M176 146 Q158 184 150 260 L178 260 L194 168 Z" fill="#9c381f" stroke="#290e09" stroke-width="2"/>
        <!-- Gold Pendant Necklace -->
        <path d="M106 148 Q130 176 154 148" fill="none" stroke="#e6ba63" stroke-width="2.5"/>
        <circle cx="130" cy="166" r="5" fill="#e6ba63"/>
        <!-- Neck -->
        <rect x="108" y="120" width="44" height="34" rx="12" fill="url(#shaSkin)"/>
        <!-- Gold Hoop Earrings -->
        <circle cx="88" cy="108" r="11" fill="none" stroke="#e6ba63" stroke-width="3.2"/>
        <circle cx="172" cy="108" r="11" fill="none" stroke="#e6ba63" stroke-width="3.2"/>
        <!-- Full Confident Face -->
        <path d="M88 80 Q88 38 130 38 Q172 38 172 80 L170 112 Q164 142 130 148 Q96 142 90 112 Z" fill="url(#shaSkin)" stroke="#241109" stroke-width="2.5"/>
        <!-- Soft Cheek Highlights -->
        <ellipse cx="105" cy="106" rx="11" ry="6" fill="#a86847" opacity="0.45"/>
        <ellipse cx="155" cy="106" rx="11" ry="6" fill="#a86847" opacity="0.45"/>
        <!-- Expressive Brows -->
        <path d="M98 74 Q112 69 124 75" fill="none" stroke="#180e0a" stroke-width="3.8" stroke-linecap="round"/>
        <path d="M162 74 Q148 69 136 75" fill="none" stroke="#180e0a" stroke-width="3.8" stroke-linecap="round"/>
        <!-- Eyes -->
        <ellipse cx="111" cy="87" rx="7" ry="4" fill="#fff"/>
        <ellipse cx="149" cy="87" rx="7" ry="4" fill="#fff"/>
        <circle cx="112" cy="87" r="3" fill="#18100c"/>
        <circle cx="148" cy="87" r="3" fill="#18100c"/>
        <!-- Stylish Bold Glasses (Gold-rimmed Dark Frames with Glint) -->
        <g stroke="#181312" stroke-width="3.8" fill="rgba(255, 240, 210, 0.12)">
          <rect x="93" y="76" width="33" height="22" rx="6"/>
          <rect x="134" y="76" width="33" height="22" rx="6"/>
          <line x1="126" y1="85" x2="134" y2="85"/>
        </g>
        <g stroke="#e6ba63" stroke-width="1.4" fill="none">
          <rect x="94" y="77" width="31" height="20" rx="5"/>
          <rect x="135" y="77" width="31" height="20" rx="5"/>
        </g>
        <line x1="99" y1="81" x2="107" y2="81" stroke="#ffffff" stroke-width="1.8" opacity="0.7" stroke-linecap="round"/>
        <line x1="140" y1="81" x2="148" y2="81" stroke="#ffffff" stroke-width="1.8" opacity="0.7" stroke-linecap="round"/>
        <!-- Nose & Confident Smirk -->
        <path d="M124 103 Q130 109 136 103" fill="none" stroke="#3b1d10" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M114 121 Q130 130 147 120" fill="none" stroke="#33150e" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M116 122 Q130 127 145 121" fill="none" stroke="#a6413b" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Ready Platform Shoe Held Up in Corner -->
        <g transform="translate(194 188) rotate(-22)">
          <path d="M-8 14 L26 14 Q36 14 38 24 L-12 24 Z" fill="#1d1817" stroke="#0a0807" stroke-width="2"/>
          <path d="M-8 14 L4 -4 L18 4 L26 14 Z" fill="#b8252a" stroke="#0a0807" stroke-width="2"/>
          <rect x="-10" y="22" width="48" height="6" rx="2" fill="#e6ba63"/>
        </g>
      </svg>
    `,
  },

  harpeeer: {
    id: 'harpeeer',
    name: 'HARPEEER',
    epithet: 'THE STREAM LYCAN',
    style: 'Wolf-Form Transformer & Cash-Rain Recharge',
    description:
      'A tiny, nerdy guy in glasses who transforms into a ferocious wolf-beast while powered up—while his glamorous wife streams from her desk in the background. When empty, he shrinks back down and rains cash from his wallet to recharge!',
    signatureLabel: 'WOLF FORM & MAKE IT RAIN',
    signatureDesc:
      'Wolf Form hits hard & fast while draining Energy. At empty, he shrinks into super-weak Nerdy Form—press [R / SPACE] to pull out his wallet & rain cash on the stream to transform back!',
    quote: '"Hold on babe, dropping a dono—NOW WATCH THE CLAWS!"',
    maxHp: 980,
    walkSpeed: 345,
    jumpVel: -775,
    width: 78,
    height: 178,
    meterName: 'WOLF ENERGY',
    meterType: 'lycan',
    meterColor: '#e8a236',
    accentColor: '#45d47b',
    stats: {
      power: 94,
      speed: 96,
      reach: 84,
      resilience: 62,
    },
    moves: {
      light: {
        name: 'Feral Claw Swipe',
        startup: 0.1,
        active: 0.12,
        recovery: 0.14,
        damage: 66,
        chip: 10,
        hitstun: 0.3,
        blockstun: 0.16,
        knockbackX: 160,
        knockbackY: -60,
        range: 112,
        height: 52,
        offsetY: -102,
        heavy: false,
        meterGain: 0,
        meterCost: 4,
      },
      heavy: {
        name: 'Savage Fang Lunge',
        startup: 0.17,
        active: 0.16,
        recovery: 0.24,
        damage: 138,
        chip: 24,
        hitstun: 0.46,
        blockstun: 0.24,
        knockbackX: 345,
        knockbackY: -195,
        range: 146,
        height: 68,
        offsetY: -98,
        heavy: true,
        launchVelX: 220,
        launchVelY: 0,
        meterGain: 0,
        meterCost: 14,
      },
      special1: {
        name: 'Lunar Howl Uppercut',
        startup: 0.14,
        active: 0.26,
        recovery: 0.26,
        damage: 156,
        chip: 28,
        hitstun: 0.52,
        blockstun: 0.26,
        knockbackX: 280,
        knockbackY: -360,
        range: 126,
        height: 126,
        offsetY: -118,
        heavy: true,
        isWolfSpecial: true,
        launchVelX: 200,
        launchVelY: -540,
        meterGain: 0,
        meterCost: 22,
      },
      special2: {
        name: 'Alpha Wolf Pounce',
        startup: 0.16,
        active: 0.34,
        recovery: 0.28,
        damage: 168,
        chip: 30,
        hitstun: 0.54,
        blockstun: 0.26,
        knockbackX: 440,
        knockbackY: -225,
        range: 148,
        height: 70,
        offsetY: -86,
        heavy: true,
        isWolfSpecial: true,
        launchVelX: 650,
        launchVelY: -210,
        meterGain: 0,
        meterCost: 26,
      },
    },
    portraitSvg: `
      <svg viewBox="0 0 260 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Harpeeer portrait">
        <defs>
          <radialGradient id="harpBg" cx="50%" cy="35%" r="72%">
            <stop offset="0%" stop-color="#2c2419"/>
            <stop offset="56%" stop-color="#151418"/>
            <stop offset="100%" stop-color="#09080a"/>
          </radialGradient>
          <linearGradient id="harpSkin" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f2d2b6"/>
            <stop offset="60%" stop-color="#d8ab88"/>
            <stop offset="100%" stop-color="#9e6f4f"/>
          </linearGradient>
          <linearGradient id="wolfFur" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#4e4b52"/>
            <stop offset="55%" stop-color="#2b292e"/>
            <stop offset="100%" stop-color="#141317"/>
          </linearGradient>
        </defs>
        <rect width="260" height="260" fill="url(#harpBg)"/>
        <!-- Subtle Moonlit Glow & Floating Streamer Dollar Signs -->
        <circle cx="130" cy="78" r="68" fill="#e8a236" opacity="0.14"/>
        <text x="26" y="54" font-size="22" font-weight="900" fill="#45d47b" opacity="0.55">$</text>
        <text x="218" y="64" font-size="24" font-weight="900" fill="#45d47b" opacity="0.55">$</text>
        <text x="206" y="132" font-size="18" font-weight="900" fill="#45d47b" opacity="0.4">$</text>
        <!-- Looming Fierce Wolf-Beast Spirit Looming Behind Harpeeer -->
        <g opacity="0.92">
          <path d="M44 196 L58 102 L48 44 L90 74 Q130 58 170 74 L212 44 L202 102 L216 196 Z" fill="url(#wolfFur)" stroke="#0c0b0e" stroke-width="3"/>
          <!-- Wolf Inner Ears -->
          <path d="M58 58 L80 76 L62 94 Z" fill="#54383b"/>
          <path d="M202 58 L180 76 L198 94 Z" fill="#54383b"/>
          <!-- Glowing Amber Wolf Eyes -->
          <path d="M78 102 L106 112 L84 118 Z" fill="#ffb838"/>
          <path d="M182 102 L154 112 L176 118 Z" fill="#ffb838"/>
          <!-- Wolf Snout & Fangs -->
          <path d="M108 130 L130 122 L152 130 L144 146 L116 146 Z" fill="#17161a"/>
          <path d="M114 146 L120 158 L126 146 M134 146 L140 158 L146 146" fill="#f2ebe0"/>
        </g>
        <!-- Short Nerdy Harpeeer Foreground (hunched shoulders, collared polo & vest) -->
        <path d="M62 260 L76 200 Q100 184 130 184 Q160 184 184 200 L198 260 Z" fill="#324052" stroke="#101318" stroke-width="2.6"/>
        <path d="M104 184 L130 218 L156 184 Z" fill="#dfe4ea"/>
        <!-- Nerdy Head (compact & wide-eyed) -->
        <path d="M98 148 Q98 118 130 118 Q162 118 162 148 L158 178 Q152 194 130 196 Q108 194 102 178 Z" fill="url(#harpSkin)" stroke="#24160f" stroke-width="2.4"/>
        <!-- Messy Nerdy Hair -->
        <path d="M96 148 Q94 116 122 112 Q144 108 162 122 Q168 136 162 150 Q152 134 136 132 Q118 134 104 140 Z" fill="#3b281c" stroke="#160f0a" stroke-width="2"/>
        <!-- Big Thick Nerdy Glasses -->
        <g stroke="#181617" stroke-width="4" fill="rgba(215, 240, 255, 0.25)">
          <circle cx="115" cy="156" r="14"/>
          <circle cx="145" cy="156" r="14"/>
          <line x1="129" y1="156" x2="131" y2="156"/>
        </g>
        <circle cx="115" cy="156" r="3" fill="#18120e"/>
        <circle cx="145" cy="156" r="3" fill="#18120e"/>
        <!-- Nervous/Excited Grin -->
        <path d="M119 180 Q130 187 141 180" fill="none" stroke="#4f281b" stroke-width="2.5" stroke-linecap="round"/>
        <!-- Fat Leather Wallet & Flying Cash Bills -->
        <g transform="translate(178 202) rotate(-14)">
          <rect x="0" y="10" width="46" height="32" rx="4" fill="#5c361c" stroke="#1a0e07" stroke-width="2.2"/>
          <rect x="6" y="-2" width="32" height="16" rx="2" fill="#45d47b" stroke="#134525" stroke-width="1.8"/>
          <text x="16" y="11" font-size="13" font-weight="900" fill="#10381e">$</text>
        </g>
      </svg>
    `,
  },

  givan: {
    id: 'givan',
    name: 'THE GIV AN',
    epithet: 'THE IRON BLADE',
    style: 'Slow Heavy Crutch-Sword Master',
    description:
      'A stoic Black warrior with a full afro who moves slow and fights exclusively with a heavy broadsword forged onto his crutch—no punches or kicks, only massive steel reach.',
    signatureLabel: 'BLAZING FLAME WAVE & BLACKSMITH FORGE',
    signatureDesc:
      'Special 2 fires a devastating Flame Wave that overheats & dulls his sword (dragging low). Visit either Arena Blacksmith Forge & press [R] so the blacksmith hammers & tempers the blade back to full power!',
    quote: '"One blade. One strike. Forge it hot."',
    maxHp: 1140,
    walkSpeed: 215,
    jumpVel: -670,
    width: 82,
    height: 184,
    meterName: 'BLADE EDGE',
    meterType: 'blade',
    meterColor: '#e6b85c',
    accentColor: '#ff7a24',
    stats: {
      power: 96,
      speed: 48,
      reach: 99,
      resilience: 92,
    },
    moves: {
      light: {
        name: 'Crutch-Blade Slash',
        startup: 0.14,
        active: 0.14,
        recovery: 0.18,
        damage: 74,
        chip: 14,
        hitstun: 0.34,
        blockstun: 0.18,
        knockbackX: 195,
        knockbackY: -60,
        range: 148,
        height: 54,
        offsetY: -102,
        heavy: false,
        isSword: true,
        meterGain: 0,
        meterCost: 0,
      },
      heavy: {
        name: 'Overhead Iron Cleave',
        startup: 0.25,
        active: 0.18,
        recovery: 0.3,
        damage: 156,
        chip: 28,
        hitstun: 0.48,
        blockstun: 0.26,
        knockbackX: 390,
        knockbackY: -200,
        range: 178,
        height: 92,
        offsetY: -106,
        heavy: true,
        isSword: true,
        meterGain: 0,
        meterCost: 12,
      },
      special1: {
        name: 'Crutch-Lance Thrust',
        startup: 0.2,
        active: 0.24,
        recovery: 0.28,
        damage: 162,
        chip: 30,
        hitstun: 0.5,
        blockstun: 0.26,
        knockbackX: 460,
        knockbackY: -165,
        range: 196,
        height: 56,
        offsetY: -104,
        heavy: true,
        isSword: true,
        launchVelX: 280,
        launchVelY: 0,
        meterGain: 0,
        meterCost: 22,
      },
      special2: {
        name: 'Blazing Flame Wave',
        startup: 0.28,
        active: 0.18,
        recovery: 0.36,
        damage: 210,
        chip: 40,
        hitstun: 0.58,
        blockstun: 0.3,
        knockbackX: 520,
        knockbackY: -240,
        range: 80,
        height: 112,
        offsetY: -98,
        heavy: true,
        isSword: true,
        isFlameWave: true,
        meterGain: 0,
        meterCost: 100, // Overheats & dulls the blade until honed at the Forge!
      },
    },
    portraitSvg: `
      <svg viewBox="0 0 260 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The Giv An portrait">
        <defs>
          <radialGradient id="givBg" cx="50%" cy="38%" r="72%">
            <stop offset="0%" stop-color="#4e2912"/>
            <stop offset="56%" stop-color="#1d1410"/>
            <stop offset="100%" stop-color="#090707"/>
          </radialGradient>
          <linearGradient id="givSkin" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#7c472b"/>
            <stop offset="55%" stop-color="#5a311c"/>
            <stop offset="100%" stop-color="#33180c"/>
          </linearGradient>
          <linearGradient id="givBlade" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#f2f7fa"/>
            <stop offset="50%" stop-color="#a2b4c2"/>
            <stop offset="100%" stop-color="#4d5c69"/>
          </linearGradient>
        </defs>
        <rect width="260" height="260" fill="url(#givBg)"/>
        <!-- Torchlit Temple Pillars & Forge Sparks -->
        <rect x="14" y="18" width="24" height="242" fill="#17110e" opacity="0.8"/>
        <rect x="222" y="18" width="24" height="242" fill="#17110e" opacity="0.8"/>
        <circle cx="206" cy="94" r="46" fill="#ff8424" opacity="0.22"/>
        <!-- Crutch-Mounted Broadsword Rising Behind Right Shoulder -->
        <g transform="translate(206 130) rotate(12)" stroke="#0e1217" stroke-width="2.4">
          <polygon points="0,-116 14,-82 12,42 -12,42 -14,-82" fill="url(#givBlade)"/>
          <line x1="0" y1="-96" x2="0" y2="32" stroke="#ff9436" stroke-width="3" opacity="0.85"/>
          <!-- Forged Crossguard & Crutch Shaft Mount -->
          <rect x="-24" y="38" width="48" height="10" rx="3" fill="#c89748"/>
          <rect x="-7" y="48" width="14" height="92" rx="3" fill="#637480"/>
          <path d="M-20 76 Q0 62 20 76 L16 88 Q0 76 -16 88 Z" fill="#2d353c"/>
        </g>
        <!-- Full Sculptural Natural Afro -->
        <g fill="#140f0e" stroke="#080606" stroke-width="2">
          <circle cx="130" cy="64" r="54"/>
          <circle cx="88" cy="72" r="24"/>
          <circle cx="172" cy="72" r="24"/>
          <circle cx="104" cy="36" r="24"/>
          <circle cx="156" cy="36" r="24"/>
        </g>
        <!-- Weathered Dark & Gold-Trimmed Sleeveless Coat -->
        <path d="M36 260 L58 168 Q88 144 130 144 Q172 144 202 168 L224 260 Z" fill="#23201e" stroke="#0d0b0a" stroke-width="3"/>
        <path d="M96 146 L130 222 L164 146 L176 154 L130 242 L84 154 Z" fill="#c89748"/>
        <path d="M108 144 L152 144 L130 202 Z" fill="#171413"/>
        <!-- Neck -->
        <rect x="110" y="118" width="40" height="34" rx="10" fill="url(#givSkin)"/>
        <!-- Stoic Strong Face -->
        <path d="M90 82 Q90 46 130 46 Q170 46 170 82 L165 116 Q158 142 130 146 Q102 142 95 116 Z" fill="url(#givSkin)" stroke="#1f0e08" stroke-width="2.4"/>
        <!-- Sharp Hairline Edge & Sculpted Goatee -->
        <path d="M92 66 Q130 58 168 66 L166 52 Q130 42 94 52 Z" fill="#140f0e"/>
        <path d="M110 124 Q130 116 150 124 L145 142 Q130 148 115 142 Z" fill="#18110e"/>
        <!-- Focused Brows & Calm Intense Eyes -->
        <path d="M101 84 L122 88" stroke="#140d0a" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M159 84 L138 88" stroke="#140d0a" stroke-width="4.5" stroke-linecap="round"/>
        <ellipse cx="112" cy="94" rx="6.5" ry="3.3" fill="#fff"/>
        <ellipse cx="148" cy="94" rx="6.5" ry="3.3" fill="#fff"/>
        <circle cx="113" cy="94" r="2.7" fill="#17100c"/>
        <circle cx="147" cy="94" r="2.7" fill="#17100c"/>
        <!-- Nose & Stoic Mouth -->
        <path d="M124 108 Q130 113 136 108" fill="none" stroke="#2c140a" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M118 124 Q130 123 142 124" fill="none" stroke="#36180f" stroke-width="2.6" stroke-linecap="round"/>
      </svg>
    `,
  },

  thejerm: {
    id: 'thejerm',
    name: 'THE JERM',
    epithet: 'THE FINAL BOSS',
    isBoss: true,
    style: 'OP Boss · Spectral Coworker Summoner',
    description:
      'A massively jacked, square-jawed boss in a deep teal polo shirt, blue mirrored wraparound shades, swept-back golden-brown hair, and a trimmed goatee—barely moving while summoning ghost coworkers to fight for him.',
    signatureLabel: 'BOSS POWER & POWERPOINT INSTANT K.O.',
    signatureDesc:
      'OP boss HP & poise. Press [R] to sip coffee & charge Boss Power—at 100%, press [T] for a 30-hit PowerPoint Cutscene + Coffee Sip INSTANT K.O.!',
    quote: '"Per my last slide—you\'re terminated."',
    maxHp: 1420,
    walkSpeed: 165,
    jumpVel: -610,
    width: 92,
    height: 192,
    meterName: 'BOSS POWER',
    meterType: 'boss',
    meterColor: '#e03c31',
    accentColor: '#ffd275',
    stats: {
      power: 100,
      speed: 35,
      reach: 100,
      resilience: 100,
    },
    moves: {
      light: {
        name: 'Intern Ghost Rush',
        startup: 0.12,
        active: 0.16,
        recovery: 0.16,
        damage: 94,
        chip: 18,
        hitstun: 0.36,
        blockstun: 0.2,
        knockbackX: 215,
        knockbackY: -75,
        range: 245,
        height: 82,
        offsetY: -102,
        heavy: false,
        isGhostSummon: true,
        ghostType: 'intern',
        meterGain: 16,
        meterCost: 0,
      },
      heavy: {
        name: 'HR Compliance Slam',
        startup: 0.2,
        active: 0.18,
        recovery: 0.24,
        damage: 168,
        chip: 32,
        hitstun: 0.5,
        blockstun: 0.28,
        knockbackX: 410,
        knockbackY: -220,
        range: 315,
        height: 112,
        offsetY: -104,
        heavy: true,
        isGhostSummon: true,
        ghostType: 'hrslam',
        meterGain: 24,
        meterCost: 0,
      },
      special1: {
        name: 'All-Hands Stampede',
        startup: 0.2,
        active: 0.18,
        recovery: 0.26,
        damage: 185,
        chip: 36,
        hitstun: 0.54,
        blockstun: 0.3,
        knockbackX: 490,
        knockbackY: -230,
        range: 95,
        height: 110,
        offsetY: -98,
        heavy: true,
        isGhostStampede: true,
        meterGain: 24,
        meterCost: 0,
      },
      special2: {
        name: 'Quarterly Review (30-Hit K.O.)',
        startup: 0.22,
        active: 0.2,
        recovery: 0.3,
        damage: 9999,
        chip: 9999,
        hitstun: 0.8,
        blockstun: 0.4,
        knockbackX: 600,
        knockbackY: -320,
        range: 760,
        height: 160,
        offsetY: -100,
        heavy: true,
        isBossUltimate: true,
        meterGain: 0,
        meterCost: 100,
      },
    },
    portraitSvg: `
      <svg viewBox="0 0 260 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The Jerm portrait">
        <defs>
          <radialGradient id="jermBg" cx="50%" cy="38%" r="72%">
            <stop offset="0%" stop-color="#193b4a"/>
            <stop offset="56%" stop-color="#141a21"/>
            <stop offset="100%" stop-color="#08090c"/>
          </radialGradient>
          <linearGradient id="jermSkin" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ebd0b0"/>
            <stop offset="60%" stop-color="#dab894"/>
            <stop offset="100%" stop-color="#b58d68"/>
          </linearGradient>
          <linearGradient id="jermHair" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#b88332"/>
            <stop offset="55%" stop-color="#966522"/>
            <stop offset="100%" stop-color="#6e4614"/>
          </linearGradient>
          <linearGradient id="jermPolo" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#116a88"/>
            <stop offset="60%" stop-color="#0b4e68"/>
            <stop offset="100%" stop-color="#062f42"/>
          </linearGradient>
          <linearGradient id="jermLens" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#2866ff"/>
            <stop offset="45%" stop-color="#10275e"/>
            <stop offset="75%" stop-color="#070a14"/>
            <stop offset="100%" stop-color="#2255e0"/>
          </linearGradient>
          <linearGradient id="jermGhost" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#9af2ff" stop-opacity="0.7"/>
            <stop offset="100%" stop-color="#38b6d9" stop-opacity="0.08"/>
          </linearGradient>
        </defs>
        <rect width="260" height="260" fill="url(#jermBg)"/>
        <!-- Boss Golden Aura Rings -->
        <circle cx="130" cy="112" r="98" fill="none" stroke="#ffd275" stroke-width="2" opacity="0.22"/>
        <circle cx="130" cy="112" r="118" fill="none" stroke="#3ec5e8" stroke-width="1.5" opacity="0.18"/>
        <!-- Spectral Office Coworker Ghost Looming Behind Right Shoulder -->
        <g opacity="0.86">
          <path d="M192 184 Q192 122 216 114 Q240 122 242 184 Q230 174 222 186 Q214 174 206 186 Q198 174 192 184 Z" fill="url(#jermGhost)" stroke="#b6f8ff" stroke-width="1.5"/>
          <circle cx="216" cy="94" r="16" fill="url(#jermGhost)" stroke="#b6f8ff" stroke-width="1.5"/>
          <polygon points="216,115 212,142 216,150 220,142" fill="#6ae4ff" opacity="0.85"/>
          <circle cx="211" cy="92" r="2" fill="#ffffff"/>
          <circle cx="221" cy="92" r="2" fill="#ffffff"/>
        </g>
        <!-- Deep Teal Short-Sleeve Fitted Polo Shirt & Broad Muscular Shoulders -->
        <path d="M14 260 L34 176 Q74 148 130 148 Q186 148 226 176 L246 260 Z" fill="url(#jermPolo)" stroke="#05212e" stroke-width="3"/>
        <!-- Polo Collar & Button Placket -->
        <path d="M78 152 L114 180 L130 164 L146 180 L182 152 Q160 144 130 144 Q100 144 78 152 Z" fill="#0d5b76" stroke="#052533" stroke-width="2.2"/>
        <path d="M124 166 L136 166 L136 212 L124 212 Z" fill="#083d52" stroke="#052533" stroke-width="1.6"/>
        <circle cx="130" cy="180" r="2.6" fill="#0e6e8f"/>
        <circle cx="130" cy="196" r="2.6" fill="#0e6e8f"/>
        <!-- Muscular Bare Forearms Crossed / Holding Coffee Mug -->
        <path d="M44 218 Q74 206 130 220 Q186 206 216 218 L210 260 L50 260 Z" fill="url(#jermSkin)" stroke="#3d281a" stroke-width="2.4"/>
        <!-- Thick Muscular Neck -->
        <path d="M90 128 L170 128 L178 164 L82 164 Z" fill="url(#jermSkin)"/>
        <!-- Ears -->
        <ellipse cx="80" cy="100" rx="8" ry="15" fill="url(#jermSkin)" stroke="#6e4d34" stroke-width="2"/>
        <ellipse cx="180" cy="100" rx="8" ry="15" fill="url(#jermSkin)" stroke="#6e4d34" stroke-width="2"/>
        <!-- Square-Jawed Stern Head -->
        <path d="M84 54 Q84 30 130 30 Q176 30 176 54 L174 136 Q168 164 130 170 Q92 164 86 136 Z" fill="url(#jermSkin)" stroke="#6b4b32" stroke-width="2.4"/>
        <!-- Swept-Back Golden-Brown / Dirty-Blond Hair (Short Tapered Sides & Brushed Top) -->
        <path d="M80 86 L80 48 Q84 22 130 20 Q176 22 180 48 L180 86 L172 78 L170 50 Q152 44 130 46 Q108 44 90 50 L88 78 Z" fill="url(#jermHair)" stroke="#4f310d" stroke-width="2.2"/>
        <!-- Combed Hair Texture Lines -->
        <path d="M94 34 Q130 28 166 34 M98 42 Q130 36 162 42" fill="none" stroke="#cf9a44" stroke-width="2" opacity="0.65" stroke-linecap="round"/>
        <!-- Furrowed Golden-Brown Eyebrows Peeking Above Shades -->
        <path d="M97 79 Q112 73 125 81" fill="none" stroke="#966522" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M163 79 Q148 73 135 81" fill="none" stroke="#966522" stroke-width="4.5" stroke-linecap="round"/>
        <!-- Hint of Stern White Eyes Peeking Just Above Lenses -->
        <path d="M98 84 Q112 79 124 85" fill="#ffffff" opacity="0.9"/>
        <path d="M162 84 Q148 79 136 85" fill="#ffffff" opacity="0.9"/>
        <!-- Sleek Sporty Wraparound Black & Cobalt-Blue Mirrored Sunglasses -->
        <path d="M78 82 L86 80 L94 86 Q112 82 130 88 Q148 82 166 86 L174 80 L182 82 L175 95 L168 102 Q150 112 135 104 L130 98 L125 104 Q110 112 92 102 L85 95 Z" fill="#0d0e12" stroke="#040507" stroke-width="2"/>
        <!-- Reflective Blue Mirrored Lenses -->
        <path d="M90 90 Q110 85 125 91 Q122 104 104 104 Q92 102 90 90 Z" fill="url(#jermLens)"/>
        <path d="M170 90 Q150 85 135 91 Q138 104 156 104 Q168 102 170 90 Z" fill="url(#jermLens)"/>
        <!-- Crisp Blue Lens Glints -->
        <path d="M94 94 L106 89 L110 92 L97 98 Z" fill="#6eb2ff" opacity="0.72"/>
        <path d="M148 96 L162 89 L166 93 L152 100 Z" fill="#6eb2ff" opacity="0.72"/>
        <!-- Nose & Stern Frown -->
        <path d="M123 114 Q130 118 137 114" fill="none" stroke="#6e4b32" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M122 132 Q130 129 138 133" fill="none" stroke="#362216" stroke-width="2.6" stroke-linecap="round"/>
        <!-- Tiny Soul Patch + Trimmed Sandy-Brown Chin Goatee -->
        <polygon points="124,142 136,142 130,148" fill="#966522"/>
        <path d="M104 148 Q118 158 130 158 Q142 158 156 148 Q152 166 130 172 Q108 166 104 148 Z" fill="url(#jermHair)" stroke="#5c3a10" stroke-width="1.4"/>
        <!-- Steaming Ceramic Boss Coffee Mug Held in Foreground -->
        <g transform="translate(14 186)">
          <path d="M16 -4 Q11 -13 18 -22 M27 -6 Q32 -15 25 -24" fill="none" stroke="#fff5e0" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/>
          <path d="M40 14 Q52 14 52 26 Q52 38 40 38" fill="none" stroke="#e8e2d8" stroke-width="4.5"/>
          <rect x="4" y="6" width="38" height="44" rx="5" fill="#f5f0e6" stroke="#1b1512" stroke-width="2.4"/>
          <rect x="4" y="19" width="38" height="12" fill="#0d5b76"/>
          <text x="23" y="29" font-size="9" font-weight="900" text-anchor="middle" fill="#ffd275">BOSS</text>
        </g>
      </svg>
    `,
  },
};

export const FIGHTER_LIST = [
  FIGHTERS.voss,
  FIGHTERS.ken,
  FIGHTERS.shanet,
  FIGHTERS.harpeeer,
  FIGHTERS.givan,
  FIGHTERS.thejerm,
];
