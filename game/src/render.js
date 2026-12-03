// DOM renderer for Vowel Vault: title screen, HUD, skeleton tiles, answer row, keyboard, and end tally.

import { GAME_CONFIG, VOWELS } from './config.js';

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['BACK', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'ENTER'],
];

const LOCK_SVG = `
<svg viewBox="0 0 24 24" class="lock-icon" aria-hidden="true">
  <path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
  <rect x="4" y="10" width="16" height="11" rx="3" fill="currentColor"/>
  <circle cx="12" cy="15.5" r="1.6" fill="#0b1224"/>
</svg>`;

export function createRenderer() {
  const titleScreen = document.getElementById('screen-title');
  const playScreen = document.getElementById('screen-play');
  const endScreen = document.getElementById('screen-end');

  const scoreEl = document.getElementById('hud-score');
  const bestEl = document.getElementById('hud-best');
  const wordNumEl = document.getElementById('hud-word-num');
  const levelNameEl = document.getElementById('hud-level-name');
  const locksEl = document.getElementById('hud-locks');
  const streakEl = document.getElementById('hud-streak');
  const muteBtn = document.getElementById('btn-mute');

  const goldenBannerEl = document.getElementById('golden-banner');
  const timerBarEl = document.getElementById('timer-fill');
  const timerTextEl = document.getElementById('timer-text');
  const skeletonRowEl = document.getElementById('skeleton-row');
  const answerRowEl = document.getElementById('answer-row');
  const categoryEl = document.getElementById('clue-category');
  const clueTextEl = document.getElementById('clue-text');
  const feedbackEl = document.getElementById('feedback-line');
  const pointsPopupEl = document.getElementById('points-popup');
  const hintBtn = document.getElementById('btn-hint');
  const hintCostEl = document.getElementById('hint-cost-label');
  const keyboardEl = document.getElementById('onscreen-keyboard');

  const endScoreEl = document.getElementById('end-score');
  const endBestEl = document.getElementById('end-best');
  const endCrackedEl = document.getElementById('end-cracked');
  const endStreakEl = document.getElementById('end-streak');
  const endAccuracyEl = document.getElementById('end-accuracy');
  const endBestWordEl = document.getElementById('end-best-word');

  function buildKeyboard() {
    if (!keyboardEl || keyboardEl.childElementCount > 0) return;
    for (const row of KEYBOARD_ROWS) {
      const rowDiv = document.createElement('div');
      rowDiv.className = 'kb-row';
      for (const k of row) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.key = k;
        btn.className = 'kb-key';
        if (k === 'ENTER') {
          btn.textContent = 'CRACK';
          btn.classList.add('kb-wide', 'kb-enter');
        } else if (k === 'BACK') {
          btn.textContent = 'DEL';
          btn.classList.add('kb-wide', 'kb-back');
        } else {
          btn.textContent = k;
          if (VOWELS.has(k)) btn.classList.add('kb-vowel');
        }
        rowDiv.appendChild(btn);
      }
      keyboardEl.appendChild(rowDiv);
    }
  }

  buildKeyboard();

  let lastShakeAt = 0;

  function render(world, isMuted) {
    const { state } = world;
    const lvl = world.getLevelInfo();

    titleScreen.classList.toggle('active', state.screen === 'title');
    playScreen.classList.toggle('active', state.screen === 'playing');
    endScreen.classList.toggle('active', state.screen === 'gameover');

    if (muteBtn) {
      muteBtn.textContent = isMuted ? 'SOUND: OFF (M)' : 'SOUND: ON (M)';
      muteBtn.classList.toggle('muted', isMuted);
    }

    if (state.screen === 'title') {
      return;
    }

    if (state.screen === 'gameover') {
      endScoreEl.textContent = state.score.toLocaleString('en-US');
      endBestEl.textContent = state.bestScore.toLocaleString('en-US');
      endCrackedEl.textContent = String(state.wordsCracked);
      endStreakEl.textContent = `×${Math.max(1, state.bestStreak)}`;
      endAccuracyEl.textContent = `${world.getAccuracy()}%`;
      endBestWordEl.textContent = state.bestWord
        ? `${state.bestWord.word} (+${state.bestWord.points})`
        : '—';
      return;
    }

    // Playing HUD
    scoreEl.textContent = state.score.toLocaleString('en-US');
    bestEl.textContent = `BEST ${state.bestScore.toLocaleString('en-US')}`;
    wordNumEl.textContent = `WORD ${state.round}`;
    levelNameEl.textContent = `LEVEL ${lvl.level} · ${lvl.name}`;

    // Locks (lives)
    let locksHtml = '';
    for (let i = 0; i < GAME_CONFIG.maxLives; i++) {
      const alive = i < state.lives;
      locksHtml += `<span class="vault-lock ${alive ? 'alive' : 'lost'}">${LOCK_SVG}</span>`;
    }
    locksEl.innerHTML = locksHtml;

    // Streak badge
    const mult = Math.min(GAME_CONFIG.maxStreakMultiplier, Math.max(1, state.streak));
    streakEl.textContent = state.streak > 0 ? `STREAK ×${mult}` : 'STREAK ×1';
    streakEl.classList.toggle('hot', state.streak >= 2);
    streakEl.classList.toggle('blazing', state.streak >= 4);

    // Golden banner & card theme
    playScreen.classList.toggle('golden-mode', state.isGolden);
    goldenBannerEl.classList.toggle('visible', state.isGolden);

    // Timer bar
    const pct = state.timerMax > 0 ? Math.max(0, Math.min(100, (state.timerLeft / state.timerMax) * 100)) : 0;
    timerBarEl.style.width = `${pct.toFixed(1)}%`;
    timerBarEl.classList.toggle('warning', pct <= 35 && pct > 18);
    timerBarEl.classList.toggle('danger', pct <= 18);
    timerTextEl.textContent = `${state.timerLeft.toFixed(1)}s`;

    // Skeleton tiles
    const entry = state.currentEntry;
    if (entry) {
      const word = entry.word;
      let skelHtml = '';
      for (let i = 0; i < word.length; i++) {
        const ch = word[i];
        const isVowel = VOWELS.has(ch);
        const isHinted = state.revealedIndices.includes(i);
        const showFull = state.phase === 'cracked' || state.phase === 'escaped';

        if (!isVowel) {
          skelHtml += `<div class="tile tile-consonant ${state.isGolden ? 'tile-gold' : ''} ${state.phase === 'cracked' ? 'tile-cracked' : ''}">${ch}</div>`;
        } else if (isHinted || showFull) {
          const cls = state.phase === 'cracked'
            ? 'tile-cracked'
            : state.phase === 'escaped'
              ? 'tile-escaped'
              : 'tile-hinted';
          skelHtml += `<div class="tile ${cls}">${ch}</div>`;
        } else {
          skelHtml += `<div class="tile tile-vowel-slot ${state.isGolden ? 'tile-gold-slot' : ''}">_</div>`;
        }
      }
      skeletonRowEl.innerHTML = skelHtml;

      // Answer row tiles
      let ansHtml = '';
      for (let i = 0; i < word.length; i++) {
        const typedCh = state.typed[i] || '';
        const isCursor = i === state.typed.length && state.phase === 'input';
        const matchesConsonant = typedCh && !VOWELS.has(word[i]) && typedCh === word[i];
        const cls = [
          'ans-tile',
          typedCh ? 'filled' : '',
          isCursor ? 'cursor' : '',
          matchesConsonant ? 'matched' : '',
          state.phase === 'cracked' ? 'cracked' : '',
        ]
          .filter(Boolean)
          .join(' ');
        ansHtml += `<div class="${cls}">${typedCh}</div>`;
      }
      answerRowEl.innerHTML = ansHtml;

      if (state.shakeAt && state.shakeAt !== lastShakeAt) {
        lastShakeAt = state.shakeAt;
        answerRowEl.classList.remove('shake');
        void answerRowEl.offsetWidth;
        answerRowEl.classList.add('shake');
      }

      categoryEl.textContent = entry.category.toUpperCase();
      clueTextEl.textContent = entry.clue;
    }

    // Feedback & popup
    feedbackEl.textContent = state.feedback;
    feedbackEl.className = `feedback-line feedback-${state.feedbackKind}`;

    if (state.lastPointsPopup && state.phase === 'cracked') {
      pointsPopupEl.textContent = state.lastPointsPopup;
      pointsPopupEl.classList.add('show');
    } else {
      pointsPopupEl.classList.remove('show');
    }

    // Hint button label
    if (state.hintTokens > 0) {
      hintCostEl.textContent = `FREE TOKEN (${state.hintTokens})`;
    } else {
      hintCostEl.textContent = `-${GAME_CONFIG.hintCost} PTS`;
    }
    hintBtn.disabled = state.hintsUsedOnWord >= GAME_CONFIG.maxHintsPerWord || state.phase !== 'input';

    // Highlight typed letters on on-screen keyboard
    if (keyboardEl) {
      const typedSet = new Set(state.typed.split(''));
      for (const btn of keyboardEl.querySelectorAll('button[data-key]')) {
        const k = btn.dataset.key;
        btn.classList.toggle('kb-active', typedSet.has(k));
      }
    }
  }

  return { render };
}
