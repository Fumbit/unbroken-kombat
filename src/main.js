import { FIGHTERS, FIGHTER_LIST } from './fighters.js';
import { KombatEngine } from './engine.js';
import { KombatRenderer } from './renderer.js';
import { audio } from './audio.js';

// DOM References
const canvas = document.getElementById('game-canvas');
const screenTitle = document.getElementById('screen-title');
const screenSelect = document.getElementById('screen-select');
const screenVs = document.getElementById('screen-vs');
const screenResult = document.getElementById('screen-result');
const modalMoves = document.getElementById('modal-moves');

const btnAudio = document.getElementById('btn-audio');
const audioIcon = document.getElementById('audio-icon');
const audioLabel = document.getElementById('audio-label');
const btnMoves = document.getElementById('btn-moves');
const btnCloseMoves = document.getElementById('btn-close-moves');
const btnMenu = document.getElementById('btn-menu');

const btnMode1P = document.getElementById('btn-mode-1p');
const btnMode2P = document.getElementById('btn-mode-2p');
const diffBtns = document.querySelectorAll('.diff-btn');

const rosterGrid = document.getElementById('roster-grid');
const selectSubtitle = document.getElementById('select-subtitle');
const slotP1Name = document.getElementById('slot-p1-name');
const slotP2Tag = document.getElementById('slot-p2-tag');
const slotP2Name = document.getElementById('slot-p2-name');
const btnBackTitle = document.getElementById('btn-back-title');
const btnStartFight = document.getElementById('btn-start-fight');

const vsLeft = document.getElementById('vs-left');
const vsRight = document.getElementById('vs-right');

const resultEyebrow = document.getElementById('result-eyebrow');
const resultWinner = document.getElementById('result-winner');
const resultQuote = document.getElementById('result-quote');
const resultStats = document.getElementById('result-stats');
const btnRematch = document.getElementById('btn-rematch');
const btnChangeFighters = document.getElementById('btn-change-fighters');

const quickLegend = document.getElementById('quick-legend');
const touchButtons = document.querySelectorAll('.t-btn');

// App State
const state = {
  screen: 'title', // title | select | vs | fight | result
  is2P: false,
  difficulty: 'warrior',
  p1Id: 'voss',
  p2Id: 'ken',
  pickingSlot: 0, // For 2P mode: 0 = P1 picking, 1 = P2 picking
  vsTimeout: null,
};

const renderer = new KombatRenderer(canvas);
const engine = new KombatEngine((winnerIdx, winner, loser, wins) => {
  showResultScreen(winnerIdx, winner, loser, wins);
});

// Input Management (Held keys + edge-triggered action presses)
const heldKeys = new Set();
const pressedQueue = new Set();
const touchHeld = new Set();
const touchPressed = new Set();

function handleKeyDown(e) {
  const code = e.code;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
    e.preventDefault();
  }
  if (!heldKeys.has(code)) {
    pressedQueue.add(code);
  }
  heldKeys.add(code);

  // Quick Keyboard Navigation for Menus
  if (code === 'Escape') {
    if (!modalMoves.classList.contains('hidden')) {
      modalMoves.classList.add('hidden');
    }
    return;
  }

  if (code === 'Enter') {
    if (state.screen === 'title') {
      openCharacterSelect(false);
    } else if (state.screen === 'select') {
      launchMatchWithVsSplash();
    } else if (state.screen === 'result') {
      launchMatchWithVsSplash();
    }
  }
}

function handleKeyUp(e) {
  heldKeys.delete(e.code);
}

window.addEventListener('keydown', handleKeyDown);
window.addEventListener('keyup', handleKeyUp);
window.addEventListener('blur', () => {
  heldKeys.clear();
  pressedQueue.clear();
  touchHeld.clear();
  touchPressed.clear();
});

// Touch Controls Binding
touchButtons.forEach((btn) => {
  const action = btn.dataset.action;
  const down = (e) => {
    e.preventDefault();
    audio.init();
    if (!touchHeld.has(action)) touchPressed.add(action);
    touchHeld.add(action);
  };
  const up = (e) => {
    e.preventDefault();
    touchHeld.delete(action);
  };
  btn.addEventListener('pointerdown', down);
  btn.addEventListener('pointerup', up);
  btn.addEventListener('pointerleave', up);
  btn.addEventListener('pointercancel', up);
});

function readPlayerInputs() {
  const p1 = {
    left:
      heldKeys.has('KeyA') ||
      touchHeld.has('left') ||
      (!state.is2P && heldKeys.has('ArrowLeft')),
    right:
      heldKeys.has('KeyD') ||
      touchHeld.has('right') ||
      (!state.is2P && heldKeys.has('ArrowRight')),
    up:
      pressedQueue.has('KeyW') ||
      touchPressed.has('up') ||
      (!state.is2P && pressedQueue.has('ArrowUp')),
    down:
      heldKeys.has('KeyS') ||
      touchHeld.has('down') ||
      (!state.is2P && heldKeys.has('ArrowDown')),
    light:
      pressedQueue.has('KeyF') ||
      touchPressed.has('light') ||
      (!state.is2P && (pressedQueue.has('KeyZ') || pressedQueue.has('KeyJ'))),
    heavy:
      pressedQueue.has('KeyG') ||
      touchPressed.has('heavy') ||
      (!state.is2P && (pressedQueue.has('KeyX') || pressedQueue.has('KeyK'))),
    special1:
      pressedQueue.has('KeyH') ||
      touchPressed.has('special1') ||
      (!state.is2P && (pressedQueue.has('KeyC') || pressedQueue.has('KeyL'))),
    special2:
      pressedQueue.has('KeyT') ||
      touchPressed.has('special2') ||
      (!state.is2P && (pressedQueue.has('KeyV') || pressedQueue.has('KeyI'))),
    tech:
      pressedQueue.has('KeyR') ||
      pressedQueue.has('Space') ||
      touchPressed.has('tech') ||
      (!state.is2P && pressedQueue.has('KeyU')),
  };

  const p2 = {
    left: heldKeys.has('ArrowLeft'),
    right: heldKeys.has('ArrowRight'),
    up: pressedQueue.has('ArrowUp'),
    down: heldKeys.has('ArrowDown'),
    light: pressedQueue.has('KeyJ') || pressedQueue.has('Numpad1') || pressedQueue.has('Digit1'),
    heavy: pressedQueue.has('KeyK') || pressedQueue.has('Numpad2') || pressedQueue.has('Digit2'),
    special1: pressedQueue.has('KeyL') || pressedQueue.has('Numpad3') || pressedQueue.has('Digit3'),
    special2: pressedQueue.has('KeyI') || pressedQueue.has('Numpad4') || pressedQueue.has('Digit4'),
    tech: pressedQueue.has('KeyU') || pressedQueue.has('Numpad0') || pressedQueue.has('Digit0'),
  };

  pressedQueue.clear();
  touchPressed.clear();
  return [p1, p2];
}

// --- UI FLOW & SCREENS ---

function setScreen(name) {
  state.screen = name;
  screenTitle.classList.toggle('hidden', name !== 'title');
  screenSelect.classList.toggle('hidden', name !== 'select');
  screenVs.classList.toggle('hidden', name !== 'vs');
  screenResult.classList.toggle('hidden', name !== 'result');
  btnMenu.classList.toggle('hidden', name === 'title');
}

function openCharacterSelect(is2P) {
  audio.startMusic('menu');
  audio.playSelect();
  state.is2P = is2P;
  state.pickingSlot = 0;
  slotP2Tag.textContent = is2P ? 'P2' : 'CPU';
  updateLegendText();
  renderRosterCards();
  setScreen('select');
}

function updateLegendText() {
  if (state.is2P) {
    quickLegend.innerHTML = `
      <span><strong>P1:</strong> <kbd>WASD</kbd> + <kbd>F</kbd><kbd>G</kbd><kbd>H</kbd><kbd>T</kbd> <kbd>R</kbd> Tech</span>
      <span><strong>P2:</strong> <kbd>Arrows</kbd> + <kbd>J</kbd><kbd>K</kbd><kbd>L</kbd><kbd>I</kbd> <kbd>U</kbd> Tech</span>
    `;
  } else {
    quickLegend.innerHTML = `
      <span><kbd>A/D</kbd> or <kbd>←/→</kbd> Move &amp; Block</span>
      <span><kbd>W/↑</kbd> Jump</span>
      <span><kbd>F/Z</kbd> Light</span>
      <span><kbd>G/X</kbd> Heavy</span>
      <span><kbd>H/C</kbd> Special 1</span>
      <span><kbd>T/V</kbd> Special 2</span>
      <span><kbd>R / Space</kbd> Tech / Recharge / Shoes</span>
    `;
  }
}

function renderRosterCards() {
  rosterGrid.innerHTML = '';
  for (const fighter of FIGHTER_LIST) {
    const isP1 = state.p1Id === fighter.id;
    const isP2 = state.p2Id === fighter.id;

    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'fighter-card';
    if (fighter.isBoss) card.classList.add('boss-card');
    if (isP1 && isP2) card.classList.add('selected-both');
    else if (isP1) card.classList.add('selected-p1');
    else if (isP2) card.classList.add('selected-p2');

    const badges = [];
    if (fighter.isBoss) badges.push('<span class="pick-pill boss">★ BOSS</span>');
    if (isP1) badges.push('<span class="pick-pill p1">P1</span>');
    if (isP2) badges.push(`<span class="pick-pill p2">${state.is2P ? 'P2' : 'CPU'}</span>`);

    card.innerHTML = `
      <div class="card-badges">${badges.join('')}</div>
      <div class="portrait-box">${fighter.portraitSvg}</div>
      <div class="fighter-info">
        <div>
          <div class="fighter-name">${fighter.name}</div>
          <div class="fighter-epithet">${fighter.epithet}</div>
        </div>
        <p class="fighter-desc">${fighter.description}</p>
        <div class="stat-bars">
          <div class="stat-row"><span>PWR ${fighter.stats.power}</span><div class="stat-track"><div class="stat-fill" style="width:${fighter.stats.power}%"></div></div></div>
          <div class="stat-row"><span>SPD ${fighter.stats.speed}</span><div class="stat-track"><div class="stat-fill" style="width:${fighter.stats.speed}%"></div></div></div>
          <div class="stat-row"><span>RCH ${fighter.stats.reach}</span><div class="stat-track"><div class="stat-fill" style="width:${fighter.stats.reach}%"></div></div></div>
        </div>
        <div class="signature-callout">
          <strong>${fighter.signatureLabel}:</strong> ${fighter.signatureDesc}
        </div>
      </div>
    `;

    card.addEventListener('click', () => {
      audio.playSelect();
      if (!state.is2P) {
        state.p1Id = fighter.id;
        // Keep CPU distinct if it matched the newly selected fighter
        if (state.p2Id === fighter.id) {
          const nextCpu = FIGHTER_LIST.find((f) => f.id !== fighter.id);
          state.p2Id = nextCpu ? nextCpu.id : 'ken';
        }
      } else {
        if (state.pickingSlot === 0) {
          state.p1Id = fighter.id;
          state.pickingSlot = 1;
        } else {
          state.p2Id = fighter.id;
          state.pickingSlot = 0;
        }
      }
      renderRosterCards();
    });

    rosterGrid.appendChild(card);
  }

  slotP1Name.textContent = FIGHTERS[state.p1Id].name;
  slotP2Name.textContent = FIGHTERS[state.p2Id].name;
  if (!state.is2P) {
    selectSubtitle.textContent = `PLAYER 1 — PICK YOUR WARRIOR (CLICK CPU BADGE BELOW TO SWAP OPPONENT)`;
  } else {
    selectSubtitle.textContent =
      state.pickingSlot === 0 ? 'PLAYER 1 — CLICK TO SELECT FIGHTER' : 'PLAYER 2 — CLICK TO SELECT FIGHTER';
  }
}

function launchMatchWithVsSplash() {
  if (state.vsTimeout) clearTimeout(state.vsTimeout);
  audio.startMusic('fight');
  audio.playGong();

  const f1 = FIGHTERS[state.p1Id];
  const f2 = FIGHTERS[state.p2Id];
  vsLeft.innerHTML = `
    <div class="portrait-box">${f1.portraitSvg}</div>
    <h3>${f1.name}</h3>
    <p>${f1.epithet}</p>
  `;
  vsRight.innerHTML = `
    <div class="portrait-box">${f2.portraitSvg}</div>
    <h3>${f2.name}</h3>
    <p>${f2.epithet}</p>
  `;

  setScreen('vs');
  state.vsTimeout = window.setTimeout(() => {
    setScreen('fight');
    engine.startMatch(state.p1Id, state.p2Id, state.is2P, state.difficulty);
  }, 1550);
}

function showResultScreen(winnerIdx, winner, loser, wins) {
  audio.setIntensity('menu');
  const tag = winnerIdx === 0 ? 'PLAYER 1' : state.is2P ? 'PLAYER 2' : 'CPU';
  resultEyebrow.textContent = `${tag} VICTORIOUS — FINAL SCORE ${wins[0]} - ${wins[1]}`;
  resultWinner.textContent = `${winner.def.name} WINS`;
  resultQuote.textContent = winner.def.quote;

  const specialStatVal =
    winner.id === 'ken'
      ? winner.rechargesCompleted
      : winner.id === 'shanet'
        ? winner.shoesThrown
        : winner.id === 'harpeeer'
          ? winner.cashRainsCompleted
          : winner.id === 'givan'
            ? winner.flameWavesFired
            : winner.id === 'thejerm'
              ? winner.coffeeSips
              : winner.vaultsUsed;
  const specialStatLbl =
    winner.id === 'ken'
      ? 'RECHARGES'
      : winner.id === 'shanet'
        ? 'SHOES THROWN'
        : winner.id === 'harpeeer'
          ? 'CASH RAINS'
          : winner.id === 'givan'
            ? 'FLAME WAVES'
            : winner.id === 'thejerm'
              ? 'COFFEE SIPS'
              : 'CRUTCH VAULTS';

  resultStats.innerHTML = `
    <div>
      <span class="r-stat-val">${winner.damageDealt}</span>
      <span class="r-stat-lbl">DAMAGE DEALT</span>
    </div>
    <div>
      <span class="r-stat-val">${winner.maxComboLanded}</span>
      <span class="r-stat-lbl">MAX KOMBO</span>
    </div>
    <div>
      <span class="r-stat-val">${specialStatVal}</span>
      <span class="r-stat-lbl">${specialStatLbl}</span>
    </div>
  `;

  setScreen('result');
}

// --- BUTTON LISTENERS ---

btnMode1P.addEventListener('click', () => openCharacterSelect(false));
btnMode2P.addEventListener('click', () => openCharacterSelect(true));

diffBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    audio.playSelect();
    diffBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.difficulty = btn.dataset.diff;
  });
});

btnBackTitle.addEventListener('click', () => {
  audio.playSelect();
  engine.startAttract();
  setScreen('title');
});

btnStartFight.addEventListener('click', () => {
  launchMatchWithVsSplash();
});

btnRematch.addEventListener('click', () => {
  launchMatchWithVsSplash();
});

btnChangeFighters.addEventListener('click', () => {
  openCharacterSelect(state.is2P);
});

btnMenu.addEventListener('click', () => {
  if (state.vsTimeout) clearTimeout(state.vsTimeout);
  audio.setIntensity('menu');
  audio.playSelect();
  engine.startAttract();
  setScreen('title');
});

btnAudio.addEventListener('click', () => {
  const muted = audio.toggleMute();
  audioIcon.textContent = muted ? '🔇' : '🔊';
  audioLabel.textContent = muted ? 'MUTED' : 'SOUND ON';
});

btnMoves.addEventListener('click', () => {
  audio.playSelect();
  modalMoves.classList.remove('hidden');
});

btnCloseMoves.addEventListener('click', () => {
  modalMoves.classList.add('hidden');
});

modalMoves.addEventListener('click', (e) => {
  if (e.target === modalMoves) modalMoves.classList.add('hidden');
});

// Allow clicking the CPU badge on Character Select to cycle through all fighters
document.getElementById('slot-p2').addEventListener('click', () => {
  if (!state.is2P) {
    audio.playSelect();
    const idx = FIGHTER_LIST.findIndex((f) => f.id === state.p2Id);
    state.p2Id = FIGHTER_LIST[(idx + 1) % FIGHTER_LIST.length].id;
    renderRosterCards();
  }
});

// --- MAIN GAME LOOP ---
engine.startAttract();
updateLegendText();

let lastTime = performance.now();
function loop(now) {
  const dt = (now - lastTime) / 1000;
  lastTime = now;

  const isModalOpen = !modalMoves.classList.contains('hidden');
  if (!isModalOpen) {
    const [p1Inp, p2Inp] = readPlayerInputs();
    engine.update(dt, p1Inp, p2Inp);
  } else {
    pressedQueue.clear();
    touchPressed.clear();
  }

  renderer.render(engine);
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
