import { FIGHTERS } from './fighters.js';
import { audio } from './audio.js';

export const STAGE_W = 1280;
export const STAGE_H = 720;
export const FLOOR_Y = 612;
export const WALL_LEFT = 88;
export const WALL_RIGHT = 1192;
export const HEATER_LEFT_X = 114;
export const HEATER_RIGHT_X = 1166;
export const HEATER_RANGE = 155;
export const FORGE_LEFT_X = 215;
export const FORGE_RIGHT_X = 1065;
export const FORGE_RANGE = 135;
const GRAVITY = 1950;

export class FighterInstance {
  constructor(fighterDef, slot, startX, facing) {
    this.def = fighterDef;
    this.id = fighterDef.id;
    this.slot = slot; // 0 = P1, 1 = P2
    this.x = startX;
    this.y = FLOOR_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing; // 1 = right, -1 = left

    this.maxHp = fighterDef.maxHp;
    this.hp = fighterDef.maxHp;
    this.displayHp = fighterDef.maxHp;

    this.meter =
      fighterDef.meterType === 'metabolic' ||
      fighterDef.meterType === 'warmth' ||
      fighterDef.meterType === 'lycan' ||
      fighterDef.meterType === 'blade'
        ? 100
        : fighterDef.meterType === 'boss'
          ? 65
          : 30;
    this.maxMeter = 100;
    this.surgeTimer = 0; // Ken overdrive buff after insulin recharge
    this.lowBeepTimer = 0;

    // ShaNet retrievable shoes & warmth heater state
    this.maxShoes = 2;
    this.shoes = 2;
    this.isWarming = false;
    this.wasChilly = false;

    // Harpeeer Wolf Form / Cash-Rain state
    this.wasWolf = true;
    this.cashRainsCompleted = 0;

    // The Giv An Crutch-Blade & Arena Blacksmith Forge state
    this.isHoning = false;
    this.wasBladeDulled = false;
    this.flameWavesFired = 0;
    this.hammerAudioTimer = 0;

    // The Jerm OP Boss stats
    this.coffeeSips = 0;
    this.bossKOs = 0;

    this.state = 'idle'; // idle, walk, crouch, jump, attack, hitstun, blockstun, knockdown, vault, recharge, recover, warmup, raincash, hone, coffeesip, ultimatesip, ko, victory
    this.stateTimer = 0;
    this.animTime = 0;

    this.currentMove = null;
    this.currentMoveKey = null;
    this.moveElapsed = 0;
    this.moveHasHit = false;
    this.moveIsEx = false;
    this.invulnTimer = 0;
    this.techCooldown = 0;

    this.comboCount = 0;
    this.comboDisplayTimer = 0;
    this.maxComboLanded = 0;
    this.damageDealt = 0;
    this.rechargesCompleted = 0;
    this.vaultsUsed = 0;
    this.shoesThrown = 0;
    this.warmupsCompleted = 0;

    this.afterimages = [];
    this.flashTimer = 0;
    this.flashColor = '#ffffff';
  }

  get grounded() {
    return this.y >= FLOOR_Y - 0.5;
  }

  get isExhausted() {
    return this.def.meterType === 'metabolic' && this.meter <= 0.5;
  }

  get isLowMeter() {
    return this.def.meterType === 'metabolic' && this.meter < 25;
  }

  get isTooCold() {
    return this.def.meterType === 'warmth' && this.meter < 12;
  }

  get isChilly() {
    return this.def.meterType === 'warmth' && this.meter < 28;
  }

  get isWolfForm() {
    return this.def.meterType === 'lycan' && this.meter > 8;
  }

  get isWeakNerdy() {
    return this.def.meterType === 'lycan' && this.meter <= 8;
  }

  get isBladeDulled() {
    return this.def.meterType === 'blade' && this.meter <= 12;
  }

  get isBossReady() {
    return this.def.meterType === 'boss' && this.meter >= 100;
  }

  get isNearHeater() {
    return (
      Math.abs(this.x - HEATER_LEFT_X) <= HEATER_RANGE ||
      Math.abs(this.x - HEATER_RIGHT_X) <= HEATER_RANGE
    );
  }

  get isNearForge() {
    return (
      Math.abs(this.x - FORGE_LEFT_X) <= FORGE_RANGE ||
      Math.abs(this.x - FORGE_RIGHT_X) <= FORGE_RANGE
    );
  }

  get hurtbox() {
    let h = this.def.height;
    if (this.isWeakNerdy) {
      h = this.def.height * 0.54; // Super short crouched nerdy form!
    } else if (
      this.state === 'crouch' ||
      this.state === 'recharge' ||
      this.state === 'warmup' ||
      this.state === 'raincash' ||
      this.state === 'hone'
    ) {
      h = this.def.height * 0.72;
    }
    const w = this.isWeakNerdy ? this.def.width * 0.85 : this.def.width;
    return {
      x: this.x - w / 2,
      y: this.y - h,
      w,
      h,
    };
  }

  getActiveHitbox() {
    if (this.state !== 'attack' || !this.currentMove) return null;
    const m = this.currentMove;
    if (m.isShoeThrow || m.isFlameWave || m.isGhostStampede || m.isBossUltimate) return null; // Uses projectile or cutscene collision
    if (this.moveElapsed < m.startup || this.moveElapsed > m.startup + m.active) return null;

    let range = this.moveIsEx ? m.range * 1.15 : m.range;
    let offsetY = m.offsetY;
    if (this.isWeakNerdy) {
      range *= 0.56; // Tiny weak slap reach when out of Wolf Energy!
      offsetY = -58;
    } else if (this.isBladeDulled) {
      range *= 0.72; // Dragging dulled sword has reduced reach!
      offsetY = -66;
    }
    const w = range;
    const h = m.height;
    const x = this.facing === 1 ? this.x + 6 : this.x - 6 - w;
    const y = this.y + offsetY - h / 2;
    return { x, y, w, h };
  }

  resetForRound(startX, facing) {
    this.x = startX;
    this.y = FLOOR_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.hp = this.maxHp;
    this.displayHp = this.maxHp;
    this.meter =
      this.def.meterType === 'metabolic' ||
      this.def.meterType === 'warmth' ||
      this.def.meterType === 'lycan' ||
      this.def.meterType === 'blade'
        ? 100
        : this.def.meterType === 'boss'
          ? 65
          : 30;
    this.surgeTimer = 0;
    this.lowBeepTimer = 0;
    this.shoes = this.maxShoes;
    this.isWarming = false;
    this.wasChilly = false;
    this.wasWolf = true;
    this.isHoning = false;
    this.wasBladeDulled = false;
    this.hammerAudioTimer = 0;
    this.state = 'idle';
    this.stateTimer = 0;
    this.currentMove = null;
    this.currentMoveKey = null;
    this.moveElapsed = 0;
    this.moveHasHit = false;
    this.moveIsEx = false;
    this.invulnTimer = 0;
    this.techCooldown = 0;
    this.comboCount = 0;
    this.comboDisplayTimer = 0;
    this.afterimages = [];
    this.flashTimer = 0;
  }
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export class KombatEngine {
  constructor(onMatchComplete) {
    this.onMatchComplete = onMatchComplete;
    this.mode = 'attract'; // attract | fight
    this.is2P = false;
    this.difficulty = 'warrior';

    this.fighters = [
      new FighterInstance(FIGHTERS.voss, 0, 380, 1),
      new FighterInstance(FIGHTERS.ken, 1, 900, -1),
    ];

    this.round = 1;
    this.wins = [0, 0];
    this.roundTimer = 99;
    this.phase = 'intro'; // intro | active | ko | roundOver | matchOver
    this.phaseTimer = 0;

    this.hitstop = 0;
    this.slowMoTimer = 0;
    this.shakeTime = 0;
    this.shakeMag = 0;

    this.banner = { text: '', subtext: '', timer: 0, maxTimer: 1, color: '#e6ba63' };
    this.particles = [];
    this.shockwaves = [];
    this.callouts = [];
    this.projectiles = [];
    this.ghostAttacks = [];
    this.cutscene = null;
    this.droppedShoes = [];
    this.cashBills = [];
    this.streamMoneySigns = [];
    this.streamHypeTimer = 0;
    this.embers = this._createEmbers();

    this.aiDecisionTimer = [0, 0];
    this.aiIntent = [this._emptyInput(), this._emptyInput()];
    this.elapsed = 0;
  }

  get hasSpaceHeaters() {
    return this.fighters.some((f) => f.id === 'shanet');
  }

  get hasStreamerDesk() {
    return this.fighters.some((f) => f.id === 'harpeeer');
  }

  get hasForgeAnvils() {
    return this.fighters.some((f) => f.id === 'givan');
  }

  _createEmbers() {
    const arr = [];
    for (let i = 0; i < 42; i++) {
      arr.push({
        x: Math.random() * STAGE_W,
        y: Math.random() * STAGE_H,
        vx: (Math.random() - 0.5) * 26,
        vy: -18 - Math.random() * 44,
        size: 1.5 + Math.random() * 3,
        alpha: 0.25 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return arr;
  }

  _emptyInput() {
    return {
      left: false,
      right: false,
      up: false,
      down: false,
      light: false,
      heavy: false,
      special1: false,
      special2: false,
      tech: false,
    };
  }

  startAttract() {
    this.mode = 'attract';
    this.fighters = [
      new FighterInstance(FIGHTERS.voss, 0, 360, 1),
      new FighterInstance(FIGHTERS.ken, 1, 920, -1),
    ];
    this.phase = 'active';
    this.roundTimer = 99;
    this.particles = [];
    this.shockwaves = [];
    this.callouts = [];
    this.projectiles = [];
    this.ghostAttacks = [];
    this.cutscene = null;
    this.droppedShoes = [];
    this.cashBills = [];
    this.streamMoneySigns = [];
    this.streamHypeTimer = 0;
    this.banner.timer = 0;
  }

  startMatch(p1Id, p2Id, is2P, difficulty = 'warrior') {
    this.mode = 'fight';
    this.is2P = is2P;
    this.difficulty = difficulty;
    this.fighters = [
      new FighterInstance(FIGHTERS[p1Id], 0, 360, 1),
      new FighterInstance(FIGHTERS[p2Id], 1, 920, -1),
    ];
    this.round = 1;
    this.wins = [0, 0];
    this._startRound();
  }

  _startRound() {
    this.fighters[0].resetForRound(360, 1);
    this.fighters[1].resetForRound(920, -1);
    this.roundTimer = 99;
    this.phase = 'intro';
    this.phaseTimer = 1.85;
    this.hitstop = 0;
    this.slowMoTimer = 0;
    this.particles = [];
    this.shockwaves = [];
    this.callouts = [];
    this.projectiles = [];
    this.ghostAttacks = [];
    this.cutscene = null;
    this.droppedShoes = [];
    this.cashBills = [];
    this.streamMoneySigns = [];
    this.streamHypeTimer = 0;
    this.setBanner(`ROUND ${this.round}`, 'READY YOUR STANCE', 1.2, '#e6ba63');
    audio.playGong();
  }

  setBanner(text, subtext = '', duration = 1.3, color = '#e6ba63') {
    this.banner = { text, subtext, timer: duration, maxTimer: duration, color };
  }

  spawnCallout(x, y, text, color = '#f4e6cc') {
    let adjustedY = y;
    for (const existing of this.callouts) {
      if (Math.abs(existing.x - x) < 130 && Math.abs(existing.y - adjustedY) < 28) {
        adjustedY -= 28;
      }
    }
    this.callouts.push({ x, y: adjustedY, text, color, life: 0.95, maxLife: 0.95, vy: -52 });
  }

  spawnSparks(x, y, color, count = 14, speed = 380) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = speed * (0.35 + Math.random() * 0.85);
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        size: 2.5 + Math.random() * 4.5,
        color,
        life: 0.25 + Math.random() * 0.35,
        maxLife: 0.55,
        gravity: 680,
      });
    }
  }

  spawnShockwave(x, y, color, maxRadius = 110, lineWidth = 5) {
    this.shockwaves.push({
      x,
      y,
      color,
      radius: 12,
      maxRadius,
      lineWidth,
      life: 0.32,
      maxLife: 0.32,
    });
  }

  triggerShake(magnitude, duration) {
    this.shakeMag = Math.max(this.shakeMag, magnitude);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  update(rawDt, p1Input, p2Input) {
    const dt = Math.min(rawDt, 0.05);
    this.elapsed += dt;
    this._updateEmbers(dt);
    this._updateCashAndStream(dt);
    this._updateGhostAttacks(dt);

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeMag = 0;
    }

    if (this.banner.timer > 0) {
      this.banner.timer = Math.max(0, this.banner.timer - dt);
    }

    // THE JERM Boss Ultimate PowerPoint Cutscene!
    if (this.cutscene && this.cutscene.active) {
      this._updateParticles(dt);
      this._updateBossCutscene(dt);
      return;
    }

    // Slow motion on KO finish
    let simDt = dt;
    if (this.slowMoTimer > 0) {
      this.slowMoTimer = Math.max(0, this.slowMoTimer - dt);
      simDt = dt * 0.28;
    }

    // Hitstop freeze frames
    if (this.hitstop > 0) {
      this.hitstop = Math.max(0, this.hitstop - dt);
      this._updateParticles(simDt * 0.35);
      return;
    }

    this._updateParticles(simDt);

    // Attract mode subtle dramatic arena demo
    if (this.mode === 'attract') {
      const ai0 = this._computeAI(0, dt, 'novice', true);
      const ai1 = this._computeAI(1, dt, 'novice', true);
      this._updateFighter(this.fighters[0], this.fighters[1], ai0, simDt);
      this._updateFighter(this.fighters[1], this.fighters[0], ai1, simDt);
      this._updateProjectiles(simDt);
      this._updateDroppedShoes(simDt);
      this._resolvePushboxes();
      this._resolveCombat();
      // Keep HP topped up in attract mode
      this.fighters.forEach((f) => {
        if (f.hp < f.maxHp * 0.35) f.hp = f.maxHp;
      });
      return;
    }

    // Round phase machine
    if (this.phase === 'intro') {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0.65 && this.banner.text !== 'FIGHT!') {
        this.setBanner('FIGHT!', '', 0.72, '#e03c31');
        audio.playWhoosh(1.2);
      }
      if (this.phaseTimer <= 0) {
        this.phase = 'active';
      }
      this.fighters.forEach((f) => {
        f.animTime += dt;
      });
      return;
    }

    if (this.phase === 'ko' || this.phase === 'roundOver') {
      this.phaseTimer -= dt;
      this._updateFighter(this.fighters[0], this.fighters[1], this._emptyInput(), simDt);
      this._updateFighter(this.fighters[1], this.fighters[0], this._emptyInput(), simDt);
      this._updateProjectiles(simDt);
      this._resolvePushboxes();
      if (this.phaseTimer <= 0) {
        if (this.wins[0] >= 2 || this.wins[1] >= 2) {
          this.phase = 'matchOver';
          const winnerIdx = this.wins[0] >= 2 ? 0 : 1;
          if (this.onMatchComplete) {
            this.onMatchComplete(winnerIdx, this.fighters[winnerIdx], this.fighters[1 - winnerIdx], this.wins);
          }
        } else {
          this.round += 1;
          this._startRound();
        }
      }
      return;
    }

    if (this.phase === 'matchOver') {
      this.fighters.forEach((f) => {
        f.animTime += dt;
      });
      return;
    }

    // Active combat tick
    this.roundTimer = Math.max(0, this.roundTimer - simDt);

    const input0 = p1Input;
    const input1 = this.is2P ? p2Input : this._computeAI(1, dt, this.difficulty, false);

    this._updateFighter(this.fighters[0], this.fighters[1], input0, simDt);
    this._updateFighter(this.fighters[1], this.fighters[0], input1, simDt);
    this._updateProjectiles(simDt);
    this._updateDroppedShoes(simDt);
    this._resolvePushboxes();
    this._resolveCombat();

    // Check KO or Timeout
    if (this.fighters[0].hp <= 0 || this.fighters[1].hp <= 0) {
      this._finishRoundByKO();
    } else if (this.roundTimer <= 0) {
      this._finishRoundByTimeout();
    }
  }

  _updateFighter(f, opp, inp, dt) {
    f.animTime += dt;
    f.displayHp += (f.hp - f.displayHp) * Math.min(1, dt * 8);
    if (f.invulnTimer > 0) f.invulnTimer = Math.max(0, f.invulnTimer - dt);
    if (f.techCooldown > 0) f.techCooldown = Math.max(0, f.techCooldown - dt);
    if (f.flashTimer > 0) f.flashTimer = Math.max(0, f.flashTimer - dt);
    if (f.surgeTimer > 0) f.surgeTimer = Math.max(0, f.surgeTimer - dt);
    if (f.comboDisplayTimer > 0) {
      f.comboDisplayTimer = Math.max(0, f.comboDisplayTimer - dt);
      if (f.comboDisplayTimer === 0) f.comboCount = 0;
    }

    // Update afterimages
    for (let i = f.afterimages.length - 1; i >= 0; i--) {
      f.afterimages[i].alpha -= dt * 3.4;
      if (f.afterimages[i].alpha <= 0) f.afterimages.splice(i, 1);
    }

    // Ken passive Metabolic Meter drain during active fight
    if (this.phase === 'active' && f.def.meterType === 'metabolic' && f.state !== 'recharge') {
      const drainRate = f.surgeTimer > 0 ? 1.8 : 3.5;
      f.meter = Math.max(0, f.meter - drainRate * dt);
      if (f.meter < 25 && this.mode === 'fight') {
        f.lowBeepTimer -= dt;
        if (f.lowBeepTimer <= 0) {
          f.lowBeepTimer = 1.35;
          audio.playLowMeterBeep();
        }
      }
    }

    // ShaNet Warmth cooling & automatic Space Heater warm-up on either side of arena
    if (this.phase === 'active' && f.def.meterType === 'warmth' && f.state !== 'ko') {
      if (f.isNearHeater && f.grounded) {
        f.isWarming = true;
        const rate = f.state === 'warmup' ? 78 : 34;
        const prev = f.meter;
        f.meter = Math.min(f.maxMeter, f.meter + rate * dt);
        if (Math.random() < 0.35 && f.meter < 99) {
          this.particles.push({
            x: f.x + (Math.random() - 0.5) * 52,
            y: f.y - 20 - Math.random() * 65,
            vx: (Math.random() - 0.5) * 18,
            vy: -75 - Math.random() * 55,
            size: 3.2,
            color: '#ff9038',
            life: 0.36,
            maxLife: 0.36,
            gravity: -35,
          });
        }
        if (f.wasChilly && prev < 98 && f.meter >= 98) {
          f.wasChilly = false;
          f.warmupsCompleted += 1;
          audio.playWarmUp();
          this.spawnCallout(f.x, f.y - 190, 'WARMED UP!', '#ffad42');
          this.spawnShockwave(f.x, f.y - 90, '#f27824', 115, 5);
        }
      } else {
        f.isWarming = false;
        f.meter = Math.max(0, f.meter - 3.6 * dt);
        if (f.meter < 28) {
          f.wasChilly = true;
          if (Math.random() < 0.22) {
            this.particles.push({
              x: f.x + (Math.random() - 0.5) * 44,
              y: f.y - 70 - Math.random() * 75,
              vx: (Math.random() - 0.5) * 24,
              vy: -25 - Math.random() * 20,
              size: 2.8,
              color: '#8fdcff',
              life: 0.4,
              maxLife: 0.4,
              gravity: 30,
            });
          }
        }
      }
    }

    // Harpeeer Wolf Energy drain & Wolf -> Weak Nerdy Form transition
    if (this.phase === 'active' && f.def.meterType === 'lycan' && f.state !== 'raincash' && f.state !== 'ko') {
      if (f.meter > 0) {
        f.meter = Math.max(0, f.meter - 4.2 * dt);
      }
      if (f.isWeakNerdy && f.wasWolf) {
        f.wasWolf = false;
        audio.playLowMeterBeep();
        this.spawnSparks(f.x, f.y - 80, '#b5a898', 18, 280);
        this.spawnCallout(f.x, f.y - 165, 'WOLF POWER EMPTY! [R] RAIN CASH', '#45d47b');
      }
    }

    // The Giv An Arena Blacksmith Forge blade repair & dulled-blade dragging smoke/sparks
    if (this.phase === 'active' && f.def.meterType === 'blade' && f.state !== 'ko') {
      if (f.hammerAudioTimer > 0) f.hammerAudioTimer = Math.max(0, f.hammerAudioTimer - dt);

      if (f.isNearForge && f.grounded && f.meter < 100) {
        f.isHoning = true;
        const rate = f.state === 'hone' ? 90 : 36;
        const prev = f.meter;
        f.meter = Math.min(f.maxMeter, f.meter + rate * dt);

        const nearestForgeX =
          Math.abs(f.x - FORGE_LEFT_X) <= Math.abs(f.x - FORGE_RIGHT_X) ? FORGE_LEFT_X : FORGE_RIGHT_X;
        const forgeDir = nearestForgeX < 640 ? 1 : -1;
        const anvilX = nearestForgeX + forgeDir * 12;
        const anvilY = FLOOR_Y - 40;

        if (f.hammerAudioTimer <= 0 && this.mode === 'fight') {
          audio.playAnvilStrike();
          f.hammerAudioTimer = f.state === 'hone' ? 0.24 : 0.44;
          this.spawnSparks(anvilX, anvilY, '#ffd275', f.state === 'hone' ? 9 : 5, 240);
        }

        if (Math.random() < (f.state === 'hone' ? 0.55 : 0.25)) {
          this.particles.push({
            x: anvilX + (Math.random() - 0.5) * 20,
            y: anvilY - Math.random() * 14,
            vx: (Math.random() - 0.5) * 160,
            vy: -95 - Math.random() * 95,
            size: 2.8,
            color: Math.random() < 0.5 ? '#ffd275' : '#ff8c2b',
            life: 0.3,
            maxLife: 0.3,
            gravity: 340,
          });
        }
        if (prev < 98 && f.meter >= 98) {
          f.wasBladeDulled = false;
          audio.playWhetstoneSharpen();
          this.spawnCallout(f.x, f.y - 190, 'BLADE REFORGED!', '#ffd275');
          this.spawnShockwave(anvilX, anvilY, '#ff9c3b', 135, 5);
        }
      } else {
        f.isHoning = false;
        // Faint smoke/sparks trailing off the dulled blade dragging along the stone floor!
        if (f.isBladeDulled && f.grounded && Math.random() < (f.state === 'walk' ? 0.35 : 0.14)) {
          this.particles.push({
            x: f.x + f.facing * 42 + (Math.random() - 0.5) * 18,
            y: FLOOR_Y - 6,
            vx: -f.facing * (20 + Math.random() * 40),
            vy: -35 - Math.random() * 30,
            size: 3,
            color: f.state === 'walk' ? '#ff9442' : '#857d78',
            life: 0.34,
            maxLife: 0.34,
            gravity: -20,
          });
        }
      }
    }

    // Auto-face opponent when neutral
    if (['idle', 'walk', 'crouch'].includes(f.state) && f.grounded) {
      f.facing = opp.x >= f.x ? 1 : -1;
    }

    // State machine
    if (f.state === 'ko' || f.state === 'victory') {
      f.vx *= Math.pow(0.05, dt);
      this._applyPhysics(f, dt);
      return;
    }

    if (f.state === 'hitstun' || f.state === 'blockstun') {
      f.stateTimer -= dt;
      f.vx *= Math.pow(0.08, dt);
      this._applyPhysics(f, dt);
      if (f.stateTimer <= 0 && f.grounded) {
        f.state = 'idle';
      }
      return;
    }

    if (f.state === 'knockdown') {
      f.stateTimer -= dt;
      f.vx *= Math.pow(0.06, dt);
      this._applyPhysics(f, dt);
      if (f.stateTimer <= 0 && f.grounded) {
        f.state = 'idle';
        f.invulnTimer = 0.28;
      }
      return;
    }

    // VOSS Crutch Vault Dash
    if (f.state === 'vault') {
      f.stateTimer -= dt;
      if (Math.random() < 0.65) {
        f.afterimages.push({ x: f.x, y: f.y, facing: f.facing, alpha: 0.45, state: 'vault' });
      }
      this._applyPhysics(f, dt);
      if (f.stateTimer <= 0) {
        f.state = f.grounded ? 'idle' : 'jump';
        f.vx *= 0.4;
      }
      return;
    }

    // KEN Insulin Recharge Stance
    if (f.state === 'recharge') {
      f.stateTimer += dt;
      f.vx *= Math.pow(0.02, dt);
      this._applyPhysics(f, dt);

      const castTime = 1.05;
      if (Math.random() < 0.45) {
        this.particles.push({
          x: f.x + (Math.random() - 0.5) * 56,
          y: f.y - 25 - Math.random() * 90,
          vx: (Math.random() - 0.5) * 20,
          vy: -70 - Math.random() * 60,
          size: 3,
          color: '#2ec986',
          life: 0.35,
          maxLife: 0.35,
          gravity: -40,
        });
      }

      if (f.stateTimer >= castTime) {
        f.meter = 100;
        f.surgeTimer = 5.5;
        f.hp = Math.min(f.maxHp, f.hp + 60);
        f.rechargesCompleted += 1;
        f.state = 'idle';
        f.stateTimer = 0;
        f.flashColor = '#2ec986';
        f.flashTimer = 0.25;
        audio.playRechargeComplete();
        this.spawnShockwave(f.x, f.y - 80, '#2ec986', 175, 7);
        this.spawnSparks(f.x, f.y - 80, '#5ef2b2', 22, 340);
        this.spawnCallout(f.x, f.y - 190, 'SURGE RECHARGED!', '#5ef2b2');
        this.triggerShake(7, 0.18);

        // Push back close-range opponent with Surge shockwave
        const dist = Math.abs(opp.x - f.x);
        if (dist < 185 && opp.state !== 'ko' && opp.invulnTimer <= 0) {
          const dir = opp.x >= f.x ? 1 : -1;
          opp.vx = dir * 420;
          opp.vy = -180;
          opp.state = 'hitstun';
          opp.stateTimer = 0.3;
        }
      }
      return;
    }

    // SHANET Shoe Recovery Stance (snaps dropped shoes back so she can throw again!)
    if (f.state === 'recover') {
      f.stateTimer -= dt;
      f.vx *= Math.pow(0.03, dt);
      this._applyPhysics(f, dt);
      if (f.stateTimer <= 0) {
        this._recoverAllShoesFor(f);
        f.state = 'idle';
      }
      return;
    }

    // SHANET Quick Space Heater Warm-Up Huddle
    if (f.state === 'warmup') {
      f.stateTimer -= dt;
      f.vx *= Math.pow(0.03, dt);
      this._applyPhysics(f, dt);
      if (f.stateTimer <= 0 || f.meter >= 99.5) {
        if (f.shoes < f.maxShoes) {
          this._recoverAllShoesFor(f);
        }
        f.state = 'idle';
      }
      return;
    }

    // HARPEEER Make It Rain Stance (pulls out wallet & rains cash toward his wife's stream!)
    if (f.state === 'raincash') {
      f.stateTimer += dt;
      f.vx *= Math.pow(0.02, dt);
      this._applyPhysics(f, dt);
      this.streamHypeTimer = Math.max(this.streamHypeTimer, 0.5);

      const castTime = 1.05;
      // Shower green dollar bills from Harpeeer's wallet up toward the background streaming desk (640, 420)
      if (Math.random() < 0.65) {
        const targetX = 640 + (Math.random() - 0.5) * 140;
        const targetY = 410 + (Math.random() - 0.5) * 45;
        const dx = targetX - f.x;
        const dy = targetY - (f.y - 60);
        this.cashBills.push({
          x: f.x + (Math.random() - 0.5) * 26,
          y: f.y - 62,
          vx: dx * 1.35 + (Math.random() - 0.5) * 90,
          vy: dy * 1.35 - 120 - Math.random() * 80,
          rot: (Math.random() - 0.5) * 1.4,
          spin: (Math.random() - 0.5) * 10,
          life: 0.78,
          maxLife: 0.78,
        });
      }

      if (f.stateTimer >= castTime) {
        f.meter = 100;
        f.wasWolf = true;
        f.cashRainsCompleted += 1;
        f.state = 'idle';
        f.stateTimer = 0;
        f.flashColor = '#e8a236';
        f.flashTimer = 0.28;
        this.streamHypeTimer = 2.0;
        audio.playCashRain();
        audio.playWolfHowl();
        this.spawnShockwave(f.x, f.y - 90, '#e8a236', 185, 7);
        this.spawnSparks(f.x, f.y - 90, '#45d47b', 20, 340);
        this.spawnCallout(f.x, f.y - 190, 'WOLF FORM UNLEASHED!', '#ffb838');
        this.triggerShake(9, 0.2);

        // Transformation howl pushes back close opponents!
        const dist = Math.abs(opp.x - f.x);
        if (dist < 185 && opp.state !== 'ko' && opp.invulnTimer <= 0) {
          const dir = opp.x >= f.x ? 1 : -1;
          opp.vx = dir * 420;
          opp.vy = -185;
          opp.state = 'hitstun';
          opp.stateTimer = 0.3;
        }
      }
      return;
    }

    // THE GIV AN Whetstone Forge Honing Stance (rapidly sharpens & cools blade back to 100%)
    if (f.state === 'hone') {
      f.stateTimer -= dt;
      f.vx *= Math.pow(0.03, dt);
      this._applyPhysics(f, dt);
      if (f.stateTimer <= 0 || f.meter >= 99.5) {
        f.state = 'idle';
      }
      return;
    }

    // THE JERM Executive Coffee Sip (smug sip charges +40 Boss Power & heals +50 HP!)
    if (f.state === 'coffeesip') {
      f.stateTimer += dt;
      f.vx *= Math.pow(0.02, dt);
      this._applyPhysics(f, dt);
      if (Math.random() < 0.45) {
        this.particles.push({
          x: f.x + f.facing * 20 + (Math.random() - 0.5) * 16,
          y: f.y - 138,
          vx: (Math.random() - 0.5) * 18,
          vy: -65 - Math.random() * 45,
          size: 3.2,
          color: '#ffe296',
          life: 0.35,
          maxLife: 0.35,
          gravity: -35,
        });
      }
      if (f.stateTimer >= 0.58) {
        f.meter = Math.min(f.maxMeter, f.meter + 40);
        f.hp = Math.min(f.maxHp, f.hp + 50);
        f.coffeeSips += 1;
        f.state = 'idle';
        f.stateTimer = 0;
        f.flashColor = '#ffd275';
        f.flashTimer = 0.22;
        this.spawnShockwave(f.x, f.y - 110, '#ffd275', 110, 4);
        this.spawnCallout(
          f.x,
          f.y - 200,
          f.meter >= 100 ? '*SIP* ULTIMATE READY [T]!' : '*SIP* +40 BOSS POWER',
          '#ffd275'
        );
      }
      return;
    }

    // Attack Execution
    if (f.state === 'attack' && f.currentMove) {
      const m = f.currentMove;
      const prevElapsed = f.moveElapsed;
      f.moveElapsed += dt;

      // Apply launch velocity / projectile / sonic cry / wolf howl / flame wave / coworker ghosts right as active frames begin
      if (prevElapsed < m.startup && f.moveElapsed >= m.startup) {
        if (m.launchVelX && !f.isWeakNerdy) f.vx = f.facing * m.launchVelX;
        if (m.launchVelY && !f.isWeakNerdy) f.vy = m.launchVelY;

        if (m.isSonic) {
          const isRoar = f.currentMoveKey === 'special1';
          audio.playSonicCry(isRoar);
          const originX = f.x + f.facing * 26;
          const originY = f.y - 134;
          this.spawnShockwave(originX + f.facing * 45, originY, '#f0b865', isRoar ? 185 : 120, 6);
          this.spawnShockwave(originX + f.facing * 120, originY, '#e87a24', isRoar ? 240 : 145, 4);
          this.triggerShake(isRoar ? 9 : 5, 0.16);
        } else if (m.isShoeThrow) {
          this._spawnShoeProjectile(f, m);
        } else if (m.isFlameWave) {
          this._spawnFlameWaveProjectile(f, m);
        } else if (m.isGhostSummon) {
          this._spawnGhostCoworkerAttack(f, m);
        } else if (m.isGhostStampede) {
          this._spawnGhostStampedeProjectile(f, m);
        } else if (m.isBossUltimate) {
          this._startBossCutscene(f, opp);
          return;
        } else if (m.isSword) {
          audio.playSwordSlash(m.heavy);
        } else if (m.isWolfSpecial) {
          audio.playWolfHowl();
          this.spawnSparks(f.x + f.facing * 24, f.y - 96, '#ffb838', 12, 280);
        } else {
          audio.playWhoosh(m.heavy ? 0.72 : 1.18);
        }
      }

      if (f.moveIsEx || f.currentMoveKey === 'special2' || f.currentMoveKey === 'special1') {
        if (Math.random() < 0.5) {
          f.afterimages.push({
            x: f.x,
            y: f.y,
            facing: f.facing,
            alpha: 0.42,
            state: 'attack',
            moveKey: f.currentMoveKey,
          });
        }
      }

      // Ground slam impact visual when Ken lands from special2
      if (
        f.id === 'ken' &&
        f.currentMoveKey === 'special2' &&
        f.moveElapsed >= m.startup &&
        f.moveElapsed < m.startup + 0.05 &&
        prevElapsed < m.startup
      ) {
        this.spawnShockwave(f.x + f.facing * 75, FLOOR_Y - 6, '#e87a24', 195, 7);
        this.spawnSparks(f.x + f.facing * 75, FLOOR_Y - 12, '#f0b865', 20, 420);
        this.triggerShake(10, 0.22);
      }

      // Friction during grounded attacks
      if (f.grounded && !m.launchVelX) {
        f.vx *= Math.pow(0.02, dt);
      } else if (f.grounded) {
        f.vx *= Math.pow(0.18, dt);
      }

      this._applyPhysics(f, dt);

      // Cancel light into heavy or special on hit for fluid combos!
      if (f.moveHasHit && f.currentMoveKey === 'light' && f.moveElapsed >= m.startup + 0.04) {
        if (inp.special1) {
          this._startAttack(f, 'special1');
          return;
        }
        if (inp.special2) {
          this._startAttack(f, 'special2');
          return;
        }
        if (inp.heavy) {
          this._startAttack(f, 'heavy');
          return;
        }
      }

      if (f.moveElapsed >= m.startup + m.active + m.recovery) {
        f.state = f.grounded ? 'idle' : 'jump';
        f.currentMove = null;
        f.currentMoveKey = null;
      }
      return;
    }

    // Neutral / Jump / Crouch / Walk — Accept Player Actions
    if (this.phase === 'active') {
      // Signature Tech / Recharge / Recover / Rain Cash / Hone Blade / Coffee Sip
      if (inp.tech && f.techCooldown <= 0 && f.grounded) {
        if (f.id === 'voss') {
          this._startVossVault(f, inp);
          return;
        }
        if (f.id === 'ken' && f.meter < 96) {
          this._startKenRecharge(f);
          return;
        }
        if (f.id === 'shanet') {
          if (this._startShanetTech(f)) return;
        }
        if (f.id === 'harpeeer' && f.meter < 96) {
          this._startHarpeeerCashRain(f);
          return;
        }
        if (f.id === 'givan') {
          if (this._startGivAnHone(f)) return;
        }
        if (f.id === 'thejerm') {
          this._startJermCoffeeSip(f);
          return;
        }
      }

      // Attacks (prioritize specials -> heavy -> light)
      if (inp.special2) {
        if (this._startAttack(f, 'special2')) return;
      } else if (inp.special1) {
        if (this._startAttack(f, 'special1')) return;
      } else if (inp.heavy) {
        if (this._startAttack(f, 'heavy')) return;
      } else if (inp.light) {
        if (this._startAttack(f, 'light')) return;
      }

      // Movement
      const speedMult =
        f.isWeakNerdy ? 0.76 : f.isLowMeter || f.isTooCold ? 0.82 : f.surgeTimer > 0 ? 1.12 : 1.0;
      const moveSpeed = f.def.walkSpeed * speedMult;

      if (f.grounded) {
        if (inp.up) {
          f.vy = f.def.jumpVel;
          f.vx = (inp.right ? 1 : inp.left ? -1 : 0) * moveSpeed * 0.9;
          f.state = 'jump';
          audio.playWhoosh(1.4);
        } else if (inp.down) {
          f.vx = 0;
          f.state = 'crouch';
        } else if (inp.left && !inp.right) {
          f.vx = -moveSpeed;
          f.state = 'walk';
        } else if (inp.right && !inp.left) {
          f.vx = moveSpeed;
          f.state = 'walk';
        } else {
          f.vx = 0;
          f.state = 'idle';
        }
      } else {
        // Subtle air steering
        if (inp.left) f.vx = Math.max(-moveSpeed, f.vx - 520 * dt);
        if (inp.right) f.vx = Math.min(moveSpeed, f.vx + 520 * dt);
      }
    }

    this._applyPhysics(f, dt);
    if (f.grounded && f.state === 'jump') {
      f.state = 'idle';
      this.spawnSparks(f.x, FLOOR_Y, '#b5a28b', 5, 130);
    }
  }

  _startVossVault(f, inp) {
    const dir = inp.left ? -1 : inp.right ? 1 : f.facing;
    f.state = 'vault';
    f.stateTimer = 0.28;
    f.invulnTimer = 0.22;
    f.techCooldown = 0.72;
    f.vx = dir * 610;
    f.vy = -280;
    f.meter = Math.min(f.maxMeter, f.meter + 14);
    f.vaultsUsed += 1;
    audio.playVault();
    this.spawnSparks(f.x, FLOOR_Y - 4, '#55dcff', 10, 240);
    this.spawnCallout(f.x, f.y - 165, 'VAULT!', '#55dcff');
  }

  _startKenRecharge(f) {
    f.state = 'recharge';
    f.stateTimer = 0;
    f.vx = 0;
    f.techCooldown = 1.4;
    audio.playInjectStart();
    this.spawnCallout(f.x, f.y - 185, 'RECHARGING...', '#2ec986');
  }

  _startShanetTech(f) {
    // Near a Space Heater: rapid warm-up huddle (and also recovers shoes!)
    if (f.isNearHeater && (f.meter < 96 || f.shoes < f.maxShoes)) {
      f.state = 'warmup';
      f.stateTimer = 0.72;
      f.vx = 0;
      f.techCooldown = 0.85;
      audio.playWarmUp();
      this.spawnCallout(f.x, f.y - 185, 'WARMING UP!', '#ff9638');
      return true;
    }

    // Anywhere else: recover thrown shoes so she can throw again!
    const hasDropped = this.droppedShoes.some((s) => s.ownerSlot === f.slot);
    if (f.shoes < f.maxShoes || hasDropped) {
      f.state = 'recover';
      f.stateTimer = 0.44;
      f.vx = 0;
      f.techCooldown = 0.8;
      audio.playSelect();
      this.spawnCallout(f.x, f.y - 185, 'RECOVERING SHOES!', '#f0b865');
      return true;
    }

    // If chilly and away from heater, remind player to visit either corner Space Heater
    if (f.meter < 70 && f.flashTimer <= 0) {
      this.spawnCallout(f.x, f.y - 190, 'GO TO CORNER HEATER!', '#8fdcff');
      f.flashColor = '#8fdcff';
      f.flashTimer = 0.2;
    }
    return false;
  }

  _recoverAllShoesFor(f) {
    let recovered = 0;
    for (let i = this.droppedShoes.length - 1; i >= 0; i--) {
      if (this.droppedShoes[i].ownerSlot === f.slot) {
        const s = this.droppedShoes[i];
        this.spawnSparks(s.x, s.y - 10, '#f0b865', 8, 220);
        this.droppedShoes.splice(i, 1);
        recovered += 1;
      }
    }
    // Also recover any in-flight shoes count gap safely (only when not currently flying)
    const inFlight = this.projectiles.filter((p) => p.ownerSlot === f.slot).length;
    f.shoes = Math.min(f.maxShoes, Math.max(f.shoes + recovered, f.maxShoes - inFlight));
    this.spawnSparks(f.x, f.y - 24, '#f0b865', 10, 240);
    this.spawnCallout(f.x, f.y - 180, 'SHOES READY!', '#f0b865');
  }

  _spawnShoeProjectile(f, m) {
    f.shoes = Math.max(0, f.shoes - 1);
    f.shoesThrown += 1;
    audio.playShoeThrow();
    this.projectiles.push({
      type: 'shoe',
      ownerSlot: f.slot,
      x: f.x + f.facing * 42,
      y: f.y - 118,
      vx: f.facing * 760,
      vy: -85,
      rot: 0,
      spin: f.facing * 20,
      move: m,
      life: 1.5,
      hasHit: false,
    });
  }

  _spawnFlameWaveProjectile(f, m) {
    f.meter = 0; // Ultimate overheats & dulls the crutch-sword!
    f.wasBladeDulled = true;
    f.flameWavesFired += 1;
    audio.playFlameWave();
    this.triggerShake(13, 0.28);
    this.spawnShockwave(f.x + f.facing * 74, f.y - 98, '#ff8e2b', 165, 8);
    this.spawnSparks(f.x + f.facing * 74, f.y - 98, '#ffd275', 26, 440);
    this.spawnCallout(f.x, f.y - 196, 'BLAZING FLAME WAVE!', '#ff9c3b');
    this.spawnCallout(f.x, f.y - 166, 'BLADE OVERHEATED — VISIT FORGE!', '#d4a26a');

    this.projectiles.push({
      type: 'flamewave',
      ownerSlot: f.slot,
      x: f.x + f.facing * 82,
      y: f.y - 96,
      vx: f.facing * 640,
      vy: 0,
      rot: 0,
      spin: 0,
      facing: f.facing,
      move: m,
      life: 1.75,
      hasHit: false,
    });
  }

  _spawnGhostCoworkerAttack(f, m) {
    audio.playGhostSummon(m.heavy);
    const isHeavy = m.ghostType === 'hrslam';
    this.ghostAttacks.push({
      type: m.ghostType || 'intern',
      x: f.x + f.facing * (isHeavy ? 148 : 118),
      y: FLOOR_Y,
      facing: f.facing,
      vx: f.facing * (isHeavy ? 260 : 390),
      life: isHeavy ? 0.44 : 0.34,
      maxLife: isHeavy ? 0.44 : 0.34,
    });
    this.spawnSparks(f.x + f.facing * 85, f.y - 105, '#7deeff', isHeavy ? 18 : 10, 260);
    if (isHeavy) {
      this.spawnShockwave(f.x + f.facing * 175, FLOOR_Y - 12, '#7deeff', 130, 5);
      this.triggerShake(8, 0.16);
    }
  }

  _spawnGhostStampedeProjectile(f, m) {
    audio.playGhostSummon(true);
    this.triggerShake(10, 0.22);
    this.spawnShockwave(f.x + f.facing * 80, f.y - 95, '#7deeff', 145, 6);
    this.spawnCallout(f.x, f.y - 205, 'ALL-HANDS STAMPEDE!', '#7deeff');
    this.projectiles.push({
      type: 'ghostsquad',
      ownerSlot: f.slot,
      x: f.x + f.facing * 95,
      y: FLOOR_Y - 78,
      vx: f.facing * 690,
      vy: 0,
      rot: 0,
      spin: 0,
      facing: f.facing,
      move: m,
      life: 1.85,
      hasHit: false,
    });
  }

  _updateGhostAttacks(dt) {
    for (let i = this.ghostAttacks.length - 1; i >= 0; i--) {
      const g = this.ghostAttacks[i];
      g.x += g.vx * dt;
      g.vx *= Math.pow(0.08, dt);
      g.life -= dt;
      if (Math.random() < 0.45) {
        this.particles.push({
          x: g.x + (Math.random() - 0.5) * 44,
          y: g.y - 40 - Math.random() * 90,
          vx: -g.facing * (30 + Math.random() * 60),
          vy: -30 - Math.random() * 40,
          size: 3,
          color: '#7deeff',
          life: 0.26,
          maxLife: 0.26,
          gravity: -20,
        });
      }
      if (g.life <= 0) this.ghostAttacks.splice(i, 1);
    }
  }

  _startJermCoffeeSip(f) {
    f.state = 'coffeesip';
    f.stateTimer = 0;
    f.vx = 0;
    f.techCooldown = 0.9;
    audio.playCoffeeSip();
    this.spawnCallout(f.x, f.y - 200, 'TAKING A SIP...', '#ffe296');
  }

  _startBossCutscene(attacker, defender) {
    attacker.meter = 0;
    attacker.currentMove = null;
    attacker.currentMoveKey = null;
    attacker.state = 'idle';
    attacker.vx = 0;
    attacker.vy = 0;

    defender.currentMove = null;
    defender.currentMoveKey = null;
    defender.state = 'hitstun';
    defender.stateTimer = 5.0;
    defender.vx = 0;
    defender.vy = 0;

    // Position dramatically for the PowerPoint Cutscene!
    const fromLeft = attacker.x <= defender.x;
    attacker.x = fromLeft ? 280 : 1000;
    attacker.y = FLOOR_Y;
    attacker.facing = fromLeft ? 1 : -1;

    defender.x = fromLeft ? 835 : 445;
    defender.y = FLOOR_Y - 26;
    defender.facing = -attacker.facing;

    this.projectiles = [];
    this.ghostAttacks = [];
    this.cutscene = {
      active: true,
      attackerSlot: attacker.slot,
      defenderSlot: defender.slot,
      stage: 'intro', // intro -> flurry -> sip
      timer: 0,
      hitsLanded: 0,
      nextHitTime: 0.65,
      slideIndex: 0,
      sipPlayed: false,
      ghostFlashes: [],
    };

    audio.playBossCutsceneStart();
    this.triggerShake(14, 0.35);
    this.spawnShockwave(attacker.x, attacker.y - 110, '#ffd275', 240, 8);
    this.spawnCallout(attacker.x, attacker.y - 210, 'MANDATORY MEETING!', '#ffd275');
  }

  _updateBossCutscene(dt) {
    const cs = this.cutscene;
    if (!cs || !cs.active) return;

    const attacker = this.fighters[cs.attackerSlot];
    const defender = this.fighters[cs.defenderSlot];
    cs.timer += dt;
    attacker.animTime += dt;
    defender.animTime += dt;
    attacker.displayHp += (attacker.hp - attacker.displayHp) * Math.min(1, dt * 8);
    defender.displayHp += (defender.hp - defender.displayHp) * Math.min(1, dt * 10);
    if (defender.flashTimer > 0) defender.flashTimer = Math.max(0, defender.flashTimer - dt);
    if (attacker.flashTimer > 0) attacker.flashTimer = Math.max(0, attacker.flashTimer - dt);

    // Update ghost flurry strike flashes
    for (let i = cs.ghostFlashes.length - 1; i >= 0; i--) {
      const gf = cs.ghostFlashes[i];
      gf.life -= dt;
      gf.x += gf.vx * dt;
      gf.y += gf.vy * dt;
      if (gf.life <= 0) cs.ghostFlashes.splice(i, 1);
    }

    // STAGE 1: Dramatic Intro (0 -> 0.65s)
    if (cs.timer < 0.65) {
      cs.stage = 'intro';
      defender.y = FLOOR_Y - 26 - Math.sin((cs.timer / 0.65) * Math.PI) * 18;
      return;
    }

    // STAGE 2: 30-Hit Rapid PowerPoint Coworker Ghost Combo! (0.65s -> ~2.95s)
    if (cs.hitsLanded < 30) {
      cs.stage = 'flurry';
      defender.state = 'hitstun';
      defender.y = FLOOR_Y - 48 + Math.sin(cs.timer * 38) * 10;

      while (cs.hitsLanded < 30 && cs.timer >= cs.nextHitTime) {
        cs.hitsLanded += 1;
        cs.nextHitTime += 0.076;

        // Advance PowerPoint Slides every 7-8 hits!
        const newSlide = cs.hitsLanded >= 23 ? 3 : cs.hitsLanded >= 16 ? 2 : cs.hitsLanded >= 8 ? 1 : 0;
        if (newSlide !== cs.slideIndex) {
          cs.slideIndex = newSlide;
          audio.playSlideClick();
        }

        // Visual combo damage (keeps defender at min 1 HP so Coffee Sip lands the true Instant K.O.!)
        const hitDmg = Math.max(1, Math.floor(defender.maxHp * 0.025));
        const actualDmg = Math.max(0, Math.min(defender.hp - 1, hitDmg));
        defender.hp = Math.max(1, defender.hp - actualDmg);
        attacker.damageDealt += actualDmg;

        attacker.comboCount = cs.hitsLanded;
        attacker.comboDisplayTimer = 2.4;
        attacker.maxComboLanded = Math.max(attacker.maxComboLanded, cs.hitsLanded);

        defender.flashColor = cs.hitsLanded % 2 === 0 ? '#7deeff' : '#ffd275';
        defender.flashTimer = 0.08;

        audio.playComboFlurryHit(cs.hitsLanded);
        this.triggerShake(cs.hitsLanded === 30 ? 14 : 6, 0.09);

        // Spawn a spectral coworker ghost zipping right through the stunned opponent!
        const ang = (cs.hitsLanded * 2.35) % (Math.PI * 2);
        const startDist = 115;
        cs.ghostFlashes.push({
          x: defender.x + Math.cos(ang) * startDist,
          y: defender.y - 75 + Math.sin(ang) * 75,
          vx: -Math.cos(ang) * 680,
          vy: -Math.sin(ang) * 420,
          facing: Math.cos(ang) >= 0 ? -1 : 1,
          prop: cs.hitsLanded % 3 === 0 ? 'briefcase' : cs.hitsLanded % 3 === 1 ? 'clipboard' : 'stapler',
          life: 0.24,
          maxLife: 0.24,
        });

        this.spawnSparks(
          defender.x + (Math.random() - 0.5) * 44,
          defender.y - 88 + (Math.random() - 0.5) * 54,
          cs.hitsLanded % 2 === 0 ? '#7deeff' : '#ffd275',
          cs.hitsLanded === 30 ? 28 : 8,
          cs.hitsLanded === 30 ? 520 : 320
        );
        if (cs.hitsLanded % 5 === 0 || cs.hitsLanded === 30) {
          this.spawnShockwave(defender.x, defender.y - 85, cs.hitsLanded === 30 ? '#ff6242' : '#7deeff', 145, 6);
        }
      }
      return;
    }

    // STAGE 3: Calm Coffee Sip Finale -> INSTANT K.O.!
    cs.stage = 'sip';
    cs.slideIndex = 3; // Lock on "PERFORMANCE REVIEW: TERMINATED"
    attacker.state = 'ultimatesip';
    defender.state = 'hitstun';
    defender.y = FLOOR_Y - 38;

    const sipElapsed = cs.timer - 2.95;
    if (!cs.sipPlayed && sipElapsed >= 0.25) {
      cs.sipPlayed = true;
      attacker.coffeeSips += 1;
      audio.playCoffeeSip();
      this.spawnCallout(attacker.x, attacker.y - 210, '*SIP*', '#ffe296');
      for (let i = 0; i < 12; i++) {
        this.particles.push({
          x: attacker.x + attacker.facing * 20 + (Math.random() - 0.5) * 18,
          y: attacker.y - 144,
          vx: (Math.random() - 0.5) * 24,
          vy: -70 - Math.random() * 55,
          size: 3.5,
          color: '#fff2c2',
          life: 0.55,
          maxLife: 0.55,
          gravity: -25,
        });
      }
    }

    // Instant K.O. the moment he finishes the sip!
    if (sipElapsed >= 1.15) {
      const remaining = defender.hp;
      defender.hp = 0;
      attacker.damageDealt += remaining;
      attacker.bossKOs += 1;
      attacker.state = 'victory';
      this.spawnShockwave(defender.x, defender.y - 80, '#e03c31', 280, 10);
      this.spawnShockwave(defender.x, defender.y - 80, '#ffd275', 210, 7);
      this.spawnSparks(defender.x, defender.y - 85, '#ffd275', 40, 560);
      this.spawnCallout(defender.x, defender.y - 165, 'TERMINATED — INSTANT K.O.!', '#ff5640');
      this.cutscene = null;
      this._finishRoundByKO();
    }
  }

  _updateProjectiles(dt) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      const isFlame = p.type === 'flamewave';
      const isGhostSquad = p.type === 'ghostsquad';
      const isShoe = p.type === 'shoe';
      if (isShoe) {
        p.vy += 460 * dt;
        p.rot += p.spin * dt;
      } else if (isFlame && Math.random() < 0.75) {
        this.particles.push({
          x: p.x + (Math.random() - 0.5) * 44,
          y: p.y + (Math.random() - 0.5) * 68,
          vx: -Math.sign(p.vx) * (60 + Math.random() * 90),
          vy: -40 - Math.random() * 60,
          size: 3.5 + Math.random() * 4,
          color: Math.random() < 0.5 ? '#ff7a24' : '#ffe296',
          life: 0.28,
          maxLife: 0.28,
          gravity: -40,
        });
      } else if (isGhostSquad && Math.random() < 0.75) {
        this.particles.push({
          x: p.x + (Math.random() - 0.5) * 65,
          y: p.y + (Math.random() - 0.5) * 76,
          vx: -Math.sign(p.vx) * (50 + Math.random() * 80),
          vy: -30 - Math.random() * 50,
          size: 3.5 + Math.random() * 3.5,
          color: Math.random() < 0.5 ? '#7deeff' : '#d6fbff',
          life: 0.3,
          maxLife: 0.3,
          gravity: -20,
        });
      }

      const attacker = this.fighters[p.ownerSlot];
      const defender = this.fighters[1 - p.ownerSlot];

      const projBox = isFlame
        ? { x: p.x - 46, y: p.y - 54, w: 92, h: 108 }
        : isGhostSquad
          ? { x: p.x - 56, y: p.y - 60, w: 112, h: 120 }
          : { x: p.x - 20, y: p.y - 14, w: 40, h: 28 };

      if (!p.hasHit && defender.state !== 'ko' && defender.invulnTimer <= 0 && rectsOverlap(projBox, defender.hurtbox)) {
        p.hasHit = true;
        this._applyProjectileHit(attacker, defender, p);
        if (isShoe) {
          // Shoe bounces off and lands on arena floor for recovery!
          this.droppedShoes.push({
            ownerSlot: p.ownerSlot,
            x: Math.max(WALL_LEFT + 20, Math.min(WALL_RIGHT - 20, p.x - Math.sign(p.vx) * 28)),
            y: Math.min(FLOOR_Y - 6, p.y),
            vx: -Math.sign(p.vx) * 140,
            vy: -220,
            rot: p.rot,
            bobPhase: Math.random() * Math.PI * 2,
            pickupDelay: 0.35,
          });
        }
        this.projectiles.splice(i, 1);
        continue;
      }

      // Hit wall or floor
      if (p.x <= WALL_LEFT || p.x >= WALL_RIGHT || (isShoe && p.y >= FLOOR_Y - 6) || p.life <= 0) {
        if (isShoe) {
          this.droppedShoes.push({
            ownerSlot: p.ownerSlot,
            x: Math.max(WALL_LEFT + 18, Math.min(WALL_RIGHT - 18, p.x)),
            y: Math.min(FLOOR_Y - 6, p.y),
            vx: -Math.sign(p.vx) * 90,
            vy: p.y >= FLOOR_Y - 6 ? -120 : -60,
            rot: p.rot,
            bobPhase: Math.random() * Math.PI * 2,
            pickupDelay: 0.35,
          });
          this.spawnSparks(p.x, Math.min(FLOOR_Y - 4, p.y), '#d6a452', 6, 160);
        } else {
          this.spawnSparks(p.x, p.y, isGhostSquad ? '#7deeff' : '#ff8e2b', 18, 320);
        }
        this.projectiles.splice(i, 1);
      }
    }
  }

  _updateDroppedShoes(dt) {
    for (let i = this.droppedShoes.length - 1; i >= 0; i--) {
      const s = this.droppedShoes[i];
      if (s.pickupDelay > 0) s.pickupDelay = Math.max(0, s.pickupDelay - dt);
      if (s.y < FLOOR_Y - 6 || s.vy < 0) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 1200 * dt;
        s.rot += s.vx * 0.04 * dt;
        if (s.y >= FLOOR_Y - 6) {
          s.y = FLOOR_Y - 6;
          s.vy = 0;
          s.vx = 0;
          s.rot = 0;
        }
        s.x = Math.max(WALL_LEFT + 14, Math.min(WALL_RIGHT - 14, s.x));
      }

      // Walk-over pickup by owner once landed!
      const owner = this.fighters[s.ownerSlot];
      if (owner && owner.state !== 'ko' && s.pickupDelay <= 0 && Math.abs(owner.x - s.x) < 62 && Math.abs(owner.y - FLOOR_Y) < 42) {
        owner.shoes = Math.min(owner.maxShoes, owner.shoes + 1);
        audio.playSelect();
        this.spawnSparks(s.x, FLOOR_Y - 12, '#f0b865', 8, 190);
        this.spawnCallout(owner.x, owner.y - 175, 'SHOE PICKED UP!', '#f0b865');
        this.droppedShoes.splice(i, 1);
      }
    }
  }

  _applyProjectileHit(attacker, defender, p) {
    const m = p.move;
    const isFlame = p.type === 'flamewave';
    const isGhostSquad = p.type === 'ghostsquad';
    const hitDir = Math.sign(p.vx) || attacker.facing;
    const isHoldingBack =
      defender.state === 'walk' &&
      ((defender.facing === 1 && defender.vx < -10) || (defender.facing === -1 && defender.vx > 10));
    const canBlock =
      defender.grounded &&
      (defender.state === 'crouch' || isHoldingBack) &&
      defender.state !== 'attack' &&
      defender.state !== 'recharge' &&
      defender.state !== 'warmup' &&
      defender.state !== 'hone' &&
      defender.state !== 'coffeesip' &&
      defender.state !== 'raincash';

    if (canBlock) {
      defender.hp = Math.max(1, defender.hp - m.chip);
      defender.state = 'blockstun';
      defender.stateTimer = m.blockstun;
      defender.vx = hitDir * m.knockbackX * 0.45;
      if (defender.def.meterType === 'momentum') {
        defender.meter = Math.min(defender.maxMeter, defender.meter + 8);
      }
      if (isGhostSquad && attacker.def.meterType === 'boss') {
        attacker.meter = Math.min(attacker.maxMeter, attacker.meter + 12);
      }
      audio.playBlock();
      this.spawnSparks(p.x, p.y, isFlame ? '#ffad42' : isGhostSquad ? '#7deeff' : '#d9ecff', 14, 290);
      this.spawnCallout(p.x, p.y - 36, 'BLOCKED', '#b8d7f0');
      this.hitstop = 0.04;
      return;
    }

    const dmg = Math.round(m.damage);
    defender.hp = Math.max(0, defender.hp - dmg);
    attacker.damageDealt += dmg;
    if (isGhostSquad && attacker.def.meterType === 'boss' && m.meterGain) {
      attacker.meter = Math.min(attacker.maxMeter, attacker.meter + m.meterGain);
    }
    attacker.comboCount += 1;
    attacker.comboDisplayTimer = 1.45;
    attacker.maxComboLanded = Math.max(attacker.maxComboLanded, attacker.comboCount);

    audio.playHit(true);
    const fxColor = isFlame ? '#ff7a24' : isGhostSquad ? '#7deeff' : '#f0b865';
    this.spawnSparks(p.x, p.y, fxColor, isFlame || isGhostSquad ? 28 : 18, isFlame || isGhostSquad ? 490 : 420);
    this.spawnShockwave(p.x, p.y, fxColor, isFlame || isGhostSquad ? 145 : 80, isFlame || isGhostSquad ? 7 : 4);
    this.spawnCallout(
      p.x,
      p.y - 42,
      isFlame ? 'BLAZING IMPACT!' : isGhostSquad ? 'ALL-HANDS TRAMPLE!' : 'SHOE SMACK!',
      fxColor
    );
    this.hitstop = isFlame || isGhostSquad ? 0.095 : 0.065;
    this.triggerShake(isFlame || isGhostSquad ? 13 : 8, isFlame || isGhostSquad ? 0.24 : 0.16);

    defender.currentMove = null;
    defender.currentMoveKey = null;
    defender.flashColor = fxColor;
    defender.flashTimer = 0.16;
    defender.vx = hitDir * m.knockbackX;
    defender.vy = m.knockbackY;
    defender.state = isFlame || isGhostSquad ? 'knockdown' : 'hitstun';
    defender.stateTimer = isFlame || isGhostSquad ? 0.72 : m.hitstun;
  }

  _startHarpeeerCashRain(f) {
    f.state = 'raincash';
    f.stateTimer = 0;
    f.vx = 0;
    f.techCooldown = 1.4;
    this.streamHypeTimer = 1.4;
    audio.playCashRain();
    this.spawnCallout(f.x, f.y - 165, 'MAKING IT RAIN! $$$', '#45d47b');
  }

  _startGivAnHone(f) {
    if (f.isNearForge && f.meter < 98) {
      f.state = 'hone';
      f.stateTimer = 0.85;
      f.vx = 0;
      f.techCooldown = 0.9;
      f.hammerAudioTimer = 0.22;
      audio.playAnvilStrike();
      return true;
    }
    if (f.meter < 95 && f.flashTimer <= 0) {
      this.spawnCallout(f.x, f.y - 190, 'VISIT BLACKSMITH FORGE TO REPAIR!', '#ff9c3b');
      f.flashColor = '#ff9c3b';
      f.flashTimer = 0.22;
    }
    return false;
  }

  _startAttack(f, moveKey) {
    const m = f.def.moves[moveKey];
    if (!m) return false;

    // Check Ken exhausted state on specials
    if (f.def.meterType === 'metabolic' && (moveKey === 'special1' || moveKey === 'special2') && f.meter < 8) {
      if (f.flashTimer <= 0) {
        this.spawnCallout(f.x, f.y - 190, 'RECHARGE NEEDED! [R]', '#e03c31');
        audio.playLowMeterBeep();
        f.flashColor = '#e03c31';
        f.flashTimer = 0.25;
      }
      return false;
    }

    // Check The Jerm Boss Power Ultimate requirement
    if (f.def.meterType === 'boss' && m.isBossUltimate) {
      if (f.meter < 100) {
        if (f.flashTimer <= 0) {
          this.spawnCallout(f.x, f.y - 200, 'NEED 100% BOSS POWER — SIP COFFEE [R]!', '#ffd275');
          audio.playLowMeterBeep();
          f.flashColor = '#ffd275';
          f.flashTimer = 0.26;
        }
        return false;
      }
    }

    // Check The Giv An dulled-blade lockout on specials & Blade Edge usage
    if (f.def.meterType === 'blade') {
      if (f.isBladeDulled && (moveKey === 'special1' || moveKey === 'special2')) {
        if (f.flashTimer <= 0) {
          this.spawnCallout(f.x, f.y - 190, 'BLADE DULLED! VISIT FORGE [R]', '#ff9c3b');
          audio.playLowMeterBeep();
          f.flashColor = '#ff9c3b';
          f.flashTimer = 0.26;
        }
        return false;
      }
      if (!m.isFlameWave && m.meterCost && !f.isBladeDulled) {
        f.meter = Math.max(0, f.meter - m.meterCost);
        if (f.isBladeDulled) f.wasBladeDulled = true;
      }
    }

    // Check Harpeeer Weak Nerdy Form special lockout & Wolf Energy consumption
    if (f.def.meterType === 'lycan') {
      if (f.isWeakNerdy && (moveKey === 'special1' || moveKey === 'special2')) {
        if (f.flashTimer <= 0) {
          this.spawnCallout(f.x, f.y - 160, 'NO WOLF POWER! [R] RAIN CASH', '#45d47b');
          audio.playLowMeterBeep();
          f.flashColor = '#45d47b';
          f.flashTimer = 0.26;
        }
        return false;
      }
      if (!f.isWeakNerdy && m.meterCost) {
        f.meter = Math.max(0, f.meter - m.meterCost);
      }
    }

    // Check ShaNet Warmth lockout & Shoe availability
    if (f.def.meterType === 'warmth') {
      if (m.meterCost > 0 && f.isTooCold) {
        if (f.flashTimer <= 0) {
          this.spawnCallout(f.x, f.y - 190, 'TOO COLD! GO TO HEATER!', '#8fdcff');
          audio.playLowMeterBeep();
          f.flashColor = '#8fdcff';
          f.flashTimer = 0.28;
        }
        return false;
      }
      if (m.isShoeThrow && f.shoes <= 0) {
        if (f.flashTimer <= 0) {
          this.spawnCallout(f.x, f.y - 190, 'NO SHOES! PRESS [R]', '#f0b865');
          audio.playLowMeterBeep();
          f.flashColor = '#f0b865';
          f.flashTimer = 0.22;
        }
        return false;
      }
      if (m.meterCost) {
        f.meter = Math.max(0, f.meter - m.meterCost);
      }
    }

    // Consume Ken's metabolic meter
    if (f.def.meterType === 'metabolic' && m.meterCost) {
      const cost = f.surgeTimer > 0 ? m.meterCost * 0.65 : m.meterCost;
      f.meter = Math.max(0, f.meter - cost);
    }

    // Check Voss EX overdrive enhancement
    let isEx = false;
    if (f.def.meterType === 'momentum' && m.exCost && f.meter >= m.exCost) {
      f.meter -= m.exCost;
      isEx = true;
      this.spawnCallout(f.x, f.y - 185, 'EX OVERDRIVE!', '#55dcff');
      this.spawnShockwave(f.x, f.y - 95, '#55dcff', 95, 4);
    }

    f.state = 'attack';
    f.currentMove = m;
    f.currentMoveKey = moveKey;
    f.moveElapsed = 0;
    f.moveHasHit = false;
    f.moveIsEx = isEx;
    return true;
  }

  _applyPhysics(f, dt) {
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (f.y < FLOOR_Y) {
      f.vy += GRAVITY * dt;
    }
    if (f.y >= FLOOR_Y) {
      f.y = FLOOR_Y;
      f.vy = 0;
    }
    f.x = Math.max(WALL_LEFT, Math.min(WALL_RIGHT, f.x));
  }

  _resolvePushboxes() {
    const a = this.fighters[0];
    const b = this.fighters[1];
    // Allow Voss to vault cleanly past or over opponent
    if (a.state === 'vault' || b.state === 'vault') return;

    const minDist = (a.def.width + b.def.width) * 0.45;
    const dx = b.x - a.x;
    const absDx = Math.abs(dx);
    const verticalClose = Math.abs(a.y - b.y) < 115;

    if (verticalClose && absDx < minDist) {
      const overlap = (minDist - absDx) / 2;
      const pushDir = dx >= 0 ? 1 : -1;
      a.x = Math.max(WALL_LEFT, Math.min(WALL_RIGHT, a.x - pushDir * overlap));
      b.x = Math.max(WALL_LEFT, Math.min(WALL_RIGHT, b.x + pushDir * overlap));
    }
  }

  _resolveCombat() {
    this._checkAttackHit(this.fighters[0], this.fighters[1]);
    this._checkAttackHit(this.fighters[1], this.fighters[0]);
  }

  _checkAttackHit(attacker, defender) {
    if (attacker.moveHasHit || defender.state === 'ko' || defender.invulnTimer > 0) return;
    const hitbox = attacker.getActiveHitbox();
    if (!hitbox) return;
    if (!rectsOverlap(hitbox, defender.hurtbox)) return;

    attacker.moveHasHit = true;
    const m = attacker.currentMove;

    // Determine if defender is blocking (crouching or walking away from attacker)
    const isHoldingBack =
      defender.state === 'walk' &&
      ((defender.facing === 1 && defender.vx < -10) || (defender.facing === -1 && defender.vx > 10));
    const canBlock =
      defender.grounded &&
      (defender.state === 'crouch' || isHoldingBack) &&
      defender.state !== 'attack' &&
      defender.state !== 'recharge' &&
      defender.state !== 'raincash' &&
      defender.state !== 'hone' &&
      defender.state !== 'coffeesip';

    const hitX = (hitbox.x + hitbox.w / 2 + defender.x) / 2;
    const hitY = hitbox.y + hitbox.h / 2;

    if (canBlock) {
      const chipDmg =
        attacker.isWeakNerdy || attacker.isBladeDulled
          ? 5
          : attacker.moveIsEx
            ? Math.round(m.chip * 1.3)
            : m.chip;
      defender.hp = Math.max(1, defender.hp - chipDmg);
      defender.state = 'blockstun';
      defender.stateTimer = m.blockstun;
      defender.vx = attacker.facing * m.knockbackX * (attacker.isWeakNerdy ? 0.25 : 0.52);
      if (defender.def.meterType === 'momentum') {
        defender.meter = Math.min(defender.maxMeter, defender.meter + 8);
      }
      if (attacker.def.meterType === 'boss' && m.meterGain) {
        attacker.meter = Math.min(attacker.maxMeter, attacker.meter + Math.round(m.meterGain * 0.5));
      }
      audio.playBlock();
      this.spawnSparks(hitX, hitY, m.isGhostSummon ? '#7deeff' : '#d9ecff', 10, 260);
      this.spawnCallout(hitX, hitY - 40, 'BLOCKED', '#b8d7f0');
      this.hitstop = 0.035;
      return;
    }

    // Calculate damage with modifiers (EX, Ken Surge, Ken Low Meter, Harpeeer Weak Form, Giv An Dulled Blade, Counter)
    let dmg = m.damage;
    if (attacker.moveIsEx) dmg *= 1.28;
    if (attacker.surgeTimer > 0) dmg *= 1.18;
    if (attacker.isLowMeter) dmg *= 0.68;
    if (attacker.isWeakNerdy) dmg *= 0.3; // Super weak when out of Wolf Energy!
    if (attacker.isBladeDulled) dmg *= 0.44; // Dragging dulled sword hits weak until honed!

    const isCounter =
      defender.state === 'attack' ||
      defender.state === 'recharge' ||
      defender.state === 'raincash' ||
      defender.state === 'hone' ||
      defender.state === 'coffeesip';
    if (isCounter) dmg *= 1.15;
    dmg = Math.round(dmg);

    // Check Ken Armored Charge OR The Jerm OP Boss Poise (absorbs light hits without spilling coffee!)
    const defenderHasKenArmor =
      defender.state === 'attack' && defender.currentMove && defender.currentMove.armored && !m.heavy;
    const defenderHasBossPoise =
      defender.id === 'thejerm' && !m.heavy && (defender.state === 'attack' || defender.state === 'coffeesip' || defender.state === 'idle');
    const defenderHasArmor = defenderHasKenArmor || defenderHasBossPoise;

    defender.hp = Math.max(0, defender.hp - dmg);
    attacker.damageDealt += dmg;

    // Gain Voss Momentum or The Jerm Boss Power
    if ((attacker.def.meterType === 'momentum' || attacker.def.meterType === 'boss') && m.meterGain) {
      attacker.meter = Math.min(attacker.maxMeter, attacker.meter + m.meterGain);
    }

    // Combo counter
    attacker.comboCount += 1;
    attacker.comboDisplayTimer = 1.45;
    attacker.maxComboLanded = Math.max(attacker.maxComboLanded, attacker.comboCount);

    const heavyHit = (m.heavy || attacker.moveIsEx) && !attacker.isWeakNerdy && !attacker.isBladeDulled;
    audio.playHit(heavyHit);
    const sparkColor = m.isGhostSummon ? '#7deeff' : attacker.moveIsEx ? '#55dcff' : heavyHit ? '#ff8b36' : '#f5d27a';
    this.spawnSparks(hitX, hitY, sparkColor, heavyHit ? 22 : 10, heavyHit ? 460 : 240);
    if (heavyHit) {
      this.spawnShockwave(hitX, hitY, sparkColor, attacker.moveIsEx ? 125 : 88, 5);
    }

    this.hitstop = heavyHit ? 0.085 : 0.036;
    this.triggerShake(heavyHit ? 11 : 4, heavyHit ? 0.2 : 0.09);

    if (defenderHasArmor) {
      defender.flashColor = '#ffd275';
      defender.flashTimer = 0.16;
      this.spawnCallout(defender.x, defender.y - 195, defenderHasBossPoise ? 'BOSS POISE!' : 'TITAN ARMOR!', '#ffd275');
      return;
    }

    if (defender.state === 'recharge') {
      this.spawnCallout(defender.x, defender.y - 190, 'RECHARGE INTERRUPTED!', '#e03c31');
    } else if (defender.state === 'raincash') {
      this.spawnCallout(defender.x, defender.y - 175, 'DONATION INTERRUPTED!', '#e03c31');
    } else if (defender.state === 'hone') {
      this.spawnCallout(defender.x, defender.y - 185, 'HONING INTERRUPTED!', '#e03c31');
    } else if (defender.state === 'coffeesip') {
      this.spawnCallout(defender.x, defender.y - 195, 'SPILLED COFFEE!', '#e03c31');
    } else if (isCounter) {
      this.spawnCallout(hitX, hitY - 46, 'COUNTER!', '#ff9642');
    }

    defender.currentMove = null;
    defender.currentMoveKey = null;
    defender.flashColor = '#ffffff';
    defender.flashTimer = 0.12;
    defender.vx = attacker.facing * (attacker.moveIsEx ? m.knockbackX * 1.2 : m.knockbackX);
    defender.vy = m.knockbackY;

    if (m.heavy && (m.knockbackY <= -220 || attacker.comboCount >= 3)) {
      defender.state = 'knockdown';
      defender.stateTimer = 0.65;
    } else {
      defender.state = 'hitstun';
      defender.stateTimer = m.hitstun;
    }
  }

  _finishRoundByKO() {
    this.phase = 'ko';
    this.phaseTimer = 2.6;
    this.slowMoTimer = 0.85;
    audio.playKO();
    this.triggerShake(16, 0.35);

    const p0Dead = this.fighters[0].hp <= 0;
    const p1Dead = this.fighters[1].hp <= 0;

    if (p0Dead && p1Dead) {
      this.fighters[0].state = 'ko';
      this.fighters[1].state = 'ko';
      this.setBanner('DOUBLE K.O.!', 'DRAW ROUND', 2.2, '#e6ba63');
    } else if (p1Dead) {
      this.fighters[1].state = 'ko';
      this.fighters[1].vx = this.fighters[0].facing * 360;
      this.fighters[1].vy = -260;
      this.fighters[0].state = 'victory';
      this.wins[0] += 1;
      this.setBanner('K.O.!', `${this.fighters[0].def.name} TAKES THE ROUND`, 2.3, '#e03c31');
    } else {
      this.fighters[0].state = 'ko';
      this.fighters[0].vx = this.fighters[1].facing * 360;
      this.fighters[0].vy = -260;
      this.fighters[1].state = 'victory';
      this.wins[1] += 1;
      this.setBanner('K.O.!', `${this.fighters[1].def.name} TAKES THE ROUND`, 2.3, '#e03c31');
    }
  }

  _finishRoundByTimeout() {
    this.phase = 'roundOver';
    this.phaseTimer = 2.4;
    audio.playGong();
    const r0 = this.fighters[0].hp / this.fighters[0].maxHp;
    const r1 = this.fighters[1].hp / this.fighters[1].maxHp;
    if (r0 > r1) {
      this.wins[0] += 1;
      this.fighters[0].state = 'victory';
      this.setBanner('TIME OVER', `${this.fighters[0].def.name} WINS BY DECISION`, 2.2, '#e6ba63');
    } else if (r1 > r0) {
      this.wins[1] += 1;
      this.fighters[1].state = 'victory';
      this.setBanner('TIME OVER', `${this.fighters[1].def.name} WINS BY DECISION`, 2.2, '#e6ba63');
    } else {
      this.setBanner('TIME OVER', 'DRAW ROUND', 2.2, '#e6ba63');
    }
  }

  // --- SMART ARCADE AI ---
  _computeAI(slot, dt, difficulty, isAttract) {
    this.aiDecisionTimer[slot] -= dt;
    if (this.aiDecisionTimer[slot] > 0) {
      // Clear single-frame attack presses after initial trigger
      const hold = { ...this.aiIntent[slot] };
      hold.light = false;
      hold.heavy = false;
      hold.special1 = false;
      hold.special2 = false;
      hold.tech = false;
      hold.up = false;
      return hold;
    }

    const rates = {
      novice: { min: 0.24, max: 0.44, blockChance: 0.24, aggro: 0.48 },
      warrior: { min: 0.14, max: 0.27, blockChance: 0.5, aggro: 0.68 },
      master: { min: 0.09, max: 0.18, blockChance: 0.72, aggro: 0.84 },
    };
    const cfg = rates[difficulty] || rates.warrior;
    this.aiDecisionTimer[slot] = cfg.min + Math.random() * (cfg.max - cfg.min);

    const me = this.fighters[slot];
    const opp = this.fighters[1 - slot];
    const inp = this._emptyInput();

    const dx = opp.x - me.x;
    const dist = Math.abs(dx);
    const towardLeft = dx < 0;

    // 1. KEN AI: Manage Insulin Recharge intelligently!
    if (me.id === 'ken' && me.meter < 24 && me.grounded) {
      if (dist > 250 || opp.state === 'knockdown') {
        inp.tech = true;
        this.aiIntent[slot] = inp;
        return inp;
      } else {
        // Create space first
        if (towardLeft) inp.right = true;
        else inp.left = true;
        if (dist < 135 && Math.random() < 0.45) inp.heavy = true;
        this.aiIntent[slot] = inp;
        return inp;
      }
    }

    // 1b. SHANET AI: Head to nearest Space Heater when chilly, or recover dropped shoes!
    if (me.id === 'shanet' && me.grounded) {
      if (me.meter < 26 || (me.wasChilly && me.meter < 72 && me.isNearHeater)) {
        if (me.isNearHeater) {
          if (dist > 175 && Math.random() < 0.6) inp.tech = true;
          else if (dist < 165 && me.meter >= 15) inp.heavy = true; // Push rushing opponent back!
        } else {
          const distLeft = Math.abs(me.x - HEATER_LEFT_X);
          const distRight = Math.abs(me.x - HEATER_RIGHT_X);
          const goLeft = distLeft < distRight;
          if (goLeft) inp.left = true;
          else inp.right = true;
        }
        this.aiIntent[slot] = inp;
        return inp;
      }
      if (me.shoes === 0 && dist > 210 && Math.random() < 0.65) {
        inp.tech = true; // Recover shoes!
        this.aiIntent[slot] = inp;
        return inp;
      }
    }

    // 1c. HARPEEER AI: When Wolf Energy is low/empty, back up and Make It Rain to transform back!
    if (me.id === 'harpeeer' && me.meter <= 14 && me.grounded) {
      if (dist > 240 || opp.state === 'knockdown') {
        inp.tech = true;
        this.aiIntent[slot] = inp;
        return inp;
      } else {
        if (towardLeft) inp.right = true;
        else inp.left = true;
        this.aiIntent[slot] = inp;
        return inp;
      }
    }

    // 1d. THE GIV AN AI: Walk to nearest Arena Whetstone Forge to hone when blade is dulled!
    if (me.id === 'givan' && me.grounded && (me.isBladeDulled || (me.wasBladeDulled && me.meter < 80 && me.isNearForge))) {
      if (me.isNearForge) {
        if (dist > 165 || opp.state === 'knockdown') inp.tech = true;
        else inp.light = true;
      } else {
        const distLeft = Math.abs(me.x - FORGE_LEFT_X);
        const distRight = Math.abs(me.x - FORGE_RIGHT_X);
        if (distLeft < distRight) inp.left = true;
        else inp.right = true;
      }
      this.aiIntent[slot] = inp;
      return inp;
    }

    // 1e. THE JERM OP BOSS AI: Barely moves—stands his ground, summons coworker ghosts, sips coffee, & unleashes PowerPoint Instant K.O.!
    if (me.id === 'thejerm' && me.grounded) {
      if (!isAttract && me.isBossReady && Math.random() < cfg.aggro * 0.55) {
        inp.special2 = true; // Quarterly Review 30-Hit Instant K.O.!
        this.aiIntent[slot] = inp;
        return inp;
      }
      if (me.meter < 100 && dist > 280 && Math.random() < 0.38) {
        inp.tech = true; // Smug coffee sip to charge Boss Power!
        this.aiIntent[slot] = inp;
        return inp;
      }
      const r = Math.random();
      if (dist > 320) {
        if (r < cfg.aggro * 0.52) inp.special1 = true; // All-Hands Stampede full-screen!
        else if (r < 0.72) {
          // Barely moves—only occasional slow menacing step
          if (towardLeft) inp.left = true;
          else inp.right = true;
        }
      } else if (dist > 220) {
        if (r < cfg.aggro * 0.48) inp.heavy = true; // HR Compliance Slam!
        else if (r < cfg.aggro * 0.78) inp.special1 = true; // All-Hands Stampede!
      } else {
        if (r < cfg.aggro * 0.45) inp.light = true; // Intern Ghost Rush!
        else if (r < cfg.aggro * 0.78) inp.heavy = true; // HR Compliance Slam!
        else inp.tech = true; // Flex coffee sip!
      }
      this.aiIntent[slot] = inp;
      return inp;
    }

    // 2. React defensively when opponent attacks at close range
    if (opp.state === 'attack' && dist < 210 && Math.random() < cfg.blockChance) {
      if (towardLeft) inp.right = true;
      else inp.left = true;
      if (Math.random() < 0.45) inp.down = true;
      this.aiIntent[slot] = inp;
      return inp;
    }

    // 3. Punish Ken recharging, ShaNet warming up, Harpeeer raining cash, or Giv An honing!
    if (opp.state === 'recharge' || opp.state === 'warmup' || opp.state === 'raincash' || opp.state === 'hone') {
      if (dist > 170) {
        if (me.id === 'voss' && Math.random() < 0.65) {
          inp.special2 = true; // Dropkick punish!
        } else if (me.id === 'harpeeer' && me.isWolfForm && Math.random() < 0.7) {
          inp.special2 = true; // Alpha Wolf Pounce!
        } else if (me.id === 'shanet' && me.shoes > 0 && !me.isTooCold) {
          inp.special2 = true; // Flying shoe snipe!
        } else if (me.id === 'givan' && !me.isBladeDulled && Math.random() < 0.6) {
          inp.special2 = true; // Blazing Flame Wave punish!
        } else if (me.id === 'ken' && Math.random() < 0.55) {
          inp.special1 = true;
        } else {
          if (towardLeft) inp.left = true;
          else inp.right = true;
        }
      } else {
        inp.heavy = true;
      }
      this.aiIntent[slot] = inp;
      return inp;
    }

    // 4. Range-based offense & footsies
    if (dist > 260) {
      if (me.id === 'shanet' && !isAttract && !me.isTooCold && Math.random() < cfg.aggro * 0.48) {
        if (me.shoes > 0 && Math.random() < 0.62) inp.special2 = true; // Hurl shoe from full screen!
        else if (dist < 350) inp.special1 = true; // Acoustic Megaphone Roar!
        else if (towardLeft) inp.left = true;
        else inp.right = true;
      } else if (me.id === 'givan' && !isAttract && !me.isBladeDulled && Math.random() < cfg.aggro * 0.32) {
        inp.special2 = true; // Unleash Blazing Flame Wave!
      } else {
        if (towardLeft) inp.left = true;
        else inp.right = true;

        if (!isAttract && Math.random() < cfg.aggro * 0.25) {
          if (me.id === 'voss') {
            if (Math.random() < 0.55) inp.tech = true; // Vault close
            else inp.special2 = true;
          } else if (me.id === 'harpeeer' && me.isWolfForm) {
            inp.special2 = true; // Alpha Wolf Pounce!
          } else if (me.id === 'ken' && me.meter > 35) {
            inp.special1 = true;
          }
        }
      }
    } else if (dist > 135) {
      const r = Math.random();
      if (r < cfg.aggro * 0.35) {
        if (me.id === 'voss') inp.heavy = true; // Long-reach crutch sweep
        else if (me.id === 'shanet' && !me.isTooCold) inp.heavy = true; // Booming Sonic Shout!
        else if (me.id === 'harpeeer' && me.isWolfForm) inp.heavy = true; // Savage Fang Lunge!
        else if (me.id === 'givan') inp.heavy = true; // Long-reach Overhead Iron Cleave!
        else if (me.id === 'ken' && me.meter > 30) inp.special2 = true; // Seismic ground slam
        else {
          if (towardLeft) inp.left = true;
          else inp.right = true;
        }
      } else if (r < cfg.aggro * 0.55) {
        if (me.id === 'shanet' && me.shoes > 0) inp.special2 = true;
        else inp.special1 = true;
      } else if (r < 0.85) {
        if (towardLeft) inp.left = true;
        else inp.right = true;
      } else {
        if (towardLeft) inp.right = true;
        else inp.left = true;
      }
    } else {
      // Close combat range
      const r = Math.random();
      if (r < cfg.aggro * 0.36) {
        inp.light = true;
      } else if (r < cfg.aggro * 0.64) {
        inp.heavy = true;
      } else if (r < cfg.aggro * 0.84) {
        inp.special1 = true;
      } else if (me.id === 'voss' && r < 0.93) {
        inp.tech = true; // Evasive vault
      } else {
        inp.down = true;
      }
    }

    this.aiIntent[slot] = inp;
    return inp;
  }

  _updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.life -= dt;
      const progress = 1 - Math.max(0, s.life / s.maxLife);
      s.radius = 12 + (s.maxRadius - 12) * progress;
      if (s.life <= 0) this.shockwaves.splice(i, 1);
    }

    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.y += c.vy * dt;
      c.life -= dt;
      if (c.life <= 0) this.callouts.splice(i, 1);
    }
  }

  _updateCashAndStream(dt) {
    if (this.streamHypeTimer > 0) {
      this.streamHypeTimer = Math.max(0, this.streamHypeTimer - dt);
    }

    // Update flying cash bills thrown from Harpeeer's wallet
    for (let i = this.cashBills.length - 1; i >= 0; i--) {
      const b = this.cashBills[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += 260 * dt;
      b.rot += b.spin * dt;
      b.life -= dt;
      if (b.life <= 0) this.cashBills.splice(i, 1);
    }

    // Spawn ambient floating '$' money signs rising around the background streaming desk
    if (this.hasStreamerDesk) {
      const spawnChance = this.streamHypeTimer > 0 ? 0.34 : 0.055;
      if (Math.random() < spawnChance) {
        this.streamMoneySigns.push({
          x: 640 + (Math.random() - 0.5) * 165,
          y: 418 + (Math.random() - 0.5) * 28,
          vx: (Math.random() - 0.5) * 22,
          vy: -42 - Math.random() * 38,
          size: this.streamHypeTimer > 0 ? 18 + Math.random() * 8 : 14 + Math.random() * 6,
          life: 1.4,
          maxLife: 1.4,
        });
      }
    }

    for (let i = this.streamMoneySigns.length - 1; i >= 0; i--) {
      const m = this.streamMoneySigns[i];
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.life -= dt;
      if (m.life <= 0) this.streamMoneySigns.splice(i, 1);
    }
  }

  _updateEmbers(dt) {
    for (const e of this.embers) {
      e.x += (e.vx + Math.sin(this.elapsed * 1.8 + e.phase) * 14) * dt;
      e.y += e.vy * dt;
      if (e.y < -10) {
        e.y = FLOOR_Y + Math.random() * 40;
        e.x = Math.random() * STAGE_W;
      }
      if (e.x < -10) e.x = STAGE_W + 10;
      if (e.x > STAGE_W + 10) e.x = -10;
    }
  }
}
