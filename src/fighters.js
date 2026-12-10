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
};

export const FIGHTER_LIST = [FIGHTERS.voss, FIGHTERS.ken];
