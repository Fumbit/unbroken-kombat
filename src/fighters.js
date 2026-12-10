// Fighter Definitions, Moveset Frame Data & Custom Arcade Portraits

export const FIGHTERS = {
  voss: {
    id: 'voss',
    name: 'VOSS',
    epithet: 'THE IRON PENDULUM',
    style: 'Crutch-Vaulting Kick Specialist',
    description:
      'Turns twin forged-titanium forearm crutches into precision fulcrums, launching rapid sweeping kicks and airborne dropkicks from unexpected angles.',
    signatureLabel: 'MOMENTUM & CRUTCH VAULT',
    signatureDesc:
      'Landing kicks & vaults builds Momentum. At 50%+ Momentum, Specials trigger EX Kinetic Overdrive.',
    quote: '"Steel bends. Willpower doesn\'t."',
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
            <stop offset="0%" stop-color="#4e2318"/>
            <stop offset="55%" stop-color="#1e1310"/>
            <stop offset="100%" stop-color="#0a0807"/>
          </radialGradient>
          <linearGradient id="vossSkin" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#e3b189"/>
            <stop offset="55%" stop-color="#c48a62"/>
            <stop offset="100%" stop-color="#7c4b30"/>
          </linearGradient>
          <linearGradient id="vossSteel" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#dbe9f2"/>
            <stop offset="48%" stop-color="#7f97a8"/>
            <stop offset="100%" stop-color="#3a4c59"/>
          </linearGradient>
          <linearGradient id="vossGi" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#353130"/>
            <stop offset="100%" stop-color="#171414"/>
          </linearGradient>
        </defs>
        <rect width="260" height="260" fill="url(#vossBg)"/>
        <!-- Torchlight glow pillars -->
        <rect x="14" y="18" width="24" height="242" fill="#17110e" opacity="0.8"/>
        <rect x="222" y="18" width="24" height="242" fill="#17110e" opacity="0.8"/>
        <circle cx="38" cy="110" r="36" fill="#ff7b24" opacity="0.18"/>
        <circle cx="222" cy="110" r="36" fill="#ff7b24" opacity="0.18"/>
        <!-- Twin Titanium Crutches behind/flanking -->
        <g stroke="#0e1419" stroke-width="2">
          <rect x="34" y="106" width="12" height="162" rx="4" transform="rotate(-14 40 185)" fill="url(#vossSteel)"/>
          <path d="M22 128 Q42 108 60 124 L54 136 Q41 124 28 139 Z" fill="url(#vossSteel)"/>
          <rect x="210" y="96" width="12" height="168" rx="4" transform="rotate(10 216 180)" fill="url(#vossSteel)"/>
          <path d="M196 116 Q216 98 234 114 L228 126 Q216 114 202 128 Z" fill="url(#vossSteel)"/>
        </g>
        <!-- Shoulders & Athletic Torso -->
        <path d="M46 260 L64 168 Q88 144 130 144 Q172 144 196 168 L214 260 Z" fill="url(#vossGi)" stroke="#0d0b0a" stroke-width="3"/>
        <!-- Crimson Gi Lapels -->
        <path d="M98 146 L132 214 L112 222 L78 156 Z" fill="#b8252a"/>
        <path d="M162 146 L128 214 L148 222 L182 156 Z" fill="#921a1e"/>
        <!-- Chest / Neck -->
        <path d="M108 140 L152 140 L130 198 Z" fill="url(#vossSkin)"/>
        <rect x="114" y="114" width="32" height="36" rx="10" fill="url(#vossSkin)"/>
        <!-- Muscular Arms & Forearm Wraps -->
        <path d="M64 170 Q42 192 48 234 L76 238 Q76 206 86 184 Z" fill="url(#vossSkin)"/>
        <path d="M196 170 Q218 192 212 234 L184 238 Q184 206 174 184 Z" fill="url(#vossSkin)"/>
        <rect x="44" y="216" width="32" height="22" rx="4" fill="#d8cdb8" opacity="0.9"/>
        <rect x="184" y="216" width="32" height="22" rx="4" fill="#d8cdb8" opacity="0.9"/>
        <!-- Head -->
        <path d="M94 74 Q94 36 130 36 Q166 36 166 74 L161 112 Q156 132 130 136 Q104 132 99 112 Z" fill="url(#vossSkin)" stroke="#24130d" stroke-width="2.5"/>
        <!-- Jaw Shadow & Cheek Scar -->
        <path d="M130 136 Q154 132 160 110 L164 78 Q154 114 130 124 Z" fill="#5a321d" opacity="0.45"/>
        <line x1="106" y1="101" x2="118" y2="107" stroke="#854533" stroke-width="2" stroke-linecap="round"/>
        <!-- Swept Dark Hair -->
        <path d="M84 82 Q78 44 108 26 Q134 14 166 30 Q184 44 178 82 Q168 60 156 54 Q146 66 134 52 Q116 66 102 56 Q92 66 84 82 Z" fill="#171413" stroke="#080707" stroke-width="2"/>
        <path d="M104 28 L124 44 L138 22 L152 44 L172 34" fill="none" stroke="#362c28" stroke-width="2.5"/>
        <!-- Intense Brows & Eyes -->
        <path d="M104 79 L123 84" stroke="#181210" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M156 79 L137 84" stroke="#181210" stroke-width="4.5" stroke-linecap="round"/>
        <ellipse cx="114" cy="89" rx="7" ry="3.5" fill="#fff"/>
        <ellipse cx="146" cy="89" rx="7" ry="3.5" fill="#fff"/>
        <circle cx="115" cy="89" r="2.7" fill="#1b1512"/>
        <circle cx="145" cy="89" r="2.7" fill="#1b1512"/>
        <!-- Nose & Determined Mouth -->
        <path d="M130 88 L127 104 L134 105" fill="none" stroke="#6d3d24" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M118 117 Q130 114 142 117" fill="none" stroke="#532a19" stroke-width="2.8" stroke-linecap="round"/>
        <!-- Kinetic Cyan Accent Glint on Crutches -->
        <line x1="36" y1="145" x2="48" y2="195" stroke="#55dcff" stroke-width="2.5" opacity="0.75"/>
        <line x1="218" y1="138" x2="210" y2="188" stroke="#55dcff" stroke-width="2.5" opacity="0.75"/>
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
