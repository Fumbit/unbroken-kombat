import { FIGHTERS } from './fighters.js';
import { audio } from './audio.js';

export const STAGE_W = 1280;
export const STAGE_H = 720;
export const FLOOR_Y = 612;
export const WALL_LEFT = 88;
export const WALL_RIGHT = 1192;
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

    this.meter = fighterDef.meterType === 'metabolic' ? 100 : 30;
    this.maxMeter = 100;
    this.surgeTimer = 0; // Ken overdrive buff after insulin recharge
    this.lowBeepTimer = 0;

    this.state = 'idle'; // idle, walk, crouch, jump, attack, hitstun, blockstun, knockdown, vault, recharge, ko, victory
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

  get hurtbox() {
    const h = this.state === 'crouch' || this.state === 'recharge' ? this.def.height * 0.72 : this.def.height;
    const w = this.def.width;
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
    if (this.moveElapsed < m.startup || this.moveElapsed > m.startup + m.active) return null;

    const range = this.moveIsEx ? m.range * 1.15 : m.range;
    const w = range;
    const h = m.height;
    const x = this.facing === 1 ? this.x + 6 : this.x - 6 - w;
    const y = this.y + m.offsetY - h / 2;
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
    this.meter = this.def.meterType === 'metabolic' ? 100 : 30;
    this.surgeTimer = 0;
    this.lowBeepTimer = 0;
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
    this.embers = this._createEmbers();

    this.aiDecisionTimer = [0, 0];
    this.aiIntent = [this._emptyInput(), this._emptyInput()];
    this.elapsed = 0;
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

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeMag = 0;
    }

    if (this.banner.timer > 0) {
      this.banner.timer = Math.max(0, this.banner.timer - dt);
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

    // Attack Execution
    if (f.state === 'attack' && f.currentMove) {
      const m = f.currentMove;
      const prevElapsed = f.moveElapsed;
      f.moveElapsed += dt;

      // Apply launch velocity right as active frames begin
      if (prevElapsed < m.startup && f.moveElapsed >= m.startup) {
        if (m.launchVelX) f.vx = f.facing * m.launchVelX;
        if (m.launchVelY) f.vy = m.launchVelY;
        audio.playWhoosh(m.heavy ? 0.72 : 1.18);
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
      // Signature Tech / Recharge
      if (inp.tech && f.techCooldown <= 0 && f.grounded) {
        if (f.id === 'voss') {
          this._startVossVault(f, inp);
          return;
        }
        if (f.id === 'ken' && f.meter < 96) {
          this._startKenRecharge(f);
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
      const speedMult = f.isLowMeter ? 0.8 : f.surgeTimer > 0 ? 1.12 : 1.0;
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
      defender.state !== 'recharge';

    const hitX = (hitbox.x + hitbox.w / 2 + defender.x) / 2;
    const hitY = hitbox.y + hitbox.h / 2;

    if (canBlock) {
      const chipDmg = attacker.moveIsEx ? Math.round(m.chip * 1.3) : m.chip;
      defender.hp = Math.max(1, defender.hp - chipDmg);
      defender.state = 'blockstun';
      defender.stateTimer = m.blockstun;
      defender.vx = attacker.facing * m.knockbackX * 0.52;
      if (defender.def.meterType === 'momentum') {
        defender.meter = Math.min(defender.maxMeter, defender.meter + 8);
      }
      audio.playBlock();
      this.spawnSparks(hitX, hitY, '#d9ecff', 10, 260);
      this.spawnCallout(hitX, hitY - 40, 'BLOCKED', '#b8d7f0');
      this.hitstop = 0.035;
      return;
    }

    // Calculate damage with modifiers (EX, Ken Surge, Ken Low Meter, Counter)
    let dmg = m.damage;
    if (attacker.moveIsEx) dmg *= 1.28;
    if (attacker.surgeTimer > 0) dmg *= 1.18;
    if (attacker.isLowMeter) dmg *= 0.68;

    const isCounter = defender.state === 'attack' || defender.state === 'recharge';
    if (isCounter) dmg *= 1.15;
    dmg = Math.round(dmg);

    // Check Ken Armored Charge (absorbs light hit without flinching!)
    const defenderHasArmor =
      defender.state === 'attack' && defender.currentMove && defender.currentMove.armored && !m.heavy;

    defender.hp = Math.max(0, defender.hp - dmg);
    attacker.damageDealt += dmg;

    // Gain Voss Momentum
    if (attacker.def.meterType === 'momentum' && m.meterGain) {
      attacker.meter = Math.min(attacker.maxMeter, attacker.meter + m.meterGain);
    }

    // Combo counter
    attacker.comboCount += 1;
    attacker.comboDisplayTimer = 1.45;
    attacker.maxComboLanded = Math.max(attacker.maxComboLanded, attacker.comboCount);

    audio.playHit(m.heavy || attacker.moveIsEx);
    const sparkColor = attacker.moveIsEx ? '#55dcff' : m.heavy ? '#ff8b36' : '#f5d27a';
    this.spawnSparks(hitX, hitY, sparkColor, m.heavy ? 22 : 12, m.heavy ? 460 : 300);
    if (m.heavy || attacker.moveIsEx) {
      this.spawnShockwave(hitX, hitY, sparkColor, attacker.moveIsEx ? 125 : 88, 5);
    }

    this.hitstop = m.heavy || attacker.moveIsEx ? 0.085 : 0.042;
    this.triggerShake(m.heavy || attacker.moveIsEx ? 11 : 5, m.heavy ? 0.2 : 0.1);

    if (defenderHasArmor) {
      defender.flashColor = '#f0b865';
      defender.flashTimer = 0.16;
      this.spawnCallout(defender.x, defender.y - 185, 'TITAN ARMOR!', '#f0b865');
      return;
    }

    if (defender.state === 'recharge') {
      this.spawnCallout(defender.x, defender.y - 190, 'RECHARGE INTERRUPTED!', '#e03c31');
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

    // 2. React defensively when opponent attacks at close range
    if (opp.state === 'attack' && dist < 210 && Math.random() < cfg.blockChance) {
      if (towardLeft) inp.right = true;
      else inp.left = true;
      if (Math.random() < 0.45) inp.down = true;
      this.aiIntent[slot] = inp;
      return inp;
    }

    // 3. Punish Ken while recharging!
    if (opp.state === 'recharge') {
      if (dist > 170) {
        if (me.id === 'voss' && Math.random() < 0.65) {
          inp.special2 = true; // Dropkick punish!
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
      if (towardLeft) inp.left = true;
      else inp.right = true;

      if (!isAttract && Math.random() < cfg.aggro * 0.25) {
        if (me.id === 'voss') {
          if (Math.random() < 0.55) inp.tech = true; // Vault close
          else inp.special2 = true;
        } else if (me.meter > 35) {
          inp.special1 = true;
        }
      }
    } else if (dist > 135) {
      const r = Math.random();
      if (r < cfg.aggro * 0.35) {
        if (me.id === 'voss') inp.heavy = true; // Long-reach crutch sweep
        else if (me.meter > 30) inp.special2 = true; // Seismic ground slam
        else {
          if (towardLeft) inp.left = true;
          else inp.right = true;
        }
      } else if (r < cfg.aggro * 0.55) {
        inp.special2 = true;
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
