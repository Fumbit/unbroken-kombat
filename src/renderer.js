import { STAGE_W, STAGE_H, FLOOR_Y, HEATER_LEFT_X, HEATER_RIGHT_X, FORGE_LEFT_X, FORGE_RIGHT_X, FORGE_RANGE } from './engine.js';

export class KombatRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  render(engine) {
    const ctx = this.ctx;
    ctx.save();

    // Screen Shake
    if (engine.shakeTime > 0 && engine.shakeMag > 0) {
      const sx = (Math.random() * 2 - 1) * engine.shakeMag;
      const sy = (Math.random() * 2 - 1) * engine.shakeMag * 0.7;
      ctx.translate(sx, sy);
    }

    // 1. Arena Background
    this._drawArena(ctx, engine.elapsed);

    // 1a. Background Streaming Desk (when Harpeeer is fighting!)
    if (engine.hasStreamerDesk) {
      this._drawStreamerDesk(ctx, engine);
    }

    // 1b. Corner Space Heaters (when ShaNet is fighting!)
    if (engine.hasSpaceHeaters) {
      this._drawSpaceHeaters(ctx, engine);
    }

    // 1c. Arena Whetstone Forges (when The Giv An is fighting!)
    if (engine.hasForgeAnvils) {
      this._drawForgeAnvils(ctx, engine);
    }

    // 2. Floor Shadows & Dropped Shoes on Arena Floor
    for (const f of engine.fighters) {
      this._drawShadow(ctx, f);
    }
    this._drawDroppedShoes(ctx, engine);

    // 3. Fighter Afterimages
    for (const f of engine.fighters) {
      for (const ghost of f.afterimages) {
        ctx.save();
        ctx.globalAlpha = ghost.alpha * 0.45;
        this._drawFighterBody(ctx, f, ghost.x, ghost.y, ghost.facing, true);
        ctx.restore();
      }
    }

    // 3b. THE JERM Boss Ultimate PowerPoint Backdrop (behind fighters during cutscene!)
    if (engine.cutscene && engine.cutscene.active) {
      this._drawBossCutsceneBackdrop(ctx, engine);
    }

    // 4. Fighters (draw attacking fighter on top)
    const sorted = [...engine.fighters].sort((a, b) => (a.state === 'attack' ? 1 : 0) - (b.state === 'attack' ? 1 : 0));
    for (const f of sorted) {
      this._drawFighter(ctx, f, engine.elapsed);
    }

    // 4b. Active Flying Shoe / Flame / Ghost Stampede Projectiles, Ghost Coworker Attacks & Cash Bills
    this._drawGhostAttacks(ctx, engine);
    this._drawProjectiles(ctx, engine);
    this._drawCashBills(ctx, engine);

    // 5. Shockwaves, Particles & Floating Callouts
    this._drawEffects(ctx, engine);

    // 5b. THE JERM Boss Ultimate Cutscene Flurry, Hit Counter & Coffee Sip Spotlight
    if (engine.cutscene && engine.cutscene.active) {
      this._drawBossCutsceneForeground(ctx, engine);
    }

    // 6. Ambient Drifting Embers (foreground layer)
    this._drawEmbers(ctx, engine.embers);

    // 7. Arcade Combat HUD & Center Banners (only in fight mode)
    if (engine.mode === 'fight') {
      this._drawHUD(ctx, engine);
      this._drawComboCallouts(ctx, engine);
      if (engine.banner.timer > 0) {
        this._drawBanner(ctx, engine.banner);
      }
    }

    ctx.restore();
  }

  _drawArena(ctx, time) {
    // Moonlit dark sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
    sky.addColorStop(0, '#0a090d');
    sky.addColorStop(0.48, '#1b1414');
    sky.addColorStop(0.84, '#361c16');
    sky.addColorStop(1, '#201310');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, STAGE_W, FLOOR_Y);

    // Pale Blood-Gold Moon
    const moonX = 640;
    const moonY = 175;
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 18, moonX, moonY, 180);
    moonGlow.addColorStop(0, 'rgba(255, 224, 175, 0.42)');
    moonGlow.addColorStop(0.45, 'rgba(214, 122, 64, 0.14)');
    moonGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = moonGlow;
    ctx.fillRect(moonX - 190, moonY - 190, 380, 380);

    ctx.fillStyle = '#f2dec0';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(130, 96, 72, 0.25)';
    ctx.beginPath();
    ctx.arc(moonX - 16, moonY - 10, 14, 0, Math.PI * 2);
    ctx.arc(moonX + 18, moonY + 12, 19, 0, Math.PI * 2);
    ctx.fill();

    // Distant jagged mountains silhouette
    ctx.fillStyle = '#140f10';
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_Y);
    ctx.lineTo(0, 385);
    ctx.lineTo(145, 290);
    ctx.lineTo(290, 360);
    ctx.lineTo(440, 265);
    ctx.lineTo(590, 355);
    ctx.lineTo(750, 275);
    ctx.lineTo(930, 350);
    ctx.lineTo(1110, 260);
    ctx.lineTo(1280, 340);
    ctx.lineTo(STAGE_W, FLOOR_Y);
    ctx.closePath();
    ctx.fill();

    // Ancient Temple Colonnade & Stone Archways
    ctx.fillStyle = '#1b1614';
    ctx.fillRect(0, 420, STAGE_W, FLOOR_Y - 420);

    // Central Sanctum Archway
    ctx.strokeStyle = '#332721';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(640, 440, 210, Math.PI, 0);
    ctx.stroke();

    // Pillars & Torches
    const pillarXs = [140, 390, 890, 1140];
    for (const px of pillarXs) {
      const pGrad = ctx.createLinearGradient(px - 36, 0, px + 36, 0);
      pGrad.addColorStop(0, '#130f0d');
      pGrad.addColorStop(0.45, '#2d241e');
      pGrad.addColorStop(1, '#120e0c');
      ctx.fillStyle = pGrad;
      ctx.fillRect(px - 34, 150, 68, FLOOR_Y - 150);

      // Pillar capital & base trim
      ctx.fillStyle = '#3b2e25';
      ctx.fillRect(px - 44, 145, 88, 22);
      ctx.fillRect(px - 42, FLOOR_Y - 26, 84, 26);

      // Stone carving bands
      ctx.strokeStyle = 'rgba(214, 164, 82, 0.2)';
      ctx.lineWidth = 2;
      ctx.strokeRect(px - 22, 185, 44, 380);
    }

    // Burning Braziers flanking the central sanctum
    const brazierXs = [265, 1015];
    for (let i = 0; i < brazierXs.length; i++) {
      const bx = brazierXs[i];
      const by = FLOOR_Y - 82;
      const flicker = Math.sin(time * 13 + i * 2.4) * 5 + Math.cos(time * 21 + i) * 3;

      // Warm light pool
      const glow = ctx.createRadialGradient(bx, by - 16, 10, bx, by - 10, 220 + flicker * 4);
      glow.addColorStop(0, 'rgba(255, 146, 48, 0.34)');
      glow.addColorStop(0.5, 'rgba(210, 74, 24, 0.12)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(bx - 240, by - 240, 480, 460);

      // Iron Brazier Stand & Bowl
      ctx.fillStyle = '#25201e';
      ctx.fillRect(bx - 12, by + 18, 24, 64);
      ctx.fillStyle = '#332a25';
      ctx.beginPath();
      ctx.moveTo(bx - 42, by);
      ctx.lineTo(bx + 42, by);
      ctx.lineTo(bx + 26, by + 24);
      ctx.lineTo(bx - 26, by + 24);
      ctx.closePath();
      ctx.fill();

      // Animated Multi-layer Flames
      ctx.fillStyle = '#d94816';
      ctx.beginPath();
      ctx.moveTo(bx - 28, by);
      ctx.quadraticCurveTo(bx - 12, by - 58 - flicker, bx, by - 78 - flicker * 1.3);
      ctx.quadraticCurveTo(bx + 14, by - 54 - flicker, bx + 28, by);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#f59f2a';
      ctx.beginPath();
      ctx.moveTo(bx - 18, by);
      ctx.quadraticCurveTo(bx - 6, by - 42 - flicker * 0.8, bx + flicker * 0.4, by - 56 - flicker);
      ctx.quadraticCurveTo(bx + 8, by - 36, bx + 18, by);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fff0b3';
      ctx.beginPath();
      ctx.moveTo(bx - 9, by);
      ctx.quadraticCurveTo(bx, by - 28 - flicker * 0.5, bx + 9, by);
      ctx.closePath();
      ctx.fill();
    }

    // Courtyard Stone Floor with Perspective Slabs
    const floorGrad = ctx.createLinearGradient(0, FLOOR_Y, 0, STAGE_H);
    floorGrad.addColorStop(0, '#2a221d');
    floorGrad.addColorStop(0.25, '#1d1714');
    floorGrad.addColorStop(1, '#0e0b0a');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, FLOOR_Y, STAGE_W, STAGE_H - FLOOR_Y);

    // Floor Top Stone Edge Highlight
    ctx.fillStyle = '#5c4632';
    ctx.fillRect(0, FLOOR_Y - 3, STAGE_W, 4);

    // Perspective stone tile lines
    ctx.strokeStyle = 'rgba(255, 224, 180, 0.08)';
    ctx.lineWidth = 2;
    for (let i = -6; i <= 6; i++) {
      const topX = 640 + i * 115;
      const botX = 640 + i * 185;
      ctx.beginPath();
      ctx.moveTo(topX, FLOOR_Y);
      ctx.lineTo(botX, STAGE_H);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_Y + 34);
    ctx.lineTo(STAGE_W, FLOOR_Y + 34);
    ctx.moveTo(0, FLOOR_Y + 74);
    ctx.lineTo(STAGE_W, FLOOR_Y + 74);
    ctx.stroke();

    // Warm torchlight pools on the floor
    for (const bx of brazierXs) {
      const pool = ctx.createRadialGradient(bx, FLOOR_Y + 12, 10, bx, FLOOR_Y + 12, 190);
      pool.addColorStop(0, 'rgba(232, 122, 36, 0.2)');
      pool.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pool;
      ctx.fillRect(bx - 200, FLOOR_Y, 400, 100);
    }
  }

  _drawShadow(ctx, f) {
    const heightAboveFloor = Math.max(0, FLOOR_Y - f.y);
    const scale = Math.max(0.35, 1 - heightAboveFloor / 340);
    ctx.save();
    ctx.fillStyle = `rgba(0, 0, 0, ${0.52 * scale})`;
    ctx.beginPath();
    ctx.ellipse(f.x, FLOOR_Y + 8, (f.def.width * 0.72) * scale, 12 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawFighter(ctx, f, time) {
    ctx.save();

    // Subtle ground aura for Ken Surge or Voss EX-ready
    if (f.surgeTimer > 0) {
      const pulse = 0.65 + Math.sin(time * 14) * 0.25;
      const aura = ctx.createRadialGradient(f.x, f.y - 95, 18, f.x, f.y - 95, 115);
      aura.addColorStop(0, `rgba(46, 201, 134, ${0.32 * pulse})`);
      aura.addColorStop(0.6, `rgba(230, 186, 99, ${0.14 * pulse})`);
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(f.x, f.y - 95, 115, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.id === 'voss' && f.meter >= 50) {
      const pulse = 0.6 + Math.sin(time * 10) * 0.25;
      const aura = ctx.createRadialGradient(f.x, f.y - 88, 12, f.x, f.y - 88, 92);
      aura.addColorStop(0, `rgba(85, 220, 255, ${0.22 * pulse})`);
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(f.x, f.y - 88, 92, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.id === 'thejerm' && f.isBossReady) {
      const pulse = 0.65 + Math.sin(time * 12) * 0.3;
      const aura = ctx.createRadialGradient(f.x, f.y - 100, 18, f.x, f.y - 100, 125);
      aura.addColorStop(0, `rgba(255, 210, 117, ${0.34 * pulse})`);
      aura.addColorStop(0.55, `rgba(224, 60, 49, ${0.18 * pulse})`);
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(f.x, f.y - 100, 125, 0, Math.PI * 2);
      ctx.fill();
    }

    this._drawFighterBody(ctx, f, f.x, f.y, f.facing, false);

    // Ken Insulin Recharge Circular Progress Indicator above fighter
    if (f.state === 'recharge') {
      const pct = Math.min(1, f.stateTimer / 1.05);
      const rx = f.x;
      const ry = f.y - 168;
      ctx.save();
      ctx.beginPath();
      ctx.arc(rx, ry, 26, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(10, 16, 14, 0.85)';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(rx, ry, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      ctx.strokeStyle = '#2ec986';
      ctx.stroke();

      ctx.fillStyle = '#a8ffe0';
      ctx.font = '800 13px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${Math.round(pct * 100)}%`, rx, ry);
      ctx.restore();
    }

    // Ken Low Meter Tactical Alert Icon above head
    if (f.isLowMeter && f.state !== 'recharge' && f.state !== 'ko' && Math.floor(time * 6) % 2 === 0) {
      ctx.save();
      ctx.fillStyle = '#e03c31';
      ctx.font = '800 16px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ LOW INSULIN [R]', f.x, f.y - f.def.height - 22);
      ctx.restore();
    }

    // ShaNet Cold / Warming Status above head
    if (f.id === 'shanet' && f.state !== 'ko') {
      if (f.isWarming && f.meter < 97) {
        ctx.save();
        ctx.fillStyle = '#ff9c3b';
        ctx.font = '800 16px "Barlow Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`🔥 WARMING UP ${Math.round(f.meter)}%`, f.x, f.y - f.def.height - 22);
        ctx.restore();
      } else if (f.isChilly && Math.floor(time * 5) % 2 === 0) {
        ctx.save();
        ctx.fillStyle = '#8fdcff';
        ctx.font = '800 16px "Barlow Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(f.isTooCold ? '❄ TOO COLD — GO TO HEATER!' : '❄ CHILLY — CORNER HEATER', f.x, f.y - f.def.height - 22);
        ctx.restore();
      }
    }

    // Harpeeer Cash Rain Progress Ring & Weak Form Alert above head
    if (f.id === 'harpeeer' && f.state !== 'ko') {
      if (f.state === 'raincash') {
        const pct = Math.min(1, f.stateTimer / 1.05);
        const rx = f.x;
        const ry = f.y - 134;
        ctx.save();
        ctx.beginPath();
        ctx.arc(rx, ry, 25, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(10, 18, 12, 0.88)';
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(rx, ry, 25, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
        ctx.strokeStyle = '#45d47b';
        ctx.stroke();
        ctx.fillStyle = '#a8ffc8';
        ctx.font = '800 13px "Barlow Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`$${Math.round(pct * 100)}`, rx, ry);
        ctx.restore();
      } else if (f.isWeakNerdy && Math.floor(time * 5) % 2 === 0) {
        ctx.save();
        ctx.fillStyle = '#45d47b';
        ctx.font = '800 16px "Barlow Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('💸 WEAK FORM — [R] RAIN CASH!', f.x, f.y - 118);
        ctx.restore();
      }
    }

    // The Giv An Forging / Dulled Blade Status above head
    if (f.id === 'givan' && f.state !== 'ko') {
      if (f.isHoning && f.meter < 97) {
        ctx.save();
        ctx.fillStyle = '#ffd275';
        ctx.font = '800 16px "Barlow Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`⚒ REFORGING BLADE ${Math.round(f.meter)}%`, f.x, f.y - f.def.height - 22);
        ctx.restore();
      } else if (f.isBladeDulled && Math.floor(time * 5) % 2 === 0) {
        ctx.save();
        ctx.fillStyle = '#ff9c3b';
        ctx.font = '800 16px "Barlow Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚠ BLADE DULLED — VISIT FORGE [R]', f.x, f.y - f.def.height - 22);
        ctx.restore();
      }
    }

    // The Jerm Boss Ultimate Ready Prompt above head
    if (f.id === 'thejerm' && f.isBossReady && f.state !== 'ko' && f.state !== 'ultimatesip' && Math.floor(time * 5) % 2 === 0) {
      ctx.save();
      ctx.fillStyle = '#ffd275';
      ctx.font = '800 16px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★ ULTIMATE READY — PRESS [T]!', f.x, f.y - f.def.height - 20);
      ctx.restore();
    }

    ctx.restore();
  }

  _drawFighterBody(ctx, f, x, y, facing, isGhost) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing, 1);

    if (f.state === 'ko') {
      ctx.translate(0, -18);
      ctx.rotate(-Math.PI / 2);
      ctx.translate(0, 48);
    } else if (f.state === 'knockdown') {
      ctx.translate(0, -24);
      ctx.rotate(-Math.PI / 2.3);
      ctx.translate(0, 35);
    }

    if (f.id === 'voss') {
      this._drawVossArticulated(ctx, f, isGhost);
    } else if (f.id === 'shanet') {
      this._drawShanetArticulated(ctx, f, isGhost);
    } else if (f.id === 'harpeeer') {
      this._drawHarpeeerArticulated(ctx, f, isGhost);
    } else if (f.id === 'givan') {
      this._drawGivAnArticulated(ctx, f, isGhost);
    } else if (f.id === 'thejerm') {
      this._drawTheJermArticulated(ctx, f, isGhost);
    } else {
      this._drawKenArticulated(ctx, f, isGhost);
    }

    // Hit / Surge Flash Burst (radial glow so it blends naturally with arena)
    if (!isGhost && f.flashTimer > 0) {
      const glow = ctx.createRadialGradient(0, -95, 8, 0, -95, 92);
      glow.addColorStop(0, f.flashColor);
      glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.globalAlpha = Math.min(0.55, f.flashTimer * 3.2);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, -95, 92, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // --- ARENA BLACKSMITH FORGES (Female Blacksmith NPC hammering & tempering The Giv An's Iron Blade) ---
  _drawForgeAnvils(ctx, engine) {
    const time = engine.elapsed;
    const anyDulled = engine.fighters.some((f) => f.id === 'givan' && f.isBladeDulled);
    const forges = [FORGE_LEFT_X, FORGE_RIGHT_X];

    for (const fx of forges) {
      const y = FLOOR_Y;
      const dir = fx < 640 ? 1 : -1; // Face inward toward arena center
      const isForgingHere = engine.fighters.some(
        (f) => f.id === 'givan' && f.isHoning && Math.abs(f.x - fx) <= FORGE_RANGE
      );
      const isRapidForging = engine.fighters.some(
        (f) => f.id === 'givan' && f.state === 'hone' && Math.abs(f.x - fx) <= FORGE_RANGE
      );
      const pulse = 0.78 + Math.sin(time * 6.5) * 0.22;

      ctx.save();

      // 1. Warm Forge Hearth Glow behind the Blacksmith & Anvil
      const glowRadius = isForgingHere ? 148 : anyDulled ? 124 : 94;
      const glow = ctx.createRadialGradient(fx, y - 54, 10, fx, y - 54, glowRadius);
      glow.addColorStop(0, `rgba(255, 148, 46, ${(isForgingHere ? 0.45 : 0.28) * pulse})`);
      glow.addColorStop(0.55, `rgba(210, 74, 24, ${(isForgingHere ? 0.18 : 0.1) * pulse})`);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(fx, y - 54, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      // 2. Female Blacksmith NPC (standing behind/beside the anvil, facing inward)
      ctx.save();
      ctx.translate(fx - dir * 18, y - 4);
      ctx.scale(dir, 1);

      const breathe = Math.sin(time * 3.4) * 1.4;
      const strikeFreq = isRapidForging ? 24 : 15;
      // Smooth hammer swing wave: -1 = raised back high, +1 = slamming down on anvil
      const swingWave = isForgingHere ? Math.sin(time * strikeFreq) : Math.sin(time * 2.2) * 0.18 - 0.55;
      const bodyLean = isForgingHere ? Math.max(0, swingWave) * 0.12 : 0.03;

      // Grounded shadow beneath blacksmith
      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sturdy dark work trousers & boots
      ctx.fillStyle = '#1e1b1c';
      ctx.strokeStyle = '#0c0a0a';
      ctx.lineWidth = 2;
      ctx.fillRect(-12, -46, 10, 40);
      ctx.strokeRect(-12, -46, 10, 40);
      ctx.fillRect(2, -46, 10, 40);
      ctx.strokeRect(2, -46, 10, 40);
      ctx.fillStyle = '#2d1c13';
      ctx.fillRect(-13, -10, 12, 10);
      ctx.fillRect(2, -10, 13, 10);

      // Torso & Head Group (leans into hammer strikes!)
      ctx.save();
      ctx.translate(0, -48 + breathe);
      ctx.rotate(bodyLean);

      // Back arm holding forge tongs steady toward the anvil
      ctx.strokeStyle = '#c88c66';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(6, -34);
      ctx.lineTo(22, -14);
      ctx.stroke();
      // Iron forge tongs
      ctx.strokeStyle = '#4e545c';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(20, -14);
      ctx.lineTo(35, -4);
      ctx.stroke();

      // Charcoal rolled-sleeve work tunic
      ctx.fillStyle = '#2c292b';
      ctx.strokeStyle = '#100d0d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-15, 6);
      ctx.lineTo(-17, -42);
      ctx.lineTo(17, -42);
      ctx.lineTo(15, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Heavy Dark-Brown Leather Blacksmith Apron with Bronze Straps & Buckle
      ctx.fillStyle = '#5a321c';
      ctx.strokeStyle = '#1c0f08';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-13, -34);
      ctx.lineTo(13, -34);
      ctx.lineTo(15, 18);
      ctx.lineTo(-15, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Apron leather shoulder straps & bronze waist belt
      ctx.strokeStyle = '#3d2011';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-9, -41);
      ctx.lineTo(-9, -32);
      ctx.moveTo(9, -41);
      ctx.lineTo(9, -32);
      ctx.stroke();
      ctx.fillStyle = '#29150b';
      ctx.fillRect(-14, -6, 28, 5);
      ctx.fillStyle = '#d6a452';
      ctx.fillRect(-3, -6, 7, 5);

      // Practical High Ponytail (back hair)
      ctx.fillStyle = '#241511';
      ctx.strokeStyle = '#0e0807';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(-15, -60, 7, 13, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Neck & Focused Face
      ctx.fillStyle = '#c88c66';
      ctx.fillRect(-4, -50, 9, 10);
      ctx.beginPath();
      ctx.arc(1, -59, 11.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2b160d';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Dark hair crown + Crimson-Bronze Headband + Brass Smithing Goggles on forehead
      ctx.fillStyle = '#241511';
      ctx.beginPath();
      ctx.arc(0, -62, 12, Math.PI * 0.92, Math.PI * 2.02);
      ctx.fill();
      ctx.strokeStyle = '#b83226';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-11, -63);
      ctx.lineTo(11, -65);
      ctx.stroke();
      // Brass protective forge goggles pushed up on brow
      ctx.fillStyle = '#d6a452';
      ctx.strokeStyle = '#241910';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(2, -67, 4, 0, Math.PI * 2);
      ctx.arc(9, -66, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5a707a';
      ctx.beginPath();
      ctx.arc(2, -67, 2.1, 0, Math.PI * 2);
      ctx.arc(9, -66, 1.9, 0, Math.PI * 2);
      ctx.fill();

      // Focused Eye & Determined Expression
      ctx.fillStyle = '#18100c';
      ctx.beginPath();
      ctx.arc(6.5, -59, 1.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6e3722';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(4, -53.5);
      ctx.lineTo(9, -54);
      ctx.stroke();

      // Front Hammer Arm & Forged Iron Blacksmith Hammer!
      // Pivot at front shoulder (-2, -35)
      ctx.save();
      ctx.translate(-2, -35);
      // Angle sweeps from raised high overhead (-1.85 rad) down onto the anvil (+0.38 rad)
      const armAngle = isForgingHere ? -0.68 + swingWave * 1.05 : -0.95 + Math.sin(time * 2.4) * 0.1;
      ctx.rotate(armAngle);

      // Upper arm & rolled tunic sleeve
      ctx.strokeStyle = '#383436';
      ctx.lineWidth = 8.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(12, 2);
      ctx.stroke();
      // Forearm + work glove
      ctx.strokeStyle = '#c88c66';
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(11, 2);
      ctx.lineTo(25, 0);
      ctx.stroke();
      ctx.fillStyle = '#2d1c13';
      ctx.beginPath();
      ctx.arc(25, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Heavy Wooden Hammer Handle & Iron Hammerhead
      ctx.strokeStyle = '#6e4526';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(22, 6);
      ctx.lineTo(31, -24);
      ctx.stroke();

      ctx.save();
      ctx.translate(31, -24);
      ctx.rotate(0.28);
      ctx.fillStyle = '#484f57';
      ctx.strokeStyle = '#101214';
      ctx.lineWidth = 1.8;
      ctx.fillRect(-10, -6, 20, 12);
      ctx.strokeRect(-10, -6, 20, 12);
      // Steel striking face highlight
      ctx.fillStyle = '#9aa6b2';
      ctx.fillRect(6, -5, 3, 10);
      ctx.restore();

      ctx.restore(); // end hammer arm
      ctx.restore(); // end torso/head
      ctx.restore(); // end blacksmith NPC

      // 3. Heavy Timber Stump & Horned Iron Blacksmith Anvil in front of her
      const ax = fx + dir * 12;
      ctx.save();
      ctx.translate(ax, y);
      ctx.scale(dir, 1);

      // Heavy Oak Anvil Stump with iron band
      ctx.fillStyle = '#3e2718';
      ctx.strokeStyle = '#140c07';
      ctx.lineWidth = 2.2;
      ctx.fillRect(-19, -30, 38, 30);
      ctx.strokeRect(-19, -30, 38, 30);
      ctx.fillStyle = '#2c2f33';
      ctx.fillRect(-20, -22, 40, 5);

      // Classic Horned Forged Iron Anvil
      ctx.fillStyle = '#3c4047';
      ctx.strokeStyle = '#101214';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-22, -28);
      ctx.lineTo(20, -28);
      ctx.lineTo(14, -36);
      ctx.lineTo(28, -42); // Tapered front horn pointing into arena
      ctx.lineTo(16, -45);
      ctx.lineTo(-24, -45); // Flat top striking face
      ctx.lineTo(-24, -38);
      ctx.lineTo(-14, -36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Top face steel sheen (glows molten amber while actively forging The Giv An's blade!)
      ctx.fillStyle = isForgingHere ? '#ffb248' : '#7a838c';
      ctx.fillRect(-22, -45, 38, 3.2);

      // Bright impact spark flash on the anvil face on every hammer downswing!
      if (isForgingHere && swingWave > 0.62) {
        const flashR = 16 + (swingWave - 0.62) * 32;
        const hitGlow = ctx.createRadialGradient(-2, -45, 2, -2, -45, flashR);
        hitGlow.addColorStop(0, '#ffffff');
        hitGlow.addColorStop(0.45, 'rgba(255, 198, 72, 0.85)');
        hitGlow.addColorStop(1, 'rgba(255, 120, 24, 0)');
        ctx.fillStyle = hitGlow;
        ctx.beginPath();
        ctx.arc(-2, -45, flashR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 4. Compact BLACKSMITH FORGE label (pulses bright gold when The Giv An's blade is dulled!)
      ctx.font = '800 11px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle =
        isForgingHere || (anyDulled && Math.floor(time * 5) % 2 === 0)
          ? '#ffd87a'
          : 'rgba(230, 186, 99, 0.75)';
      ctx.fillText('BLACKSMITH FORGE', fx - dir * 4, y - 148);

      ctx.restore();
    }
  }

  // --- THE GIV AN: THE IRON BLADE (Black Warrior with Full Afro & Crutch-Mounted Broadsword) ---
  _drawGivAnArticulated(ctx, f, isGhost) {
    const t = f.animTime;
    const isAttack = f.state === 'attack' && f.currentMove;
    const moveKey = f.currentMoveKey;
    const moveP = isAttack
      ? Math.min(1, f.moveElapsed / (f.currentMove.startup + f.currentMove.active + f.currentMove.recovery))
      : 0;
    const inActive =
      isAttack && f.moveElapsed >= f.currentMove.startup && f.moveElapsed <= f.currentMove.startup + f.currentMove.active;
    const dulled = f.isBladeDulled;

    let bob = Math.sin(t * 3.8) * 2.5;
    let torsoTilt = 0.05;
    let torsoY = -114 + bob;
    let frontHand = { x: 28, y: torsoY + 20 };
    let backHand = { x: -16, y: torsoY + 26 };
    let frontFoot = { x: 22, y: -4 };
    let backFoot = { x: -24, y: -4 };
    let kneeFront = { x: 24, y: -48 };
    let kneeBack = { x: -18, y: -48 };

    // Crutch-sword angle in radians (0 = pointing straight forward right, -PI/2 = up, +0.9 = dragging down on floor!)
    let bladeAngle = dulled ? 0.92 : -0.35;

    if (f.state === 'walk') {
      const stride = Math.sin(t * 6.8); // Deliberate, heavy slow march!
      bob = Math.abs(Math.cos(t * 6.8)) * -4;
      torsoY = -114 + bob;
      torsoTilt = 0.09;
      frontFoot = { x: 18 + stride * 22, y: -4 - Math.max(0, stride) * 8 };
      backFoot = { x: -18 - stride * 22, y: -4 - Math.max(0, -stride) * 8 };
      frontHand = { x: 28 - stride * 6, y: torsoY + 22 };
      bladeAngle = dulled ? 0.96 + Math.sin(t * 6.8) * 0.05 : -0.28 + Math.sin(t * 6.8) * 0.06;
    } else if (f.state === 'crouch' || f.state === 'blockstun') {
      torsoY = -84;
      frontHand = { x: 34, y: torsoY - 4 };
      bladeAngle = -1.25; // Vertical defensive broadsword guard!
      kneeFront = { x: 28, y: -34 };
      kneeBack = { x: -20, y: -34 };
    } else if (f.state === 'hone') {
      // Crouched by Arena Whetstone Forge sharpening & cooling his crutch-sword!
      torsoY = -86;
      torsoTilt = 0.26;
      const rub = Math.sin(t * 22) * 8;
      frontHand = { x: 32 + rub, y: torsoY + 34 };
      backHand = { x: 18 + rub * 0.5, y: torsoY + 38 };
      bladeAngle = 0.42;
      kneeFront = { x: 26, y: -34 };
      kneeBack = { x: -18, y: -34 };
    } else if (f.state === 'hitstun') {
      torsoTilt = -0.28;
      torsoY = -108;
      bladeAngle = 0.65;
    } else if (f.state === 'victory') {
      torsoY = -118 + Math.sin(t * 3.5) * 2;
      frontHand = { x: 26, y: torsoY - 38 };
      bladeAngle = -1.55; // Raises crutch-sword skyward in victory!
    } else if (isAttack) {
      if (moveKey === 'light') {
        // Quick Crutch-Blade Horizontal Slash
        const swing = inActive ? 1 : Math.sin(moveP * Math.PI);
        torsoTilt = 0.14 * swing;
        frontHand = { x: 34 + swing * 24, y: torsoY + 14 };
        bladeAngle = dulled ? 0.55 - swing * 0.4 : -0.95 + swing * 1.15;
      } else if (moveKey === 'heavy') {
        // Massive Overhead Iron Cleave!
        const down = f.moveElapsed >= f.currentMove.startup ? 1 : 0;
        torsoTilt = down ? 0.34 : -0.22;
        frontHand = down ? { x: 46, y: torsoY + 26 } : { x: 10, y: torsoY - 48 };
        bladeAngle = down ? 0.25 : -1.85;
      } else if (moveKey === 'special1') {
        // Crutch-Lance Piercing Thrust!
        const ext = inActive ? 1 : Math.sin(moveP * Math.PI);
        torsoTilt = 0.28 * ext;
        frontHand = { x: 36 + ext * 54, y: torsoY + 14 };
        bladeAngle = 0.0; // Dead-level piercing lance thrust!
      } else if (moveKey === 'special2') {
        // ULTIMATE: Blazing Flame Wave!
        const fired = f.moveElapsed >= f.currentMove.startup;
        torsoTilt = fired ? 0.36 : -0.26;
        frontHand = fired ? { x: 52, y: torsoY + 18 } : { x: 16, y: torsoY - 46 };
        bladeAngle = fired ? 0.12 : -1.75;
      }
    }

    const hipX = 0;
    const hipY = torsoY + 48;
    const skin = isGhost ? '#ffb838' : '#5a311c';
    const coat = isGhost ? '#e87a24' : '#23201e';
    const goldTrim = '#d6a452';
    const pants = isGhost ? '#a66824' : '#1b1a1c';

    // 1. Back Leg
    this._drawLimb(ctx, hipX - 10, hipY, kneeBack.x, kneeBack.y, backFoot.x, backFoot.y, pants, '#241e1b', 19, 15);

    // 2. Back Arm (rests steadily at hip/side — never punches!)
    this._drawArm(ctx, hipX - 16, torsoY + 4, backHand.x, backHand.y, skin, '#2e2722');

    // 3. Front Leg
    this._drawLimb(ctx, hipX + 10, hipY, kneeFront.x, kneeFront.y, frontFoot.x, frontFoot.y, '#262426', '#2c2420', 20, 16);

    // 4. Stoic Tall Torso in Dark Gold-Trimmed Sleeveless Coat
    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(torsoTilt);

    ctx.fillStyle = coat;
    ctx.strokeStyle = '#0d0b0a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-22, 8);
    ctx.lineTo(-28, -58);
    ctx.lineTo(28, -58);
    ctx.lineTo(22, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold Trim Lapels & Belt
    ctx.strokeStyle = goldTrim;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-14, -56);
    ctx.lineTo(4, -6);
    ctx.lineTo(16, -56);
    ctx.stroke();
    ctx.fillStyle = '#141110';
    ctx.fillRect(-23, -4, 46, 10);
    ctx.fillStyle = goldTrim;
    ctx.fillRect(-4, -3, 12, 8);

    // Full Sculptural Natural Afro!
    ctx.fillStyle = isGhost ? '#ffb838' : '#140f0e';
    ctx.strokeStyle = '#070505';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-2, -90, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head (Warm Rich Dark Skin)
    ctx.fillStyle = skin;
    ctx.strokeStyle = '#1b0d07';
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(5, -76, 16.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Crisp Hairline & Focused Eye & Goatee
    if (!isGhost) {
      ctx.fillStyle = '#140f0e';
      ctx.beginPath();
      ctx.arc(5, -78, 16, Math.PI * 1.05, Math.PI * 1.9);
      ctx.fill();
      ctx.fillRect(10, -67, 10, 8); // Goatee

      ctx.fillStyle = '#fff';
      ctx.fillRect(10, -79, 6, 3);
      ctx.fillStyle = '#140e0b';
      ctx.fillRect(13, -79, 3, 3);
    }

    ctx.restore();

    // 5. Front Arm gripping his Crutch-Mounted Broadsword!
    const fShX = hipX + Math.sin(torsoTilt) * 46 + 14;
    const fShY = hipY - Math.cos(torsoTilt) * 46;
    this._drawArm(ctx, fShX, fShY, frontHand.x, frontHand.y, skin, '#332b26');

    // 6. Crutch-Mounted Broadsword Weapon (Gleaming Steel vs. Dragging Charred Dulled Iron!)
    ctx.save();
    ctx.translate(frontHand.x, frontHand.y);
    ctx.rotate(bladeAngle);

    // Forearm Crutch Cuff & Shaft extending behind hand
    ctx.strokeStyle = '#0e1318';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-36, 0);
    ctx.lineTo(14, 0);
    ctx.stroke();

    ctx.strokeStyle = '#7f93a3';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-36, 0);
    ctx.lineTo(14, 0);
    ctx.stroke();

    // Forearm Cuff Collar
    ctx.fillStyle = '#252d34';
    ctx.fillRect(-38, -9, 10, 18);

    // Forged Bronze Crossguard Mounting Sword to Crutch
    ctx.fillStyle = '#c89748';
    ctx.strokeStyle = '#140e09';
    ctx.lineWidth = 2;
    ctx.fillRect(10, -19, 10, 38);
    ctx.strokeRect(10, -19, 10, 38);

    // Heavy Broadsword Blade Extending from Crutch!
    const bladeLen = dulled ? 104 : 118;
    const bladeFill = isGhost ? '#ffd275' : dulled ? '#4e4a47' : '#d2e0ea';
    const edgeGlow = dulled ? '#7a4834' : '#ff9c3b';

    ctx.fillStyle = bladeFill;
    ctx.strokeStyle = '#0d1014';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(20, -10);
    ctx.lineTo(20 + bladeLen - 22, -9);
    ctx.lineTo(20 + bladeLen, 0);
    ctx.lineTo(20 + bladeLen - 22, 9);
    ctx.lineTo(20, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing Fuller / Tempered Edge Line along blade
    if (!isGhost) {
      ctx.strokeStyle = edgeGlow;
      ctx.lineWidth = dulled ? 2 : 3;
      ctx.beginPath();
      ctx.moveTo(24, 0);
      ctx.lineTo(20 + bladeLen - 16, 0);
      ctx.stroke();
    }

    ctx.restore();

    // 7. Gleaming Steel & Fire Slash Arc during active sword frames!
    if (!isGhost && inActive && !dulled && moveKey !== 'special2') {
      ctx.save();
      ctx.strokeStyle = moveKey === 'heavy' || moveKey === 'special1' ? 'rgba(255, 168, 66, 0.8)' : 'rgba(225, 240, 255, 0.72)';
      ctx.lineWidth = moveKey === 'heavy' ? 14 : 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (moveKey === 'special1') {
        ctx.moveTo(42, -102);
        ctx.lineTo(192, -102);
      } else {
        ctx.arc(30, -98, moveKey === 'heavy' ? 136 : 112, -1.1, 0.65);
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  // --- BACKGROUND STREAMER DESK (Harpeeer's Glamorous Wife Streaming with '$' Alerts!) ---
  _drawStreamerDesk(ctx, engine) {
    const t = engine.elapsed;
    const hype = engine.streamHypeTimer > 0;
    const cx = 640;
    const deskY = 548;

    ctx.save();

    // Soft warm-emerald monitor ambient glow against the back sanctum arch
    const glow = ctx.createRadialGradient(cx, deskY - 68, 12, cx, deskY - 65, hype ? 185 : 140);
    glow.addColorStop(0, hype ? 'rgba(69, 212, 123, 0.34)' : 'rgba(232, 146, 98, 0.22)');
    glow.addColorStop(0.55, hype ? 'rgba(230, 186, 99, 0.14)' : 'rgba(184, 52, 68, 0.1)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, deskY - 68, hype ? 185 : 140, 0, Math.PI * 2);
    ctx.fill();

    // Sleek Gaming Chair Backrest (behind her)
    ctx.fillStyle = '#241a1d';
    ctx.strokeStyle = '#b8252a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - 28, deskY - 122, 56, 78, 12);
    ctx.fill();
    ctx.stroke();

    // Stylish Glamorous Streamer Wife (sitting at desk, waving/cheering on donations!)
    const sway = Math.sin(t * (hype ? 7 : 2.6)) * (hype ? 3.5 : 1.5);
    ctx.save();
    ctx.translate(cx, deskY - 68);

    // Long flowing dark glamorous hair (back layer)
    ctx.fillStyle = '#1b1214';
    ctx.beginPath();
    ctx.ellipse(sway * 0.5, -26, 22, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    // Chic crimson top / shoulders
    ctx.fillStyle = '#b82538';
    ctx.strokeStyle = '#1a0a0d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-24, 18);
    ctx.quadraticCurveTo(-22, -8, -10, -14);
    ctx.lineTo(10, -14);
    ctx.quadraticCurveTo(22, -8, 24, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Neck & Glam Face
    ctx.fillStyle = '#e8bca0';
    ctx.fillRect(-5, -24, 10, 14);
    ctx.beginPath();
    ctx.arc(sway * 0.4, -36, 13.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair bangs & side waves
    ctx.fillStyle = '#1b1214';
    ctx.beginPath();
    ctx.arc(sway * 0.4, -40, 14, Math.PI * 0.9, Math.PI * 2.1);
    ctx.fill();

    // Cute Gaming Headset with Glowing Accent
    ctx.strokeStyle = '#e6ba63';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sway * 0.4, -38, 15.5, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.fillStyle = '#c9332b';
    ctx.beginPath();
    ctx.ellipse(sway * 0.4 - 14, -36, 4.5, 7, 0, 0, Math.PI * 2);
    ctx.ellipse(sway * 0.4 + 14, -36, 4.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes & Smile
    ctx.fillStyle = '#1b1210';
    ctx.beginPath();
    ctx.arc(sway * 0.4 - 4.5, -36, 1.8, 0, Math.PI * 2);
    ctx.arc(sway * 0.4 + 4.5, -36, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a82b3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sway * 0.4, -31, 4.5, 0.15, Math.PI - 0.15);
    ctx.stroke();

    // Raised cheering hand when Harpeeer rains cash!
    if (hype) {
      ctx.strokeStyle = '#e8bca0';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(18, 4);
      ctx.lineTo(30, -24 + Math.sin(t * 16) * 6);
      ctx.stroke();
    }
    ctx.restore();

    // Illuminated Ring Light beside desk
    ctx.strokeStyle = '#fff5df';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx + 88, deskY - 92, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#4c4643';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + 88, deskY - 76);
    ctx.lineTo(cx + 88, deskY);
    ctx.stroke();

    // Streaming Desk Surface & Legs
    ctx.fillStyle = '#241d1a';
    ctx.strokeStyle = '#5c4632';
    ctx.lineWidth = 2;
    ctx.fillRect(cx - 108, deskY - 48, 216, 12);
    ctx.strokeRect(cx - 108, deskY - 48, 216, 12);
    ctx.fillStyle = '#1a1513';
    ctx.fillRect(cx - 98, deskY - 36, 10, 40);
    ctx.fillRect(cx + 88, deskY - 36, 10, 40);

    // Dual Computer Monitors (angled left & right on desk, facing her with rear RGB glow + front stream badge)
    const monBg = hype ? '#133d24' : '#18242e';
    const monBorder = hype ? '#45d47b' : '#d6a452';
    // Left Monitor
    ctx.fillStyle = monBg;
    ctx.strokeStyle = monBorder;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - 94, deskY - 94, 56, 40, 4);
    ctx.fill();
    ctx.stroke();
    // Right Monitor
    ctx.beginPath();
    ctx.roundRect(cx + 38, deskY - 94, 56, 40, 4);
    ctx.fill();
    ctx.stroke();

    // Screen graphics: Live Stream badge & $$$ donation ticker
    ctx.fillStyle = '#e03c31';
    ctx.fillRect(cx - 88, deskY - 88, 18, 8);
    ctx.fillStyle = '#fff';
    ctx.font = '800 7px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LIVE', cx - 79, deskY - 82);

    ctx.fillStyle = '#45d47b';
    ctx.font = '900 15px "Barlow Condensed", sans-serif';
    ctx.fillText(hype ? '$$$ HYPE!' : '$ STREAM $', cx - 66, deskY - 64);
    ctx.fillText(hype ? '+$999' : 'CHAT $$$', cx + 66, deskY - 68);

    // Floating Green '$' Money Signs Rising Above the Stream!
    for (const m of engine.streamMoneySigns) {
      const alpha = Math.min(1, (m.life / m.maxLife) * 1.4);
      ctx.save();
      ctx.globalAlpha = alpha * 0.9;
      ctx.font = `900 ${Math.round(m.size)}px "Barlow Condensed", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#091f10';
      ctx.strokeText('$', m.x, m.y);
      ctx.fillStyle = '#45d47b';
      ctx.fillText('$', m.x, m.y);
      ctx.restore();
    }

    ctx.restore();
  }

  _drawCashBills(ctx, engine) {
    for (const b of engine.cashBills) {
      const alpha = Math.min(1, (b.life / b.maxLife) * 1.5);
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#45d47b';
      ctx.strokeStyle = '#113d20';
      ctx.lineWidth = 1.6;
      ctx.fillRect(-12, -6, 24, 12);
      ctx.strokeRect(-12, -6, 24, 12);
      ctx.fillStyle = '#0e361c';
      ctx.font = '900 10px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$', 0, 0.5);
      ctx.restore();
    }
  }

  // --- HARPEEER: THE STREAM LYCAN (Towering Wolf Form vs. Very Short Crouched Nerdy Weak Form!) ---
  _drawHarpeeerArticulated(ctx, f, isGhost) {
    const isNerdy = f.isWeakNerdy || f.state === 'raincash';
    if (isNerdy) {
      this._drawHarpeeerNerdyForm(ctx, f, isGhost);
    } else {
      this._drawHarpeeerWolfForm(ctx, f, isGhost);
    }
  }

  _drawHarpeeerNerdyForm(ctx, f, isGhost) {
    const t = f.animTime;
    const isAttack = f.state === 'attack' && f.currentMove;
    const isRaining = f.state === 'raincash';
    const bob = Math.sin(t * 7) * 2.5;

    // Very short, deeply crouched/low-hunched nerdy silhouette (~92px tall!)
    const hipY = -36 + bob;
    const skin = isGhost ? '#45d47b' : '#e6bda0';
    const vest = isGhost ? '#2ec986' : '#314257';
    const shirt = '#dfe5ec';

    // 1. Kneeling / Deeply Crouched Skinny Legs
    this._drawLimb(ctx, -10, hipY, -24, -14, -30, -4, '#2d333b', '#1c1c1e', 11, 9);
    this._drawLimb(ctx, 8, hipY, 22, -16, 14, -4, '#363d47', '#242428', 11, 9);

    // 2. Tiny Hunched Torso (collared shirt + nerdy sweater vest)
    ctx.save();
    ctx.translate(0, hipY);
    ctx.rotate(isRaining ? -0.1 : 0.34);

    ctx.fillStyle = vest;
    ctx.strokeStyle = '#11151b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-14, 4);
    ctx.lineTo(-16, -34);
    ctx.lineTo(18, -34);
    ctx.lineTo(14, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // White Collar V
    ctx.fillStyle = shirt;
    ctx.beginPath();
    ctx.moveTo(-5, -34);
    ctx.lineTo(9, -34);
    ctx.lineTo(4, -18);
    ctx.closePath();
    ctx.fill();

    // Nerdy Head (oversized relative to his tiny crouched body!)
    ctx.fillStyle = skin;
    ctx.strokeStyle = '#24160e';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(8, -48, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Messy Nerdy Hair
    ctx.fillStyle = '#3b281c';
    ctx.beginPath();
    ctx.arc(5, -52, 14.5, Math.PI * 0.9, Math.PI * 2.02);
    ctx.fill();

    // Big Thick Round Nerdy Glasses!
    if (!isGhost) {
      ctx.fillStyle = 'rgba(215, 240, 255, 0.35)';
      ctx.strokeStyle = '#141214';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(16, -49, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#18120e';
      ctx.beginPath();
      ctx.arc(18, -49, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Arms — Either flinging cash out of his leather wallet OR tiny weak slaps!
    if (isRaining) {
      const flick = Math.sin(t * 24) * 10;
      this._drawArm(ctx, 8, hipY - 26, 26, hipY - 46 + flick, shirt, skin);
      // Open Fat Leather Wallet spilling green bills!
      ctx.save();
      ctx.translate(28, hipY - 48 + flick * 0.5);
      ctx.rotate(-0.35);
      ctx.fillStyle = '#5c361c';
      ctx.strokeStyle = '#1a0e07';
      ctx.lineWidth = 2;
      ctx.fillRect(-10, -8, 22, 16);
      ctx.strokeRect(-10, -8, 22, 16);
      ctx.fillStyle = '#45d47b';
      ctx.fillRect(-6, -13, 14, 8);
      ctx.restore();
    } else if (isAttack) {
      const flap = Math.sin(f.moveElapsed * 28) * 12;
      this._drawArm(ctx, 10, hipY - 24, 42, hipY - 20 + flap, shirt, skin);
    } else {
      // Hunched low arms near ground
      this._drawArm(ctx, 10, hipY - 24, 24, -10, shirt, skin);
    }
  }

  _drawHarpeeerWolfForm(ctx, f, isGhost) {
    const t = f.animTime;
    const isAttack = f.state === 'attack' && f.currentMove;
    const moveKey = f.currentMoveKey;
    const moveP = isAttack
      ? Math.min(1, f.moveElapsed / (f.currentMove.startup + f.currentMove.active + f.currentMove.recovery))
      : 0;
    const inActive =
      isAttack && f.moveElapsed >= f.currentMove.startup && f.moveElapsed <= f.currentMove.startup + f.currentMove.active;

    let bob = Math.sin(t * 6) * 4;
    let torsoTilt = 0.24; // Ferocious forward predator hunch
    let torsoY = -108 + bob;
    let frontHand = { x: 46, y: torsoY + 18 };
    let backHand = { x: 12, y: torsoY + 26 };
    let frontFoot = { x: 24, y: -4 };
    let backFoot = { x: -26, y: -4 };
    let kneeFront = { x: 30, y: -48 };
    let kneeBack = { x: -12, y: -46 };

    if (f.state === 'walk') {
      const stride = Math.sin(t * 12);
      bob = Math.abs(Math.cos(t * 12)) * -8;
      torsoY = -108 + bob;
      torsoTilt = 0.34;
      frontFoot = { x: 20 + stride * 30, y: -4 - Math.max(0, stride) * 14 };
      backFoot = { x: -22 - stride * 30, y: -4 - Math.max(0, -stride) * 14 };
      frontHand = { x: 50 - stride * 12, y: torsoY + 18 };
    } else if (f.state === 'crouch' || f.state === 'blockstun') {
      torsoY = -78;
      torsoTilt = 0.12;
      frontHand = { x: 36, y: torsoY - 8 };
      backHand = { x: 22, y: torsoY + 4 };
    } else if (f.state === 'hitstun') {
      torsoTilt = -0.28;
      torsoY = -102;
    } else if (f.state === 'victory') {
      // Head thrown back in victorious Lycan howl!
      torsoTilt = -0.18;
      torsoY = -116;
      frontHand = { x: 38, y: torsoY - 46 };
      backHand = { x: -28, y: torsoY - 42 };
    } else if (isAttack) {
      if (moveKey === 'light') {
        const ext = inActive ? 1 : Math.sin(moveP * Math.PI);
        torsoTilt = 0.36;
        frontHand = { x: 36 + ext * 76, y: torsoY + 2 - ext * 10 };
        backHand = { x: -12, y: torsoY + 22 };
      } else if (moveKey === 'heavy') {
        // Savage Fang Lunge!
        const ext = inActive ? 1 : Math.sin(moveP * Math.PI);
        torsoTilt = 0.48;
        frontHand = { x: 40 + ext * 98, y: torsoY + 4 };
        backHand = { x: 22 + ext * 76, y: torsoY + 18 };
      } else if (moveKey === 'special1') {
        // Lunar Howl Uppercut!
        torsoTilt = -0.15;
        torsoY = -122;
        frontHand = { x: 46, y: torsoY - 62 };
        backHand = { x: -14, y: torsoY + 14 };
      } else if (moveKey === 'special2') {
        // Alpha Wolf Pounce (full horizontal predatory leap!)
        torsoTilt = 0.85;
        torsoY = -92;
        frontHand = { x: 96, y: -74 };
        backHand = { x: 78, y: -56 };
        frontFoot = { x: -58, y: -58 };
        backFoot = { x: -72, y: -38 };
        kneeFront = { x: -24, y: -64 };
        kneeBack = { x: -34, y: -48 };
      }
    }

    const hipX = 0;
    const hipY = torsoY + 46;
    const furMain = isGhost ? '#ffb838' : '#2f2d34';
    const furLight = isGhost ? '#ffe08a' : '#4f4c57';
    const furDark = isGhost ? '#c9781c' : '#1a191e';

    // 1. Bushy Wolf Tail swaying behind
    const tailWag = Math.sin(t * 10) * 14;
    ctx.save();
    ctx.strokeStyle = furDark;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hipX - 16, hipY - 4);
    ctx.quadraticCurveTo(hipX - 48, hipY - 10 + tailWag, hipX - 66, hipY - 34 + tailWag);
    ctx.stroke();
    ctx.strokeStyle = furLight;
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.restore();

    // 2. Back Wolf Leg (digitigrade predatory stance)
    this._drawLimb(ctx, hipX - 10, hipY, kneeBack.x, kneeBack.y, backFoot.x, backFoot.y, furDark, '#141317', 19, 14);

    // 3. Back Wolf Arm & Claws
    this._drawWolfArm(ctx, hipX - 12, torsoY + 4, backHand.x, backHand.y, furDark, isGhost);

    // 4. Front Wolf Leg
    this._drawLimb(ctx, hipX + 10, hipY, kneeFront.x, kneeFront.y, frontFoot.x, frontFoot.y, furMain, '#1e1c22', 20, 14);

    // 5. Hulking Wolf Torso with Jagged Mane & Shredded Nerdy Collar
    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(torsoTilt);

    // Broad Muscular Wolf Chest
    ctx.fillStyle = furMain;
    ctx.strokeStyle = '#0c0b0e';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-20, 6);
    ctx.lineTo(-32, -58);
    ctx.lineTo(32, -58);
    ctx.lineTo(20, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Jagged Fur Mane & Shredded Nerdy Sweater Vest Scraps!
    ctx.fillStyle = furLight;
    ctx.beginPath();
    ctx.moveTo(-24, -56);
    ctx.lineTo(-10, -28);
    ctx.lineTo(2, -40);
    ctx.lineTo(14, -24);
    ctx.lineTo(26, -56);
    ctx.closePath();
    ctx.fill();

    // Shredded blue-grey vest scraps at waist
    ctx.fillStyle = '#314257';
    ctx.fillRect(-20, -10, 40, 12);

    // Fierce Wolf Head, Pointed Ears & Fanged Snout
    ctx.fillStyle = furMain;
    ctx.strokeStyle = '#0c0b0e';
    ctx.lineWidth = 2.4;
    // Pointed Wolf Ears
    ctx.beginPath();
    ctx.moveTo(-10, -82);
    ctx.lineTo(-20, -110);
    ctx.lineTo(4, -92);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(4, -84);
    ctx.lineTo(14, -112);
    ctx.lineTo(22, -88);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wolf Skull & Snout
    ctx.beginPath();
    ctx.arc(4, -76, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(14, -84);
    ctx.lineTo(38, -76);
    ctx.lineTo(34, -64);
    ctx.lineTo(12, -64);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!isGhost) {
      // Glowing Amber Predator Eye
      ctx.fillStyle = '#ffb838';
      ctx.beginPath();
      ctx.moveTo(10, -82);
      ctx.lineTo(21, -79);
      ctx.lineTo(14, -74);
      ctx.closePath();
      ctx.fill();

      // Crooked Nerdy Glasses Still Perched on Wolf Snout!
      ctx.strokeStyle = '#141214';
      ctx.lineWidth = 2.4;
      ctx.fillStyle = 'rgba(215, 240, 255, 0.22)';
      ctx.beginPath();
      ctx.arc(17, -77, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Snout Nose & White Fangs
      ctx.fillStyle = '#111014';
      ctx.beginPath();
      ctx.arc(36, -75, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f5eee0';
      ctx.beginPath();
      ctx.moveTo(22, -66);
      ctx.lineTo(25, -59);
      ctx.lineTo(28, -66);
      ctx.moveTo(30, -66);
      ctx.lineTo(33, -60);
      ctx.lineTo(35, -66);
      ctx.fill();
    }

    ctx.restore();

    // 6. Front Wolf Arm & Glowing Razor Claws
    const fShX = hipX + Math.sin(torsoTilt) * 44 + 16;
    const fShY = hipY - Math.cos(torsoTilt) * 44;
    this._drawWolfArm(ctx, fShX, fShY, frontHand.x, frontHand.y, furMain, isGhost);

    // 7. Ferocious Claw Slash Arcs during active frames!
    if (!isGhost && inActive) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 184, 56, 0.85)';
      ctx.lineWidth = moveKey === 'special1' || moveKey === 'special2' ? 7 : 5;
      ctx.lineCap = 'round';
      for (let c = -1; c <= 1; c++) {
        ctx.beginPath();
        ctx.arc(frontHand.x - 16, frontHand.y + c * 11, 46, -0.85, 0.85);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  _drawWolfArm(ctx, sx, sy, hx, hy, furColor, isGhost) {
    ctx.save();
    ctx.strokeStyle = '#0c0b0e';
    ctx.lineWidth = 20;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(hx, hy);
    ctx.stroke();

    ctx.strokeStyle = furColor;
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(hx, hy);
    ctx.stroke();

    // Razor Claws!
    if (!isGhost) {
      ctx.strokeStyle = '#f5ead6';
      ctx.lineWidth = 3;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(hx + 6, hy + i * 6);
        ctx.lineTo(hx + 20, hy + i * 8 - 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // --- CORNER SPACE HEATERS (For ShaNet's Warmth Mechanic) ---
  _drawSpaceHeaters(ctx, engine) {
    const time = engine.elapsed;
    const anyChilly = engine.fighters.some((f) => f.id === 'shanet' && f.isChilly);
    const heaters = [
      { x: HEATER_LEFT_X - 42, dir: 1 },
      { x: HEATER_RIGHT_X + 42, dir: -1 },
    ];

    for (const h of heaters) {
      const y = FLOOR_Y;
      const pulse = 0.78 + Math.sin(time * 7) * 0.22;

      ctx.save();
      // Warm radiant floor glow reaching inward
      const glow = ctx.createRadialGradient(h.x + h.dir * 26, y - 34, 8, h.x + h.dir * 30, y - 30, anyChilly ? 155 : 120);
      glow.addColorStop(0, `rgba(255, 118, 36, ${0.42 * pulse})`);
      glow.addColorStop(0.55, `rgba(232, 74, 24, ${0.14 * pulse})`);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(h.x + h.dir * 26, y - 34, anyChilly ? 155 : 120, 0, Math.PI * 2);
      ctx.fill();

      // Metal Space Heater Cabinet
      ctx.fillStyle = '#2d2927';
      ctx.strokeStyle = '#110e0d';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(h.x - 24, y - 72, 48, 70, 5);
      ctx.fill();
      ctx.stroke();

      // Top Handle & Dial
      ctx.strokeStyle = '#68615d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(h.x - 14, y - 72);
      ctx.lineTo(h.x - 10, y - 81);
      ctx.lineTo(h.x + 10, y - 81);
      ctx.lineTo(h.x + 14, y - 72);
      ctx.stroke();

      // Glowing Radiant Heating Coils
      ctx.fillStyle = '#47150a';
      ctx.fillRect(h.x - 18, y - 58, 36, 44);

      for (let row = 0; row < 3; row++) {
        const cy = y - 50 + row * 14;
        ctx.strokeStyle = `rgba(255, 128, 38, ${0.85 * pulse})`;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(h.x - 15, cy);
        ctx.lineTo(h.x + 15, cy);
        ctx.stroke();

        ctx.strokeStyle = '#ffe29e';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(h.x - 14, cy);
        ctx.lineTo(h.x + 14, cy);
        ctx.stroke();
      }

      // Protective Front Grill Bars
      ctx.strokeStyle = '#1d1a18';
      ctx.lineWidth = 1.6;
      for (let gx = -12; gx <= 12; gx += 8) {
        ctx.beginPath();
        ctx.moveTo(h.x + gx, y - 58);
        ctx.lineTo(h.x + gx, y - 14);
        ctx.stroke();
      }

      // Rising Wavy Heat Shimmer Lines
      ctx.strokeStyle = `rgba(255, 170, 82, ${0.38 * pulse})`;
      ctx.lineWidth = 2;
      for (let w = -1; w <= 1; w++) {
        const wx = h.x + w * 13;
        const wave = Math.sin(time * 6 + w * 2) * 4;
        ctx.beginPath();
        ctx.moveTo(wx, y - 84);
        ctx.quadraticCurveTo(wx + wave, y - 102, wx - wave, y - 118);
        ctx.stroke();
      }

      // Compact Heater Tag (pulses gold when ShaNet needs heat!)
      ctx.font = '800 11px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = anyChilly && Math.floor(time * 5) % 2 === 0 ? '#ffd078' : 'rgba(242, 184, 108, 0.72)';
      ctx.fillText('HEATER', h.x, y - 87);
      ctx.restore();
    }
  }

  _drawShoe(ctx, x, y, rot, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    // Stylish Crimson & Gold Platform Shoe
    ctx.fillStyle = '#1b1615';
    ctx.strokeStyle = '#090706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, 2);
    ctx.lineTo(14, 2);
    ctx.quadraticCurveTo(21, 2, 22, 9);
    ctx.lineTo(-16, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#c42b2b';
    ctx.beginPath();
    ctx.moveTo(-13, 2);
    ctx.lineTo(-6, -10);
    ctx.lineTo(6, -4);
    ctx.lineTo(15, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e6ba63';
    ctx.fillRect(-15, 6, 36, 3.5);
    ctx.restore();
  }

  _drawDroppedShoes(ctx, engine) {
    const t = engine.elapsed;
    for (const s of engine.droppedShoes) {
      const pulse = 0.5 + Math.sin(t * 7 + s.bobPhase) * 0.35;
      ctx.save();
      ctx.strokeStyle = `rgba(240, 184, 101, ${pulse})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(s.x, FLOOR_Y + 3, 22, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      this._drawShoe(ctx, s.x, s.y - 4, s.rot, 0.95);
    }
  }

  _drawProjectiles(ctx, engine) {
    const t = engine.elapsed;
    for (const p of engine.projectiles) {
      if (p.type === 'flamewave') {
        const dir = p.facing || Math.sign(p.vx) || 1;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.scale(dir, 1);

        // Outer blazing heat halo
        const glow = ctx.createRadialGradient(0, 0, 12, 0, 0, 82);
        glow.addColorStop(0, 'rgba(255, 214, 110, 0.72)');
        glow.addColorStop(0.5, 'rgba(235, 92, 24, 0.45)');
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 82, 0, Math.PI * 2);
        ctx.fill();

        const flicker = Math.sin(t * 28) * 6;
        // Layered Crescent Fire Wave
        ctx.fillStyle = '#d93d14';
        ctx.beginPath();
        ctx.moveTo(-26, -54);
        ctx.quadraticCurveTo(44 + flicker, 0, -26, 54);
        ctx.quadraticCurveTo(6, 0, -26, -54);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#ff9824';
        ctx.beginPath();
        ctx.moveTo(-14, -44);
        ctx.quadraticCurveTo(36 + flicker * 0.6, 0, -14, 44);
        ctx.quadraticCurveTo(8, 0, -14, -44);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#fff3c4';
        ctx.beginPath();
        ctx.moveTo(-4, -30);
        ctx.quadraticCurveTo(24, 0, -4, 30);
        ctx.quadraticCurveTo(10, 0, -4, -30);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
        continue;
      }

      if (p.type === 'ghostsquad') {
        const dir = p.facing || Math.sign(p.vx) || 1;
        // Trio of rushing translucent office coworker ghosts charging across the arena!
        this._drawGhostCoworkerSprite(ctx, p.x - dir * 34, p.y + 42, dir, 0.9, 0.65, 'clipboard', t + 0.6);
        this._drawGhostCoworkerSprite(ctx, p.x + dir * 24, p.y + 44, dir, 1.08, 0.9, 'briefcase', t);
        this._drawGhostCoworkerSprite(ctx, p.x - dir * 6, p.y + 24, dir, 0.95, 0.78, 'stapler', t + 1.3);
        continue;
      }

      // Shoe Projectile Motion trail arc
      ctx.save();
      ctx.strokeStyle = 'rgba(240, 184, 101, 0.55)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045);
      ctx.stroke();
      ctx.restore();
      this._drawShoe(ctx, p.x, p.y, p.rot, 1.15);
    }
  }

  // --- THE JERM: THE FINAL BOSS (Square-Jawed Jacked Boss, Deep Teal Polo, Blue Wraparound Shades, Golden-Brown Swept Hair & Goatee, Coffee Mug) ---
  _drawTheJermArticulated(ctx, f, isGhost) {
    const t = f.animTime;
    const isAttack = f.state === 'attack' && f.currentMove;
    const isSipping = f.state === 'coffeesip' || f.state === 'ultimatesip';

    // Barely moves! Ultra-chill, unbothered massive boss posture
    const bob = Math.sin(t * 2.4) * 1.4;
    let torsoTilt = 0.01;
    let torsoY = -120 + bob;
    let frontFoot = { x: 24, y: -4 };
    let backFoot = { x: -24, y: -4 };
    let kneeFront = { x: 24, y: -50 };
    let kneeBack = { x: -22, y: -50 };

    // Front hand ALWAYS holds his steaming coffee mug steadily!
    let coffeeHand = { x: 34, y: torsoY + 12 };
    // Back hand barely lifts — lazily points forward when summoning coworker ghosts!
    let commandHand = { x: -28, y: torsoY + 26 };

    if (f.state === 'walk') {
      // Minimal unfazed swagger — barely shifts his feet and NEVER spills his coffee
      const stride = Math.sin(t * 5.2);
      frontFoot = { x: 22 + stride * 12, y: -4 - Math.max(0, stride) * 3 };
      backFoot = { x: -22 - stride * 12, y: -4 - Math.max(0, -stride) * 3 };
      coffeeHand = { x: 34, y: torsoY + 12 };
    } else if (f.state === 'crouch' || f.state === 'blockstun') {
      torsoY = -98;
      coffeeHand = { x: 32, y: torsoY + 6 };
      commandHand = { x: 22, y: torsoY - 6 };
      kneeFront = { x: 28, y: -38 };
      kneeBack = { x: -24, y: -38 };
    } else if (isSipping) {
      // Calmly lifts his steaming coffee mug right up to his mouth for a smug sip!
      const sipLift = f.state === 'ultimatesip' ? 1 : Math.sin(Math.min(1, f.stateTimer / 0.58) * Math.PI);
      torsoTilt = -0.05 * sipLift;
      coffeeHand = { x: 34 - sipLift * 14, y: torsoY + 12 - sipLift * 44 };
      commandHand = { x: -26, y: torsoY + 24 };
    } else if (f.state === 'hitstun') {
      torsoTilt = -0.14;
      coffeeHand = { x: 36, y: torsoY + 10 }; // Still doesn't drop the coffee!
    } else if (f.state === 'victory') {
      // Smug victory toast with his coffee mug
      coffeeHand = { x: 36, y: torsoY - 26 + Math.sin(t * 3) * 2 };
      commandHand = { x: -28, y: torsoY + 22 };
    } else if (isAttack) {
      // The Jerm barely moves — just casually gestures with his free hand to summon ghost coworkers!
      commandHand = { x: 46, y: torsoY - 8 };
      coffeeHand = { x: 28, y: torsoY + 16 };
    }

    const hipX = 0;
    const hipY = torsoY + 52;
    const skin = isGhost ? '#ffd275' : '#e2c29d';
    const polo = isGhost ? '#2ca8cc' : '#0c5c78';
    const poloDark = isGhost ? '#1c6d87' : '#083f54';
    const hair = isGhost ? '#ffd275' : '#9c6822';
    const khaki = isGhost ? '#b59d74' : '#a8926e';

    // 1. Sturdy Khaki Chinos & Dark Dress-Casual Shoes
    this._drawLimb(ctx, hipX - 12, hipY, kneeBack.x, kneeBack.y, backFoot.x, backFoot.y, '#947e5c', '#261a12', 24, 19);
    this._drawLimb(ctx, hipX + 12, hipY, kneeFront.x, kneeFront.y, frontFoot.x, frontFoot.y, khaki, '#2e2017', 25, 20);

    // 2. Back Muscular Arm in Fitted Teal Polo Sleeve
    const bShX = hipX - 24;
    const bShY = torsoY - 12;
    this._drawJermMuscleArm(ctx, bShX, bShY, commandHand.x, commandHand.y, skin, poloDark, isGhost);

    // 3. Super-Buffed Broad Torso in Deep Teal Collared Polo Shirt!
    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(torsoTilt);

    // Broad fitted deep teal polo torso
    ctx.fillStyle = polo;
    ctx.strokeStyle = '#051d26';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-27, 8);
    ctx.lineTo(-37, -64);
    ctx.lineTo(37, -64);
    ctx.lineTo(27, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crisp Folded Polo Collar & Button Placket
    ctx.fillStyle = poloDark;
    ctx.beginPath();
    ctx.moveTo(-18, -64);
    ctx.lineTo(4, -50);
    ctx.lineTo(22, -64);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(0, -52, 8, 22);

    // Dark Leather Belt & Brass Buckle
    ctx.fillStyle = '#241811';
    ctx.fillRect(-27, -2, 54, 10);
    ctx.fillStyle = '#d6a452';
    ctx.fillRect(-2, -1, 13, 8);

    // Thick Muscular Neck
    ctx.fillStyle = skin;
    ctx.fillRect(-11, -76, 24, 15);

    // Strong Square-Jawed Head (distinctive flat-sided angular jaw!)
    ctx.fillStyle = skin;
    ctx.strokeStyle = '#5c412a';
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.roundRect(-14, -108, 34, 44, [10, 10, 8, 8]);
    ctx.fill();
    ctx.stroke();

    // Swept-Back Golden-Brown / Dirty-Blond Hair!
    ctx.fillStyle = hair;
    ctx.strokeStyle = '#4f310d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-16, -88);
    ctx.lineTo(-16, -106);
    ctx.quadraticCurveTo(2, -118, 20, -106);
    ctx.lineTo(20, -96);
    ctx.quadraticCurveTo(6, -101, -6, -96);
    ctx.lineTo(-8, -84);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Furrowed Golden-Brown Eyebrow Peeking Above Shades
    if (!isGhost) {
      ctx.strokeStyle = '#8c5c1c';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(4, -96);
      ctx.lineTo(18, -94);
      ctx.stroke();
    }

    // Iconic Wraparound Black & Reflective Cobalt-Blue Sport Sunglasses!
    ctx.fillStyle = '#0a0c12';
    ctx.strokeStyle = '#040508';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    // Side arm temple wrapping back to ear + angled front sport visor
    ctx.moveTo(-11, -91);
    ctx.lineTo(2, -92);
    ctx.lineTo(23, -90);
    ctx.lineTo(21, -81);
    ctx.quadraticCurveTo(10, -79, 2, -83);
    ctx.lineTo(-11, -87);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Reflective Cobalt-Blue Lens Sheen
    if (!isGhost) {
      const lensGrad = ctx.createLinearGradient(3, -91, 21, -81);
      lensGrad.addColorStop(0, '#3884ff');
      lensGrad.addColorStop(0.55, '#12307a');
      lensGrad.addColorStop(1, '#2a64e8');
      ctx.fillStyle = lensGrad;
      ctx.beginPath();
      ctx.moveTo(4, -90.5);
      ctx.lineTo(21, -89);
      ctx.lineTo(19, -82.5);
      ctx.lineTo(4, -84);
      ctx.closePath();
      ctx.fill();
      // Specular highlight slash
      ctx.strokeStyle = '#99ccff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(8, -89);
      ctx.lineTo(15, -83.5);
      ctx.stroke();
    }

    // Stern Frown, Tiny Soul Patch & Trimmed Golden-Brown Chin Goatee!
    if (!isGhost) {
      ctx.strokeStyle = '#4a2e1d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(9, -74);
      ctx.lineTo(16, -73);
      ctx.stroke();
    }
    ctx.fillStyle = hair;
    ctx.strokeStyle = '#5c3a10';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(3, -68);
    ctx.quadraticCurveTo(12, -65, 19, -68);
    ctx.quadraticCurveTo(18, -59, 10, -59);
    ctx.quadraticCurveTo(3, -60, 3, -68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore(); // end torso/head

    // 4. Front Massive Muscular Arm (with tight teal polo sleeve) holding his Steaming Coffee Mug!
    const fShX = hipX + Math.sin(torsoTilt) * 52 + 24;
    const fShY = hipY - Math.cos(torsoTilt) * 52;
    this._drawJermMuscleArm(ctx, fShX, fShY, coffeeHand.x, coffeeHand.y, skin, polo, isGhost);

    // 5. Steaming Ceramic Boss Coffee Mug!
    if (!isGhost) {
      ctx.save();
      ctx.translate(coffeeHand.x + 6, coffeeHand.y - 2);
      if (isSipping) ctx.rotate(-0.45);

      // Mug Handle
      ctx.strokeStyle = '#e8e2d8';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(-8, 0, 6, Math.PI * 0.5, Math.PI * 1.5);
      ctx.stroke();

      // Ceramic Mug Body
      ctx.fillStyle = '#f5f0e6';
      ctx.strokeStyle = '#1a1412';
      ctx.lineWidth = 2;
      ctx.fillRect(-8, -11, 18, 22);
      ctx.strokeRect(-8, -11, 18, 22);
      // Deep Teal Boss Stripe on Mug
      ctx.fillStyle = '#0c5c78';
      ctx.fillRect(-8, -3, 18, 6);

      // Animated Rising Hot Coffee Steam Wisps
      const steamShift = Math.sin(t * 7) * 3;
      ctx.strokeStyle = 'rgba(255, 244, 214, 0.72)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-2, -14);
      ctx.quadraticCurveTo(-5 + steamShift, -22, 0, -30);
      ctx.moveTo(5, -14);
      ctx.quadraticCurveTo(8 - steamShift, -23, 3, -32);
      ctx.stroke();

      ctx.restore();
    }
  }

  _drawJermMuscleArm(ctx, sx, sy, hx, hy, skin, sleeveColor, isGhost) {
    ctx.save();
    const mx = (sx + hx) / 2 + 5;
    const my = (sy + hy) / 2 + 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Thick outline for huge biceps
    ctx.strokeStyle = '#170d08';
    ctx.lineWidth = 24;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(mx, my);
    ctx.lineTo(hx, hy);
    ctx.stroke();

    // Bare jacked upper arm & forearm
    ctx.strokeStyle = skin;
    ctx.lineWidth = 19;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(mx, my);
    ctx.lineTo(hx, hy);
    ctx.stroke();

    // Fitted Short Polo Sleeve hugging top of shoulder/bicep
    ctx.strokeStyle = sleeveColor;
    ctx.lineWidth = 21;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + (mx - sx) * 0.52, sy + (my - sy) * 0.52);
    ctx.stroke();

    // Forearm highlight curve
    if (!isGhost) {
      ctx.strokeStyle = '#f5dfc2';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(mx + 1, my - 2);
      ctx.lineTo(hx - 4, hy - 3);
      ctx.stroke();
    }

    // Fist/Hand
    ctx.fillStyle = skin;
    ctx.strokeStyle = '#3d281a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(hx, hy, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // --- SPECTRAL COWORKER GHOST SPRITE (Summoned by The Jerm for ALL Attacks!) ---
  _drawGhostCoworkerSprite(ctx, x, y, facing, scale = 1, alpha = 0.85, prop = 'clipboard', t = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing * scale, scale);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

    const floatY = Math.sin(t * 11) * 5;
    ctx.translate(0, floatY);

    // Eerie cyan ectoplasmic halo
    const halo = ctx.createRadialGradient(0, -82, 10, 0, -82, 74);
    halo.addColorStop(0, 'rgba(130, 240, 255, 0.42)');
    halo.addColorStop(1, 'rgba(0, 180, 220, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -82, 74, 0, Math.PI * 2);
    ctx.fill();

    // Translucent wavy ghostly office-shirt body tapering into ectoplasm
    const ghostGrad = ctx.createLinearGradient(0, -135, 0, -10);
    ghostGrad.addColorStop(0, 'rgba(205, 250, 255, 0.88)');
    ghostGrad.addColorStop(0.65, 'rgba(92, 224, 255, 0.64)');
    ghostGrad.addColorStop(1, 'rgba(56, 180, 220, 0.08)');
    ctx.fillStyle = ghostGrad;
    ctx.strokeStyle = '#c8fbff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-24, -18);
    ctx.quadraticCurveTo(-28, -82, -18, -112);
    ctx.lineTo(18, -112);
    ctx.quadraticCurveTo(30, -82, 24, -18);
    ctx.quadraticCurveTo(14, -30, 6, -14);
    ctx.quadraticCurveTo(-2, -28, -10, -14);
    ctx.quadraticCurveTo(-18, -28, -24, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Spectral Office Necktie & Employee ID Lanyard!
    ctx.fillStyle = 'rgba(255, 226, 150, 0.85)';
    ctx.beginPath();
    ctx.moveTo(4, -108);
    ctx.lineTo(10, -70);
    ctx.lineTo(5, -60);
    ctx.lineTo(-1, -70);
    ctx.closePath();
    ctx.fill();
    // Spectral ID Badge
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.fillRect(-14, -92, 10, 13);

    // Translucent Coworker Head & Glowing White Eyes
    ctx.fillStyle = 'rgba(210, 252, 255, 0.9)';
    ctx.beginPath();
    ctx.arc(2, -128, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Neat ghostly side-part hair
    ctx.fillStyle = 'rgba(84, 200, 232, 0.85)';
    ctx.beginPath();
    ctx.arc(0, -133, 15.5, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(9, -128, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Lunging Ghost Arm & Corporate Weapon Prop (Clipboard / Giant Briefcase / Stapler!)
    ctx.strokeStyle = 'rgba(180, 248, 255, 0.9)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(12, -98);
    ctx.lineTo(48, -94);
    ctx.stroke();

    if (prop === 'briefcase') {
      // Heavy Spectral HR Briefcase Slam!
      ctx.fillStyle = 'rgba(255, 210, 117, 0.85)';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2;
      ctx.fillRect(42, -112, 34, 26);
      ctx.strokeRect(42, -112, 34, 26);
      ctx.strokeRect(52, -118, 14, 6);
    } else if (prop === 'stapler') {
      // Oversized Spectral Office Stapler!
      ctx.fillStyle = 'rgba(255, 96, 80, 0.88)';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.fillRect(42, -104, 28, 12);
      ctx.strokeRect(42, -104, 28, 12);
    } else {
      // Glowing Spectral Clipboard / Coffee Tray!
      ctx.fillStyle = 'rgba(165, 245, 255, 0.92)';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.fillRect(44, -114, 18, 28);
      ctx.strokeRect(44, -114, 18, 28);
      ctx.fillStyle = '#ffd275';
      ctx.fillRect(48, -118, 10, 5);
    }

    ctx.restore();
  }

  _drawGhostAttacks(ctx, engine) {
    const t = engine.elapsed;
    for (const g of engine.ghostAttacks) {
      const alpha = Math.min(1, (g.life / g.maxLife) * 1.6);
      if (g.type === 'hrslam') {
        // Two ghost coworkers double-slamming giant spectral briefcases!
        this._drawGhostCoworkerSprite(ctx, g.x - g.facing * 26, g.y - 6, g.facing, 1.05, alpha * 0.78, 'briefcase', t);
        this._drawGhostCoworkerSprite(ctx, g.x + g.facing * 16, g.y, g.facing, 1.18, alpha, 'briefcase', t + 0.8);
      } else {
        this._drawGhostCoworkerSprite(ctx, g.x, g.y, g.facing, 1.0, alpha, 'clipboard', t);
      }
    }
  }

  // --- THE JERM ULTIMATE CUTSCENE: GIANT POWERPOINT PRESENTATION BACKDROP ---
  _drawBossCutsceneBackdrop(ctx, engine) {
    const cs = engine.cutscene;
    if (!cs) return;
    const t = engine.elapsed;

    ctx.save();
    // Dramatic darkened boardroom atmosphere over the arena
    ctx.fillStyle = 'rgba(7, 9, 15, 0.8)';
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);

    // Giant Pull-Down PowerPoint Projection Screen centered behind the fighters!
    const sx = 240;
    const sy = 112;
    const sw = 800;
    const sh = 370;

    // Subtle projector glow cone
    const projGlow = ctx.createRadialGradient(640, 290, 60, 640, 290, 480);
    projGlow.addColorStop(0, 'rgba(210, 238, 255, 0.25)');
    projGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = projGlow;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);

    // Metallic Top Projector Roller Housing
    ctx.fillStyle = '#2d3138';
    ctx.strokeStyle = '#ffd275';
    ctx.lineWidth = 2.5;
    ctx.fillRect(sx - 18, sy - 16, sw + 36, 18);
    ctx.strokeRect(sx - 18, sy - 16, sw + 36, 18);

    // Crisp Illuminated Slide Canvas
    ctx.fillStyle = '#f4f6fa';
    ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeStyle = '#1b2230';
    ctx.lineWidth = 4;
    ctx.strokeRect(sx, sy, sw, sh);

    // Corporate PowerPoint Top Header Bar
    ctx.fillStyle = '#b8252a';
    ctx.fillRect(sx, sy, sw, 58);
    ctx.fillStyle = '#ffd275';
    ctx.fillRect(sx, sy + 58, sw, 6);

    ctx.font = '800 13px "Barlow Condensed", sans-serif';
    ctx.fillStyle = '#ffe5ad';
    ctx.textAlign = 'right';
    ctx.fillText(`THE JERM ENTERPRISES · SLIDE ${cs.slideIndex + 1} / 4`, sx + sw - 22, sy + 26);

    ctx.textAlign = 'left';
    ctx.font = '900 30px "Cinzel", serif';
    ctx.fillStyle = '#ffffff';

    if (cs.slideIndex === 0) {
      // SLIDE 1: Q4 SYNERGY MATRIX (Bar chart skyrocketing!)
      ctx.fillText('Q4 SYNERGY MATRIX', sx + 26, sy + 40);
      const bars = [
        { lbl: 'Q1', h: 65, col: '#4a6482' },
        { lbl: 'Q2', h: 108, col: '#3a7ca5' },
        { lbl: 'Q3', h: 162, col: '#e87a24' },
        { lbl: 'Q4 (NOW)', h: 235, col: '#c9241e' },
      ];
      bars.forEach((b, idx) => {
        const bx = sx + 95 + idx * 155;
        const by = sy + sh - 46 - b.h;
        ctx.fillStyle = b.col;
        ctx.fillRect(bx, by, 84, b.h);
        ctx.fillStyle = '#1a1f2b';
        ctx.font = '800 18px "Barlow Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(b.lbl, bx + 42, sy + sh - 22);
      });
      // Red Ascending Trend Arrow
      ctx.strokeStyle = '#c9241e';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(sx + 110, sy + sh - 120);
      ctx.lineTo(sx + 610, sy + 100);
      ctx.stroke();
      ctx.fillStyle = '#c9241e';
      ctx.font = '900 28px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('KPI OUTPUT: +9000%', sx + 70, sy + 115);
    } else if (cs.slideIndex === 1) {
      // SLIDE 2: MANDATORY OVERTIME (Giant Pie Chart!)
      ctx.fillText('MANDATORY OVERTIME', sx + 26, sy + 40);
      const cx = sx + 250;
      const cy = sy + 225;
      // 97% Crimson WORK slice
      ctx.fillStyle = '#c9241e';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 118, 0.25, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      // 3% Tiny Blue SLEEP slice
      ctx.fillStyle = '#3ec5e8';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 118, 0, 0.25);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#181c26';
      ctx.font = '900 26px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('■ 98% MANDATORY WORK', sx + 420, sy + 178);
      ctx.fillStyle = '#2588a8';
      ctx.fillText('■ 2% BLINKING', sx + 420, sy + 222);
      ctx.fillStyle = '#b8252a';
      ctx.font = '900 32px "Barlow Condensed", sans-serif';
      ctx.fillText('PTO REQUEST: DENIED!', sx + 420, sy + 286);
    } else if (cs.slideIndex === 2) {
      // SLIDE 3: PER MY LAST EMAIL (Corporate Bullet Points!)
      ctx.fillText('PER MY LAST EMAIL...', sx + 26, sy + 40);
      const bullets = [
        '• CIRCLE BACK ON YOUR HEALTH BAR',
        '• LEVERAGE 30-HIT COWORKER SYNERGY',
        '• ZERO TOLERANCE FOR COFFEE SPILLS',
        '• IMMEDIATE ACTION ITEM: K.O.',
      ];
      ctx.font = '800 28px "Barlow Condensed", sans-serif';
      bullets.forEach((line, idx) => {
        ctx.fillStyle = idx === 3 ? '#c9241e' : '#181f2c';
        ctx.fillText(line, sx + 56, sy + 132 + idx * 58);
      });
    } else {
      // SLIDE 4: PERFORMANCE REVIEW -> TERMINATED!
      ctx.fillText('FINAL PERFORMANCE REVIEW', sx + 26, sy + 40);
      ctx.fillStyle = '#252c3b';
      ctx.font = '700 24px "Barlow Condensed", sans-serif';
      ctx.fillText('CANDIDATE STATUS: COMPLETELY OUTCLASSED', sx + 48, sy + 122);
      ctx.fillText('BOSS VERDICT: ENJOY THIS COFFEE SIP', sx + 48, sy + 160);

      // Massive Angled Crimson TERMINATED Stamp!
      ctx.save();
      ctx.translate(sx + sw / 2, sy + 258);
      ctx.rotate(-0.11);
      ctx.strokeStyle = '#c9241e';
      ctx.lineWidth = 8;
      ctx.strokeRect(-235, -48, 470, 96);
      ctx.fillStyle = 'rgba(201, 36, 30, 0.12)';
      ctx.fillRect(-235, -48, 470, 96);
      ctx.font = '900 66px "Cinzel", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#c9241e';
      ctx.fillText('TERMINATED', 0, 4);
      ctx.restore();
    }

    // Animated Red Laser Pointer Dot zipping across the PowerPoint Slide!
    const lx = sx + 400 + Math.cos(t * 7.5) * 240;
    const ly = sy + 225 + Math.sin(t * 9.5) * 95;
    const laserGlow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 16);
    laserGlow.addColorStop(0, '#ffffff');
    laserGlow.addColorStop(0.35, '#ff2e2e');
    laserGlow.addColorStop(1, 'rgba(255, 0, 0, 0)');
    ctx.fillStyle = laserGlow;
    ctx.beginPath();
    ctx.arc(lx, ly, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // --- THE JERM ULTIMATE CUTSCENE FOREGROUND (30-Hit Spectral Flurry + Coffee Sip Spotlight) ---
  _drawBossCutsceneForeground(ctx, engine) {
    const cs = engine.cutscene;
    if (!cs) return;
    const t = engine.elapsed;
    const attacker = engine.fighters[cs.attackerSlot];

    // 1. Rapid Spectral Coworker Ghosts slashing through the opponent during the 30-hit combo!
    for (const gf of cs.ghostFlashes) {
      const alpha = Math.min(1, (gf.life / gf.maxLife) * 1.4);
      this._drawGhostCoworkerSprite(ctx, gf.x, gf.y + 88, gf.facing, 0.96, alpha, gf.prop, t);
    }

    // 2. Giant Arcade Boss Ultimate Combo Counter (1 -> 30 HITS!)
    if (cs.hitsLanded > 0) {
      ctx.save();
      const pulse = 1 + Math.sin(t * 28) * 0.05;
      ctx.translate(640, 560);
      ctx.scale(pulse, pulse);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 54px "Cinzel", serif';
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#090707';
      const label = cs.hitsLanded >= 30 ? '30-HIT SYNERGY KOMBO!' : `${cs.hitsLanded} HITS!`;
      ctx.strokeText(label, 0, 0);
      ctx.fillStyle = cs.hitsLanded >= 30 ? '#ff5442' : '#ffd275';
      ctx.fillText(label, 0, 0);
      ctx.restore();
    }

    // 3. Dramatic Golden Spotlight on The Jerm during his Coffee Sip Instant-KO Finale!
    if (cs.stage === 'sip') {
      ctx.save();
      const spot = ctx.createRadialGradient(attacker.x, attacker.y - 115, 24, attacker.x, attacker.y - 115, 195);
      spot.addColorStop(0, 'rgba(255, 226, 150, 0.28)');
      spot.addColorStop(0.6, 'rgba(255, 174, 66, 0.12)');
      spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = spot;
      ctx.beginPath();
      ctx.arc(attacker.x, attacker.y - 115, 195, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // --- SHANET: THE SONIC FORCE (Big Black Woman with Glasses, Sonic Cry & Retrievable Shoes) ---
  _drawShanetArticulated(ctx, f, isGhost) {
    const t = f.animTime;
    const isAttack = f.state === 'attack' && f.currentMove;
    const moveKey = f.currentMoveKey;
    const moveP = isAttack
      ? Math.min(1, f.moveElapsed / (f.currentMove.startup + f.currentMove.active + f.currentMove.recovery))
      : 0;
    const inActive =
      isAttack && f.moveElapsed >= f.currentMove.startup && f.moveElapsed <= f.currentMove.startup + f.currentMove.active;

    let bob = Math.sin(t * 4.5) * 3;
    let torsoTilt = 0.05;
    let torsoY = -110 + bob;
    let frontHand = { x: 36, y: torsoY + 18 };
    let backHand = { x: 14, y: torsoY + 26 };
    let frontFoot = { x: 22, y: -4 };
    let backFoot = { x: -22, y: -4 };
    let kneeFront = { x: 22, y: -44 };
    let kneeBack = { x: -16, y: -44 };
    let mouthOpen = false;

    if (f.state === 'walk') {
      const stride = Math.sin(t * 9);
      bob = Math.abs(Math.cos(t * 9)) * -5;
      torsoY = -110 + bob;
      torsoTilt = 0.09;
      frontFoot = { x: 18 + stride * 24, y: -4 - Math.max(0, stride) * 10 };
      backFoot = { x: -18 - stride * 24, y: -4 - Math.max(0, -stride) * 10 };
      frontHand = { x: 38 - stride * 10, y: torsoY + 18 };
    } else if (f.state === 'crouch' || f.state === 'blockstun') {
      torsoY = -82;
      frontHand = { x: 34, y: torsoY - 10 };
      backHand = { x: 24, y: torsoY + 2 };
      kneeFront = { x: 28, y: -32 };
      kneeBack = { x: -20, y: -32 };
    } else if (f.state === 'warmup') {
      // Cozy crouch rubbing/holding hands toward the corner Space Heater
      torsoY = -86 + Math.sin(t * 14) * 2;
      torsoTilt = 0.22;
      frontHand = { x: 40, y: torsoY + 16 };
      backHand = { x: 32, y: torsoY + 20 };
      kneeFront = { x: 26, y: -34 };
      kneeBack = { x: -18, y: -34 };
    } else if (f.state === 'recover') {
      // Quick stance snapping shoes back on!
      torsoY = -98;
      torsoTilt = -0.08;
      frontHand = { x: 28, y: torsoY + 34 };
      backHand = { x: -16, y: torsoY + 14 };
    } else if (f.state === 'hitstun') {
      torsoTilt = -0.3;
      torsoY = -104;
      frontHand = { x: 12, y: torsoY - 8 };
    } else if (f.state === 'victory') {
      torsoY = -114 + Math.sin(t * 4) * 2;
      frontHand = { x: 34, y: torsoY - 46 };
      backHand = { x: -26, y: torsoY + 16 };
    } else if (isAttack) {
      if (moveKey === 'light') {
        const ext = inActive ? 1 : Math.sin(moveP * Math.PI);
        torsoTilt = 0.14 * ext;
        frontHand = { x: 34 + ext * 68, y: torsoY + 4 };
        backHand = { x: -8, y: torsoY + 20 };
      } else if (moveKey === 'heavy' || moveKey === 'special1') {
        // Booming Sonic Shout / Acoustic Megaphone Roar!
        const roar = inActive ? 1 : Math.sin(moveP * Math.PI);
        torsoTilt = 0.22 * roar;
        torsoY = -112;
        mouthOpen = roar > 0.3;
        frontHand = { x: 24 + roar * 16, y: torsoY - 12 };
        backHand = { x: 14 + roar * 12, y: torsoY - 8 };
      } else if (moveKey === 'special2') {
        // Flying Shoe Toss windup & snappy follow-through!
        const thrown = f.moveElapsed >= f.currentMove.startup;
        torsoTilt = thrown ? 0.28 : -0.22;
        frontHand = thrown ? { x: 64, y: torsoY + 2 } : { x: -26, y: torsoY - 38 };
        backHand = { x: -12, y: torsoY + 24 };
      }
    }

    const hipX = 0;
    const hipY = torsoY + 48;
    const skin = isGhost ? '#f0b865' : '#6d3d25';
    const cardigan = isGhost ? '#e87a24' : '#96321d';
    const cardiganDark = isGhost ? '#b85016' : '#5e1d11';
    const pants = isGhost ? '#c9893e' : '#1f1c20';
    const shoeColor = '#c42b2b';
    const sockColor = '#2c292b';

    // 1. Back Leg (shows shoe if >= 2 shoes on feet, sock if thrown!)
    const backHasShoe = f.shoes >= 2;
    this._drawLimb(
      ctx,
      hipX - 10,
      hipY,
      kneeBack.x,
      kneeBack.y,
      backFoot.x,
      backFoot.y,
      pants,
      backHasShoe ? shoeColor : sockColor,
      20,
      15
    );
    if (!isGhost && backHasShoe) {
      ctx.fillStyle = '#e6ba63';
      ctx.fillRect(backFoot.x - 6, backFoot.y + 4, 24, 3.5);
    }

    // 2. Back Arm (Cardigan sleeve)
    this._drawArm(ctx, hipX - 16, torsoY + 4, backHand.x, backHand.y, cardiganDark, skin);

    // 3. Front Leg (shows shoe if >= 1 shoe on feet, sock if both thrown!)
    const frontHasShoe = f.shoes >= 1;
    this._drawLimb(
      ctx,
      hipX + 10,
      hipY,
      kneeFront.x,
      kneeFront.y,
      frontFoot.x,
      frontFoot.y,
      '#282328',
      frontHasShoe ? shoeColor : sockColor,
      21,
      16
    );
    if (!isGhost && frontHasShoe) {
      ctx.fillStyle = '#e6ba63';
      ctx.fillRect(frontFoot.x - 6, frontFoot.y + 4, 24, 3.5);
    }

    // 4. Full, Strong Curvy Torso in Cozy Knit Cardigan over Dark Top
    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(torsoTilt);

    // Base Torso (Full curvy silhouette)
    ctx.fillStyle = cardigan;
    ctx.strokeStyle = '#140b09';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-29, 10);
    ctx.quadraticCurveTo(-34, -22, -26, -56);
    ctx.lineTo(26, -56);
    ctx.quadraticCurveTo(35, -22, 30, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner Dark Fitted Top Panel & Gold Necklace
    ctx.fillStyle = '#1b1718';
    ctx.beginPath();
    ctx.moveTo(-4, -55);
    ctx.lineTo(18, -55);
    ctx.lineTo(16, 8);
    ctx.lineTo(-2, 8);
    ctx.closePath();
    ctx.fill();

    if (!isGhost) {
      ctx.strokeStyle = '#e6ba63';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(8, -46, 9, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    // Cardigan Collar / Lapel Shading
    ctx.fillStyle = cardiganDark;
    ctx.fillRect(-26, -54, 12, 62);

    // Voluminous Natural Curly Hair Puff (behind & crowning head)
    ctx.fillStyle = isGhost ? '#f0b865' : '#15100f';
    ctx.strokeStyle = '#090606';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-8, -88, 17, 0, Math.PI * 2);
    ctx.arc(4, -95, 16, 0, Math.PI * 2);
    ctx.arc(-14, -74, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head (Warm Deep-Brown Skin)
    ctx.fillStyle = skin;
    ctx.strokeStyle = '#211008';
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(4, -76, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Gold Hoop Earring
    if (!isGhost) {
      ctx.strokeStyle = '#e6ba63';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(-6, -68, 6.5, 0, Math.PI * 2);
      ctx.stroke();

      // Stylish Bold Glasses (Profile/3-quarter Dark & Gold Frame!)
      ctx.fillStyle = 'rgba(255, 240, 210, 0.22)';
      ctx.strokeStyle = '#14100e';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(7, -84, 15, 10, 3);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#e6ba63';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(8, -83, 13, 8);
      ctx.strokeStyle = '#14100e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-4, -80);
      ctx.lineTo(7, -79);
      ctx.stroke();

      // Mouth (Open wide during Sonic Shout / Roar!)
      if (mouthOpen) {
        ctx.fillStyle = '#330d0a';
        ctx.beginPath();
        ctx.ellipse(16, -67, 6.5, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f0b865';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#2e110a';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(11, -67);
        ctx.quadraticCurveTo(16, -65, 20, -68);
        ctx.stroke();
      }
    }

    ctx.restore();

    // 5. Front Arm in Cardigan Sleeve + Held Shoe during Special 2 windup
    const fShX = hipX + Math.sin(torsoTilt) * 44 + 14;
    const fShY = hipY - Math.cos(torsoTilt) * 44;
    this._drawArm(ctx, fShX, fShY, frontHand.x, frontHand.y, cardigan, skin);

    if (!isGhost && isAttack && moveKey === 'special2' && f.moveElapsed < f.currentMove.startup) {
      this._drawShoe(ctx, frontHand.x, frontHand.y - 6, -0.6, 0.95);
    }

    // 6. Sonic Soundwave Arcs Blasting Out during Heavy Shout / Special 1 Megaphone Roar!
    if (!isGhost && inActive && (moveKey === 'heavy' || moveKey === 'special1')) {
      const isRoar = moveKey === 'special1';
      const maxDist = isRoar ? 315 : 195;
      const ringCount = isRoar ? 5 : 3;
      const animShift = (f.moveElapsed * 6) % 1;
      ctx.save();
      for (let i = 0; i < ringCount; i++) {
        const prog = (i + animShift) / ringCount;
        const r = 24 + prog * maxDist;
        const alpha = (1 - prog) * 0.85;
        ctx.strokeStyle = i % 2 === 0 ? `rgba(240, 184, 101, ${alpha})` : `rgba(232, 122, 36, ${alpha})`;
        ctx.lineWidth = isRoar ? 8 - prog * 4 : 6 - prog * 3;
        ctx.beginPath();
        ctx.arc(22, -132, r, -0.52, 0.52);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // --- VOSS: THE IRON PENDULUM (Articulated Crutch-Vaulting Striker) ---
  _drawVossArticulated(ctx, f, isGhost) {
    const t = f.animTime;
    const isAttack = f.state === 'attack' && f.currentMove;
    const moveKey = f.currentMoveKey;
    const moveP = isAttack
      ? Math.min(1, f.moveElapsed / (f.currentMove.startup + f.currentMove.active + f.currentMove.recovery))
      : 0;
    const inActive =
      isAttack && f.moveElapsed >= f.currentMove.startup && f.moveElapsed <= f.currentMove.startup + f.currentMove.active;

    let bob = Math.sin(t * 5.2) * 3.5;
    let torsoTilt = 0.08;
    let torsoY = -104 + bob;
    let crouchShift = 0;

    // Leg & Crutch kinematics defaults
    let backCrutchTop = { x: -24, y: torsoY + 12 };
    let backCrutchTip = { x: -34, y: 0 };
    let frontCrutchTop = { x: 24, y: torsoY + 12 };
    let frontCrutchTip = { x: 34, y: 0 };

    let backFoot = { x: -12, y: -5 };
    let frontFoot = { x: 14, y: -9 };
    let kneeFront = { x: 24, y: -40 };
    let kneeBack = { x: -20, y: -36 };

    if (f.state === 'walk') {
      const stride = Math.sin(t * 11);
      bob = Math.abs(Math.cos(t * 11)) * -8;
      torsoY = -106 + bob;
      torsoTilt = 0.16;
      frontCrutchTip = { x: 28 + stride * 24, y: Math.min(0, -stride * 10) };
      backCrutchTip = { x: -26 - stride * 24, y: Math.min(0, stride * 10) };
      // Crutch-carried swing gait: legs trail slightly uneven as he swings forward on crutches
      frontFoot = { x: 10 - stride * 16, y: -10 - Math.max(0, -stride) * 14 };
      backFoot = { x: -14 + stride * 14, y: -6 - Math.max(0, stride) * 10 };
      kneeFront = { x: 20 - stride * 12, y: -42 };
      kneeBack = { x: -18 + stride * 10, y: -38 };
    } else if (f.state === 'crouch' || f.state === 'blockstun') {
      crouchShift = 30;
      torsoY = -78;
      torsoTilt = -0.06;
      frontCrutchTop = { x: 28, y: torsoY + 8 };
      frontCrutchTip = { x: 42, y: -10 };
      backCrutchTop = { x: 14, y: torsoY + 10 };
      backCrutchTip = { x: -28, y: 0 };
      frontFoot = { x: 18, y: -4 };
      backFoot = { x: -16, y: -4 };
    } else if (f.state === 'vault') {
      torsoTilt = 0.55;
      torsoY = -114;
      backCrutchTop = { x: -18, y: torsoY + 16 };
      backCrutchTip = { x: -66, y: -34 };
      frontCrutchTop = { x: 20, y: torsoY + 14 };
      frontCrutchTip = { x: -42, y: -22 };
      frontFoot = { x: 34, y: -52 };
      backFoot = { x: 10, y: -38 };
      kneeFront = { x: 24, y: -74 };
    } else if (f.state === 'hitstun') {
      torsoTilt = -0.35;
      torsoY = -98;
      frontCrutchTip = { x: 48, y: -18 };
      backCrutchTip = { x: -42, y: 0 };
    } else if (f.state === 'victory') {
      torsoTilt = -0.05;
      torsoY = -108 + Math.sin(t * 4) * 2;
      // Raises one crutch in a gritty victory salute
      frontCrutchTop = { x: 30, y: torsoY - 12 };
      frontCrutchTip = { x: 64, y: -158 };
      backCrutchTip = { x: -34, y: 0 };
    } else if (isAttack) {
      if (moveKey === 'light') {
        // Pendulum Snap Kick: Plants both crutches firmly and whips front leg straight out!
        torsoTilt = -0.22;
        torsoY = -102;
        backCrutchTip = { x: -38, y: 0 };
        frontCrutchTip = { x: 8, y: 0 };
        const ext = inActive ? 1 : Math.sin(moveP * Math.PI);
        const whip = Math.sin(f.moveElapsed * 36) * 8 * ext;
        frontFoot = { x: 22 + ext * 102, y: -88 - ext * 14 + whip };
        kneeFront = { x: 18 + ext * 52, y: -80 - whip * 0.5 };
        backFoot = { x: -10, y: -18 };
      } else if (moveKey === 'heavy') {
        // Iron Arc Double Sweep: Braces firmly on crutches, swings BOTH legs forward in a wide momentum whip!
        torsoTilt = -0.42;
        torsoY = -96;
        backCrutchTip = { x: -44, y: 0 };
        frontCrutchTip = { x: -12, y: 0 };
        const ext = inActive ? 1 : Math.sin(moveP * Math.PI);
        const whip = Math.sin(f.moveElapsed * 32) * 12 * ext;
        frontFoot = { x: 16 + ext * 136, y: -72 - ext * 26 + whip };
        backFoot = { x: 4 + ext * 116, y: -56 - ext * 22 - whip * 0.8 };
        kneeFront = { x: 14 + ext * 68, y: -76 - whip * 0.4 };
        kneeBack = { x: 6 + ext * 56, y: -64 + whip * 0.4 };
      } else if (moveKey === 'special1') {
        // Vault Cyclone: Spinning helicopter aerial kick!
        const spin = Math.sin(f.moveElapsed * 28);
        torsoTilt = 0.25 * spin;
        torsoY = -108;
        frontCrutchTip = { x: 56 * spin, y: torsoY + 38 };
        backCrutchTip = { x: -56 * spin, y: torsoY + 38 };
        frontFoot = { x: 112 * spin, y: -72 };
        backFoot = { x: -96 * spin, y: -84 };
        kneeFront = { x: 56 * spin, y: -72 };
        kneeBack = { x: -48 * spin, y: -76 };
      } else if (moveKey === 'special2') {
        // Pendulum Dropkick: Horizontal flying two-foot missile kick!
        torsoTilt = -1.15;
        torsoY = -92;
        backCrutchTop = { x: -34, y: -96 };
        backCrutchTip = { x: -95, y: -72 };
        frontCrutchTop = { x: -16, y: -86 };
        frontCrutchTip = { x: -82, y: -56 };
        frontFoot = { x: 122, y: -86 };
        backFoot = { x: 108, y: -68 };
        kneeFront = { x: 64, y: -88 };
        kneeBack = { x: 56, y: -74 };
      }
    }

    const hipX = 0;
    const hipY = torsoY + 40;
    const hoodieMain = isGhost ? '#3ec5e8' : '#3c444f';
    const hoodieDark = isGhost ? '#2b8ea8' : '#282e36';
    const jeansFront = isGhost ? '#55dcff' : '#356091';
    const jeansBack = isGhost ? '#2d9bb8' : '#26466b';
    const skin = isGhost ? '#55dcff' : '#d8a683';
    const steel = isGhost ? '#9ef0ff' : '#96a5b0';
    const steelHighlight = '#d5e0e8';

    // 1. Back Forearm Crutch
    this._drawCrutch(ctx, backCrutchTop.x, backCrutchTop.y, backCrutchTip.x, backCrutchTip.y, steel, '#3ec5e8', true);

    // 2. Back Leg (Slimmer blue jeans leg with visible orthotic knee/ankle brace & sneaker)
    this._drawLimb(ctx, hipX - 6, hipY, kneeBack.x, kneeBack.y, backFoot.x, backFoot.y, jeansBack, '#d4d0c8', 11, 8.5);
    if (!isGhost) {
      this._drawLegBrace(ctx, kneeBack.x, kneeBack.y, backFoot.x, backFoot.y);
    }

    // 3. Torso (Relaxed mid-30s average-build pullover hoodie — not muscular!)
    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(torsoTilt);

    // Draped Hood resting behind shoulders
    ctx.fillStyle = hoodieDark;
    ctx.strokeStyle = '#111418';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(-12, -50, 15, 11, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Relaxed, slightly rounded everyday hoodie torso
    ctx.fillStyle = hoodieMain;
    ctx.strokeStyle = '#111418';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-20, 6);
    ctx.quadraticCurveTo(-24, -22, -19, -52);
    ctx.lineTo(19, -52);
    ctx.quadraticCurveTo(25, -20, 22, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hoodie Hem, Front Kangaroo Pocket & Drawstrings
    ctx.fillStyle = hoodieDark;
    ctx.fillRect(-20, 0, 42, 7);
    ctx.beginPath();
    ctx.moveTo(-8, -18);
    ctx.lineTo(16, -18);
    ctx.lineTo(18, -2);
    ctx.lineTo(-10, -2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#d3d8de';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(6, -48);
    ctx.lineTo(8, -29);
    ctx.moveTo(12, -48);
    ctx.lineTo(14, -30);
    ctx.stroke();

    // Mid-30s Regular-Guy Head
    ctx.fillStyle = skin;
    ctx.strokeStyle = '#1a120d';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(3, -70, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Scruffy Jaw Stubble
    if (!isGhost) {
      ctx.fillStyle = 'rgba(68, 48, 36, 0.45)';
      ctx.beginPath();
      ctx.arc(4, -67, 14, 0.18, Math.PI - 0.55);
      ctx.fill();
    }

    // Messy Everyday Mid-30s Brown Hair
    ctx.fillStyle = isGhost ? '#55dcff' : '#3a2a21';
    ctx.beginPath();
    ctx.arc(1, -74, 15.5, Math.PI * 0.95, Math.PI * 1.98);
    ctx.quadraticCurveTo(10, -82, -13, -72);
    ctx.closePath();
    ctx.fill();

    // Focused Eye
    if (!isGhost) {
      ctx.fillStyle = '#fff';
      ctx.fillRect(8, -73, 5.5, 3);
      ctx.fillStyle = '#1c1510';
      ctx.fillRect(11, -73, 2.5, 3);
    }

    ctx.restore();

    // 4. Front Leg (Slimmer blue jeans leg with visible orthotic leg brace & worn sneaker)
    this._drawLimb(ctx, hipX + 6, hipY, kneeFront.x, kneeFront.y, frontFoot.x, frontFoot.y, jeansFront, '#e2ddd4', 11.5, 8.5);
    if (!isGhost) {
      this._drawLegBrace(ctx, kneeFront.x, kneeFront.y, frontFoot.x, frontFoot.y);
    }

    // 5. Kinetic Kick Arc Trail during active attack frames
    if (!isGhost && inActive) {
      ctx.save();
      const arcColor = f.moveIsEx ? 'rgba(85, 220, 255, 0.72)' : 'rgba(232, 92, 62, 0.62)';
      ctx.strokeStyle = arcColor;
      ctx.lineWidth = f.moveIsEx ? 14 : 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (moveKey === 'special1') {
        ctx.arc(0, -88, 96, -0.4, Math.PI * 1.4);
      } else {
        ctx.arc(16, -78, moveKey === 'heavy' ? 124 : 96, -0.75, 0.55);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 6. Front Arm in Hoodie Sleeve gripping Forearm Crutch
    const shoulderX = hipX + Math.sin(torsoTilt) * 44 + 12;
    const shoulderY = hipY - Math.cos(torsoTilt) * 44;
    this._drawArm(ctx, shoulderX, shoulderY, frontCrutchTop.x, frontCrutchTop.y, hoodieMain, hoodieDark);
    this._drawCrutch(ctx, frontCrutchTop.x, frontCrutchTop.y, frontCrutchTip.x, frontCrutchTip.y, steelHighlight, '#55dcff', false);

    // Shield Glint on Block
    if (!isGhost && f.state === 'blockstun') {
      ctx.strokeStyle = 'rgba(135, 215, 255, 0.75)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(38, -88 + crouchShift * 0.4, 34, -0.9, 0.9);
      ctx.stroke();
    }
  }

  _drawLegBrace(ctx, kx, ky, fx, fy) {
    ctx.save();
    // Subtle metallic side strut + ankle/knee cuff straps over blue jeans
    ctx.strokeStyle = '#9aa8b3';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(kx, ky);
    ctx.lineTo(fx, fy);
    ctx.stroke();

    const mx = (kx + fx) * 0.5;
    const my = (ky + fy) * 0.5;
    ctx.fillStyle = '#20262c';
    ctx.beginPath();
    ctx.arc(kx, ky, 4, 0, Math.PI * 2);
    ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawCrutch(ctx, tx, ty, bx, by, metalColor, tipGlow, isBack) {
    ctx.save();
    ctx.strokeStyle = '#0e1418';
    ctx.lineWidth = isBack ? 9 : 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(bx, by);
    ctx.stroke();

    ctx.strokeStyle = metalColor;
    ctx.lineWidth = isBack ? 5 : 6.5;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(bx, by);
    ctx.stroke();

    // Forearm cuff & grip bar
    ctx.strokeStyle = '#242e36';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(tx - 8, ty - 6);
    ctx.lineTo(tx + 8, ty - 6);
    ctx.moveTo(tx - 6, ty + 14);
    ctx.lineTo(tx + 10, ty + 14);
    ctx.stroke();

    // Glowing kinetic foot tip
    ctx.fillStyle = tipGlow;
    ctx.beginPath();
    ctx.arc(bx, by, isBack ? 4 : 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // --- KEN: THE BEARDED COLOSSUS (Broad-Shouldered Powerhouse + Insulin Auto-Injector) ---
  _drawKenArticulated(ctx, f, isGhost) {
    const t = f.animTime;
    const isAttack = f.state === 'attack' && f.currentMove;
    const moveKey = f.currentMoveKey;
    const moveP = isAttack
      ? Math.min(1, f.moveElapsed / (f.currentMove.startup + f.currentMove.active + f.currentMove.recovery))
      : 0;
    const inActive =
      isAttack && f.moveElapsed >= f.currentMove.startup && f.moveElapsed <= f.currentMove.startup + f.currentMove.active;

    let bob = Math.sin(t * 4.2) * 3;
    let torsoTilt = 0.06;
    let torsoY = -114 + bob;
    let frontHand = { x: 42, y: torsoY + 14 };
    let backHand = { x: 18, y: torsoY + 24 };
    let frontFoot = { x: 24, y: -4 };
    let backFoot = { x: -24, y: -4 };
    let kneeFront = { x: 24, y: -46 };
    let kneeBack = { x: -18, y: -46 };

    if (f.state === 'walk') {
      const stride = Math.sin(t * 8.5);
      bob = Math.abs(Math.cos(t * 8.5)) * -5;
      torsoY = -114 + bob;
      torsoTilt = 0.1;
      frontFoot = { x: 20 + stride * 26, y: -4 - Math.max(0, stride) * 10 };
      backFoot = { x: -20 - stride * 26, y: -4 - Math.max(0, -stride) * 10 };
      frontHand = { x: 44 - stride * 8, y: torsoY + 14 };
    } else if (f.state === 'crouch' || f.state === 'blockstun') {
      torsoY = -84;
      torsoTilt = 0.05;
      frontHand = { x: 34, y: torsoY - 12 };
      backHand = { x: 26, y: torsoY + 2 };
      kneeFront = { x: 30, y: -34 };
      kneeBack = { x: -20, y: -34 };
    } else if (f.state === 'recharge') {
      // Tactical one-knee brace administering auto-injector cleanly to forearm/thigh
      torsoY = -78;
      torsoTilt = 0.24;
      kneeFront = { x: 26, y: -32 };
      frontFoot = { x: 28, y: -4 };
      kneeBack = { x: -18, y: -6 };
      backFoot = { x: -42, y: -4 };
      frontHand = { x: 18, y: torsoY + 34 }; // Holding emerald auto-injector to arm/thigh
      backHand = { x: 10, y: torsoY + 42 };
    } else if (f.state === 'hitstun') {
      torsoTilt = -0.32;
      torsoY = -108;
      frontHand = { x: 10, y: torsoY - 8 };
    } else if (f.state === 'victory') {
      torsoY = -118 + Math.sin(t * 4) * 2;
      frontHand = { x: 38, y: torsoY - 62 };
      backHand = { x: -32, y: torsoY - 56 };
    } else if (isAttack) {
      if (moveKey === 'light') {
        const ext = inActive ? 1 : Math.sin(moveP * Math.PI);
        torsoTilt = 0.18 * ext;
        frontHand = { x: 36 + ext * 74, y: torsoY + 2 };
        backHand = { x: -6, y: torsoY + 18 };
      } else if (moveKey === 'heavy') {
        // Earthshaker Haymaker!
        const ext = inActive ? 1 : moveP < 0.35 ? -0.5 : Math.sin(moveP * Math.PI);
        torsoTilt = 0.32 * ext;
        frontHand = { x: 34 + ext * 98, y: torsoY - 6 + ext * 12 };
        backHand = { x: -24, y: torsoY + 20 };
      } else if (moveKey === 'special1') {
        // Titan Shoulder Charge!
        torsoTilt = 0.48;
        torsoY = -104;
        frontHand = { x: 32, y: torsoY + 18 };
        backHand = { x: -24, y: torsoY + 16 };
        frontFoot = { x: 32, y: -12 };
        backFoot = { x: -36, y: -4 };
      } else if (moveKey === 'special2') {
        // Seismic Ground Slam!
        const slam = f.moveElapsed >= f.currentMove.startup ? 1 : 0;
        torsoTilt = slam ? 0.56 : -0.25;
        torsoY = slam ? -82 : -122;
        frontHand = slam ? { x: 64, y: -12 } : { x: 18, y: torsoY - 58 };
        backHand = slam ? { x: 48, y: -12 } : { x: -4, y: torsoY - 54 };
      }
    }

    const hipX = 0;
    const hipY = torsoY + 46;
    const skin = isGhost ? '#f0b865' : '#d7a078';
    const vest = isGhost ? '#e87a24' : '#35241a';
    const pants = isGhost ? '#d6a452' : '#242120';

    // 1. Back Leg
    this._drawLimb(ctx, hipX - 10, hipY, kneeBack.x, kneeBack.y, backFoot.x, backFoot.y, pants, '#1e1815', 20, 16);

    // 2. Back Arm & Gauntlet
    const bShX = hipX - 16;
    const bShY = torsoY + 2;
    this._drawKenArm(ctx, bShX, bShY, backHand.x, backHand.y, skin, isGhost);

    // 3. Front Leg
    this._drawLimb(ctx, hipX + 10, hipY, kneeFront.x, kneeFront.y, frontFoot.x, frontFoot.y, '#2e2927', '#2b2019', 21, 17);

    // 4. Massive Broad Torso & Leather Vest
    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(torsoTilt);

    ctx.fillStyle = skin;
    ctx.strokeStyle = '#120b08';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-24, 6);
    ctx.lineTo(-34, -58);
    ctx.lineTo(34, -58);
    ctx.lineTo(24, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dark Leather Battle Vest
    ctx.fillStyle = vest;
    ctx.beginPath();
    ctx.moveTo(-25, 4);
    ctx.lineTo(-34, -56);
    ctx.lineTo(-8, -56);
    ctx.lineTo(-10, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(25, 4);
    ctx.lineTo(34, -56);
    ctx.lineTo(10, -56);
    ctx.lineTo(12, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Heavy Belt & Brass Buckle
    ctx.fillStyle = '#1c1512';
    ctx.fillRect(-26, -4, 52, 12);
    ctx.fillStyle = '#d6a452';
    ctx.fillRect(-4, -3, 14, 10);

    // Chest Harness + Glowing Emerald/Amber Tactical Auto-Injector Holster
    ctx.strokeStyle = '#1c1714';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-22, -52);
    ctx.lineTo(22, -6);
    ctx.stroke();

    if (!isGhost && f.state !== 'recharge') {
      const meterGlow = f.isLowMeter ? '#e03c31' : '#2ec986';
      ctx.fillStyle = '#687b87';
      ctx.fillRect(6, -34, 10, 22);
      ctx.fillStyle = meterGlow;
      ctx.fillRect(8, -30, 6, 12);
    }

    // Bald Muscular Head
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(3, -78, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bald Head Highlight
    if (!isGhost) {
      ctx.fillStyle = 'rgba(255, 238, 214, 0.38)';
      ctx.beginPath();
      ctx.ellipse(-2, -90, 9, 4, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Thick Sculpted Dark Beard!
    ctx.fillStyle = isGhost ? '#e87a24' : '#241914';
    ctx.beginPath();
    ctx.moveTo(-12, -74);
    ctx.quadraticCurveTo(4, -68, 22, -74);
    ctx.quadraticCurveTo(22, -52, 6, -48);
    ctx.quadraticCurveTo(-12, -52, -12, -74);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fierce Brow & Eye
    if (!isGhost) {
      ctx.strokeStyle = '#241711';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(6, -84);
      ctx.lineTo(18, -81);
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.fillRect(10, -80, 6, 3);
      ctx.fillStyle = '#14100e';
      ctx.fillRect(13, -80, 3, 3);
    }

    ctx.restore();

    // 5. Front Arm & Studded Iron Gauntlet
    const fShX = hipX + Math.sin(torsoTilt) * 48 + 18;
    const fShY = hipY - Math.cos(torsoTilt) * 48;
    this._drawKenArm(ctx, fShX, fShY, frontHand.x, frontHand.y, skin, isGhost);

    // Draw Glowing Auto-Injector in hand during Recharge!
    if (!isGhost && f.state === 'recharge') {
      ctx.save();
      ctx.translate(frontHand.x + 4, frontHand.y - 4);
      ctx.rotate(0.5);
      ctx.fillStyle = '#8aa0ad';
      ctx.fillRect(-5, -18, 10, 30);
      ctx.fillStyle = '#2ec986';
      ctx.fillRect(-3, -12, 6, 16);
      ctx.fillStyle = '#a8ffe0';
      ctx.beginPath();
      ctx.arc(0, 12, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Heavy Punch / Charge Impact Aura
    if (!isGhost && inActive) {
      ctx.save();
      ctx.strokeStyle = f.surgeTimer > 0 ? 'rgba(46, 201, 134, 0.78)' : 'rgba(232, 122, 36, 0.72)';
      ctx.lineWidth = moveKey === 'heavy' || moveKey === 'special1' ? 14 : 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (moveKey === 'special1') {
        ctx.arc(36, -102, 58, -1.1, 1.1);
      } else {
        ctx.arc(frontHand.x - 16, frontHand.y, 44, -0.9, 0.9);
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawKenArm(ctx, sx, sy, hx, hy, skin, isGhost) {
    ctx.save();
    ctx.strokeStyle = '#140c08';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(hx, hy);
    ctx.stroke();

    ctx.strokeStyle = skin;
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(hx, hy);
    ctx.stroke();

    // Heavy Iron-Studded Gauntlet Fist
    ctx.fillStyle = isGhost ? '#f0b865' : '#3a3837';
    ctx.strokeStyle = '#0d0b0a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(hx, hy, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (!isGhost) {
      ctx.fillStyle = '#d6a452';
      ctx.beginPath();
      ctx.arc(hx + 6, hy - 5, 3, 0, Math.PI * 2);
      ctx.arc(hx + 9, hy + 1, 3, 0, Math.PI * 2);
      ctx.arc(hx + 6, hy + 7, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawArm(ctx, sx, sy, hx, hy, skin, wrapColor) {
    ctx.save();
    const mx = (sx + hx) / 2;
    const my = (sy + hy) / 2 + 6;
    ctx.strokeStyle = '#120b08';
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(mx, my);
    ctx.lineTo(hx, hy);
    ctx.stroke();

    ctx.strokeStyle = skin;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(mx, my);
    ctx.stroke();

    ctx.strokeStyle = wrapColor;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(hx, hy);
    ctx.stroke();
    ctx.restore();
  }

  _drawLimb(ctx, hx, hy, kx, ky, fx, fy, clothColor, bootColor, upperW, lowerW) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Outline
    ctx.strokeStyle = '#0c0a09';
    ctx.lineWidth = upperW + 4;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(kx, ky);
    ctx.lineTo(fx, fy);
    ctx.stroke();

    // Upper pant leg
    ctx.strokeStyle = clothColor;
    ctx.lineWidth = upperW;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(kx, ky);
    ctx.stroke();

    // Lower shin & boot
    ctx.strokeStyle = clothColor;
    ctx.lineWidth = lowerW;
    ctx.beginPath();
    ctx.moveTo(kx, ky);
    ctx.lineTo(fx, fy);
    ctx.stroke();

    // Reinforced Combat Boot
    ctx.fillStyle = bootColor;
    ctx.strokeStyle = '#0c0a09';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(fx + 6, fy, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _drawEffects(ctx, engine) {
    // Shockwaves
    for (const s of engine.shockwaves) {
      const alpha = Math.max(0, s.life / s.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.lineWidth * alpha;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Impact Sparks & Particles
    for (const p of engine.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha + 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating Combat Callouts
    for (const c of engine.callouts) {
      const alpha = Math.min(1, (c.life / c.maxLife) * 1.4);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '800 22px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#0a0807';
      ctx.strokeText(c.text, c.x, c.y);
      ctx.fillStyle = c.color;
      ctx.fillText(c.text, c.x, c.y);
      ctx.restore();
    }
  }

  _drawEmbers(ctx, embers) {
    ctx.save();
    for (const e of embers) {
      ctx.globalAlpha = e.alpha;
      ctx.fillStyle = '#ff9a3c';
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // --- CLASSIC 90s ARCADE HUD ---
  _drawHUD(ctx, engine) {
    const p1 = engine.fighters[0];
    const p2 = engine.fighters[1];
    const barW = 475;
    const barH = 30;
    const topY = 30;

    // Timer Box (Center)
    ctx.save();
    ctx.fillStyle = 'rgba(18, 14, 12, 0.94)';
    ctx.strokeStyle = '#c89748';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(640 - 44, topY - 8, 88, 66, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = engine.roundTimer <= 15 ? '#e03c31' : '#f4e6cc';
    ctx.font = '900 38px "Cinzel", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(Math.ceil(engine.roundTimer)).padStart(2, '0'), 640, topY + 20);

    ctx.fillStyle = '#c89748';
    ctx.font = '700 12px "Barlow Condensed", sans-serif';
    ctx.fillText(`ROUND ${engine.round}`, 640, topY + 46);
    ctx.restore();

    // Draw P1 (Left) & P2 (Right) Bars
    this._drawFighterBar(ctx, p1, 640 - 58 - barW, topY, barW, barH, true, engine.wins[0], engine.elapsed);
    this._drawFighterBar(ctx, p2, 640 + 58, topY, barW, barH, false, engine.wins[1], engine.elapsed);
  }

  _drawFighterBar(ctx, f, x, y, w, h, isLeft, roundWins, time) {
    ctx.save();

    // Health Bar Background
    ctx.fillStyle = 'rgba(14, 11, 10, 0.9)';
    ctx.fillRect(x, y, w, h);

    // Delayed Damage Trail (Gold)
    const dispPct = Math.max(0, f.displayHp / f.maxHp);
    const hpPct = Math.max(0, f.hp / f.maxHp);

    ctx.fillStyle = '#d6a452';
    if (isLeft) {
      ctx.fillRect(x + w * (1 - dispPct), y + 2, w * dispPct, h - 4);
    } else {
      ctx.fillRect(x, y + 2, w * dispPct, h - 4);
    }

    // Active Health Fill (Deep Crimson -> Ember)
    const hpGrad = ctx.createLinearGradient(x, y, x, y + h);
    if (hpPct < 0.25) {
      hpGrad.addColorStop(0, '#ff4d3d');
      hpGrad.addColorStop(1, '#9e1313');
    } else {
      hpGrad.addColorStop(0, '#d8382c');
      hpGrad.addColorStop(1, '#7c1414');
    }
    ctx.fillStyle = hpGrad;
    if (isLeft) {
      ctx.fillRect(x + w * (1 - hpPct), y + 2, w * hpPct, h - 4);
    } else {
      ctx.fillRect(x, y + 2, w * hpPct, h - 4);
    }

    // Bronze Frame
    ctx.strokeStyle = '#c89748';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y, w, h);

    // Fighter Name & Round Win Medallions
    ctx.font = '800 22px "Cinzel", serif';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#f6ead6';
    ctx.strokeStyle = '#090706';
    ctx.lineWidth = 4;
    const nameX = isLeft ? x + 4 : x + w - 4;
    ctx.textAlign = isLeft ? 'left' : 'right';
    ctx.strokeText(f.def.name, nameX, y + h + 8);
    ctx.fillText(f.def.name, nameX, y + h + 8);

    // Round Win Orbs
    for (let i = 0; i < 2; i++) {
      const orbX = isLeft ? x + w - 16 - i * 24 : x + 16 + i * 24;
      const orbY = y + h + 18;
      ctx.beginPath();
      ctx.arc(orbX, orbY, 8, 0, Math.PI * 2);
      ctx.fillStyle = i < roundWins ? '#e6ba63' : 'rgba(28, 22, 18, 0.85)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#c89748';
      ctx.stroke();
    }

    // Secondary Fighter-Specific Meter (Momentum for Voss / Insulin Meter for Ken)
    const mW = 290;
    const mH = 14;
    const mX = isLeft ? x : x + w - mW;
    const mY = y + h + 38;
    const mPct = Math.max(0, Math.min(1, f.meter / f.maxMeter));

    ctx.fillStyle = 'rgba(12, 10, 9, 0.88)';
    ctx.fillRect(mX, mY, mW, mH);

    let mColor = f.def.meterColor;
    if (f.def.meterType === 'metabolic') {
      if (f.surgeTimer > 0) mColor = '#5ef2b2';
      else if (f.meter < 25) mColor = Math.floor(time * 8) % 2 === 0 ? '#e03c31' : '#f09436';
      else if (f.meter < 50) mColor = '#e6a83a';
    } else if (f.def.meterType === 'warmth') {
      if (f.isWarming) mColor = '#ffaa3b';
      else if (f.isTooCold) mColor = Math.floor(time * 7) % 2 === 0 ? '#74d0ff' : '#3a88c8';
      else if (f.isChilly) mColor = '#66b8e6';
      else mColor = '#f27824';
    } else if (f.def.meterType === 'lycan') {
      if (f.state === 'raincash') mColor = '#45d47b';
      else if (f.isWeakNerdy) mColor = Math.floor(time * 8) % 2 === 0 ? '#45d47b' : '#e03c31';
      else if (f.meter < 28) mColor = '#e0632c';
      else mColor = '#ffb838';
    } else if (f.def.meterType === 'blade') {
      if (f.isHoning) mColor = '#ffe08a';
      else if (f.isBladeDulled) mColor = Math.floor(time * 7) % 2 === 0 ? '#e03c31' : '#7a6558';
      else mColor = '#f0a63a';
    } else if (f.def.meterType === 'boss') {
      if (f.isBossReady) mColor = Math.floor(time * 9) % 2 === 0 ? '#ffd275' : '#e03c31';
      else mColor = '#c9332b';
    } else if (f.meter >= 50) {
      mColor = '#55dcff';
    }

    ctx.fillStyle = mColor;
    if (isLeft) {
      ctx.fillRect(mX + 1, mY + 1, (mW - 2) * mPct, mH - 2);
    } else {
      const fillW = (mW - 2) * mPct;
      ctx.fillRect(mX + mW - 1 - fillW, mY + 1, fillW, mH - 2);
    }

    ctx.strokeStyle = 'rgba(214, 164, 82, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(mX, mY, mW, mH);

    // Meter Label & Status Hint
    ctx.font = '700 13px "Barlow Condensed", sans-serif';
    ctx.textAlign = isLeft ? 'left' : 'right';
    ctx.textBaseline = 'top';
    let label = `${f.def.meterName} ${Math.round(f.meter)}%`;
    let labelColor = '#d8ccb8';
    if (f.def.meterType === 'metabolic') {
      if (f.surgeTimer > 0) {
        label = `INSULIN SURGE ACTIVE (+18% DMG)`;
        labelColor = '#5ef2b2';
      } else if (f.meter < 25) {
        label = `⚠ LOW INSULIN — PRESS [R] TO RECHARGE`;
        labelColor = '#ff6a52';
      }
    } else if (f.def.meterType === 'warmth') {
      const shoeTag = `SHOES ${f.shoes}/${f.maxShoes}`;
      if (f.isWarming && f.meter < 99) {
        label = `🔥 WARMING AT HEATER (${Math.round(f.meter)}%) · ${shoeTag}`;
        labelColor = '#ffad42';
      } else if (f.isTooCold) {
        label = `❄ FROZEN OUT — VISIT CORNER HEATER! · ${shoeTag}`;
        labelColor = '#8fdcff';
      } else if (f.isChilly) {
        label = `❄ CHILLY ${Math.round(f.meter)}% — HEATER SOON · ${shoeTag}`;
        labelColor = '#8fdcff';
      } else if (f.shoes === 0) {
        label = `WARMTH ${Math.round(f.meter)}% · NO SHOES [R] RECOVER`;
        labelColor = '#f0b865';
      } else {
        label = `WARMTH ${Math.round(f.meter)}% · ${shoeTag}`;
        labelColor = '#f2c894';
      }
    } else if (f.def.meterType === 'lycan') {
      if (f.state === 'raincash') {
        label = `💸 RAINING CASH ON STREAM — TRANSFORMING!`;
        labelColor = '#45d47b';
      } else if (f.isWeakNerdy) {
        label = `💸 WEAK FORM — PRESS [R] TO RAIN CASH!`;
        labelColor = '#45d47b';
      } else {
        label = `🐺 WOLF FORM (${Math.round(f.meter)}%)`;
        labelColor = f.meter < 28 ? '#ff8b42' : '#ffd078';
      }
    } else if (f.def.meterType === 'blade') {
      if (f.isHoning && f.meter < 99) {
        label = `⚒ REFORGING AT FORGE (${Math.round(f.meter)}%)`;
        labelColor = '#ffd275';
      } else if (f.isBladeDulled) {
        label = `⚠ BLADE DULLED — VISIT BLACKSMITH FORGE [R]`;
        labelColor = '#ff7b47';
      } else {
        label = `⚔ BLADE EDGE ${Math.round(f.meter)}% — FLAME WAVE READY [T]`;
        labelColor = '#f2c882';
      }
    } else if (f.def.meterType === 'boss') {
      if (f.isBossReady) {
        label = `★ BOSS POWER 100% — PRESS [T] POWERPOINT INSTANT K.O.!`;
        labelColor = '#ffd275';
      } else {
        label = `☕ BOSS POWER ${Math.round(f.meter)}% — [R] SIP COFFEE`;
        labelColor = '#f2c882';
      }
    } else if (f.meter >= 50) {
      label = `MOMENTUM ${Math.round(f.meter)}% — EX SPECIAL READY`;
    }
    ctx.fillStyle = labelColor;
    ctx.fillText(label, isLeft ? mX : mX + mW, mY + mH + 4);

    ctx.restore();
  }

  _drawComboCallouts(ctx, engine) {
    if (engine.cutscene && engine.cutscene.active) return;
    engine.fighters.forEach((f, idx) => {
      if (f.comboCount >= 2 && f.comboDisplayTimer > 0) {
        const isLeft = idx === 0;
        const cx = isLeft ? 130 : STAGE_W - 130;
        const cy = 205;
        ctx.save();
        ctx.textAlign = 'center';
        ctx.font = '900 44px "Cinzel", serif';
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#120a08';
        ctx.strokeText(`${f.comboCount}`, cx, cy);
        ctx.fillStyle = '#e6ba63';
        ctx.fillText(`${f.comboCount}`, cx, cy);

        ctx.font = '800 18px "Barlow Condensed", sans-serif';
        ctx.strokeText('HIT KOMBO!', cx, cy + 26);
        ctx.fillStyle = '#e03c31';
        ctx.fillText('HIT KOMBO!', cx, cy + 26);
        ctx.restore();
      }
    });
  }

  _drawBanner(ctx, banner) {
    const progress = 1 - banner.timer / banner.maxTimer;
    const scale = progress < 0.14 ? 0.7 + (progress / 0.14) * 0.38 : 1.0 + Math.sin(progress * Math.PI) * 0.04;
    const alpha = banner.timer < 0.2 ? banner.timer / 0.2 : 1;

    ctx.save();
    ctx.translate(640, 295);
    ctx.scale(scale, scale);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

    // Dramatic dark band behind text
    ctx.fillStyle = 'rgba(10, 8, 7, 0.72)';
    ctx.fillRect(-420, -64, 840, banner.subtext ? 128 : 96);
    ctx.strokeStyle = 'rgba(214, 164, 82, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-420, -64);
    ctx.lineTo(420, -64);
    ctx.moveTo(-420, banner.subtext ? 64 : 32);
    ctx.lineTo(420, banner.subtext ? 64 : 32);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 72px "Cinzel", serif';
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#1b0907';
    ctx.strokeText(banner.text, 0, banner.subtext ? -12 : -14);
    ctx.fillStyle = banner.color;
    ctx.fillText(banner.text, 0, banner.subtext ? -12 : -14);

    if (banner.subtext) {
      ctx.font = '800 22px "Barlow Condensed", sans-serif';
      ctx.fillStyle = '#f2ebe0';
      ctx.fillText(banner.subtext, 0, 36);
    }

    ctx.restore();
  }
}
