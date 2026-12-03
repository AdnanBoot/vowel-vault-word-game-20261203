// Core game state and rules engine for Vowel Vault.

import { GAME_CONFIG, VOWELS, getLevelForRound, getTimerForRound } from './config.js';
import { createRng, shuffleWithRng } from './random.js';
import { WORDS } from './words.js';

const STORAGE_KEY = 'vowel_vault_best_score_v1';

function loadBestScore() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = Number(raw);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    }
  } catch {
    // Sandboxed or file:// origins may block localStorage
  }
  return 0;
}

function saveBestScore(score) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, String(score));
    }
  } catch {
    // Ignore storage errors
  }
}

export function createWorld(seed = Date.now()) {
  let rng = createRng(seed);
  let bestScore = loadBestScore();

  const state = {
    screen: 'title', // 'title' | 'playing' | 'gameover'
    round: 1,
    score: 0,
    bestScore,
    lives: GAME_CONFIG.maxLives,
    streak: 0,
    bestStreak: 0,
    wordsCracked: 0,
    attempts: 0,
    correctAttempts: 0,
    hintTokens: 0,
    hintsUsedOnWord: 0,
    revealedIndices: [],
    currentEntry: null,
    isGolden: false,
    typed: '',
    timerMax: 14,
    timerLeft: 14,
    phase: 'input', // 'input' | 'cracked' | 'escaped'
    phaseTimerMs: 0,
    feedback: '',
    feedbackKind: 'neutral', // 'neutral' | 'success' | 'error' | 'golden' | 'hint'
    lastPointsPopup: null,
    bestWord: null, // { word, points }
    usedWords: new Set(),
    shakeAt: 0,
  };

  function pickWordForRound(roundNum) {
    const lvl = getLevelForRound(roundNum);
    let pool = WORDS.filter(
      (w) => w.word.length >= lvl.minLen && w.word.length <= lvl.maxLen && !state.usedWords.has(w.word)
    );
    if (pool.length === 0) {
      state.usedWords.clear();
      pool = WORDS.filter((w) => w.word.length >= lvl.minLen && w.word.length <= lvl.maxLen);
    }
    if (pool.length === 0) {
      pool = WORDS.slice();
    }
    const shuffled = shuffleWithRng(pool, rng);
    const chosen = shuffled[0];
    state.usedWords.add(chosen.word);
    return chosen;
  }

  function startRound(roundNum) {
    state.round = roundNum;
    state.currentEntry = pickWordForRound(roundNum);
    state.isGolden = roundNum % GAME_CONFIG.goldenInterval === 0;
    state.typed = '';
    state.hintsUsedOnWord = 0;
    state.revealedIndices = [];
    state.timerMax = getTimerForRound(roundNum);
    state.timerLeft = state.timerMax;
    state.phase = 'input';
    state.phaseTimerMs = 0;
    state.feedback = state.isGolden
      ? 'GOLDEN WORD! 2x Points + Free Hint Token on crack!'
      : 'Type the full word to crack the vault!';
    state.feedbackKind = state.isGolden ? 'golden' : 'neutral';
    state.lastPointsPopup = null;
  }

  function startNewGame(newSeed = seed) {
    rng = createRng(newSeed);
    state.screen = 'playing';
    state.score = 0;
    state.lives = GAME_CONFIG.maxLives;
    state.streak = 0;
    state.bestStreak = 0;
    state.wordsCracked = 0;
    state.attempts = 0;
    state.correctAttempts = 0;
    state.hintTokens = 0;
    state.bestWord = null;
    state.usedWords.clear();
    startRound(1);
  }

  function typeLetter(letter) {
    if (state.screen !== 'playing' || state.phase !== 'input' || !state.currentEntry) return false;
    if (state.typed.length >= state.currentEntry.word.length) return false;
    state.typed += letter.toUpperCase();
    return true;
  }

  function backspace() {
    if (state.screen !== 'playing' || state.phase !== 'input') return false;
    if (state.typed.length === 0) return false;
    state.typed = state.typed.slice(0, -1);
    return true;
  }

  function clearTyped() {
    if (state.screen !== 'playing' || state.phase !== 'input') return false;
    if (state.typed.length === 0) return false;
    state.typed = '';
    return true;
  }

  function useHint() {
    if (state.screen !== 'playing' || state.phase !== 'input' || !state.currentEntry) {
      return { ok: false, reason: 'not-playing' };
    }
    if (state.hintsUsedOnWord >= GAME_CONFIG.maxHintsPerWord) {
      state.feedback = 'Max 2 hints used for this word!';
      state.feedbackKind = 'error';
      return { ok: false, reason: 'max-hints' };
    }
    const word = state.currentEntry.word;
    const hiddenVowelIndices = [];
    for (let i = 0; i < word.length; i++) {
      if (VOWELS.has(word[i]) && !state.revealedIndices.includes(i)) {
        hiddenVowelIndices.push(i);
      }
    }
    if (hiddenVowelIndices.length === 0) {
      state.feedback = 'All vowels are already revealed!';
      state.feedbackKind = 'neutral';
      return { ok: false, reason: 'no-vowels' };
    }
    const usingToken = state.hintTokens > 0;
    if (!usingToken && state.score < GAME_CONFIG.hintCost) {
      state.feedback = `Need ${GAME_CONFIG.hintCost} pts for a hint!`;
      state.feedbackKind = 'error';
      state.shakeAt = Date.now();
      return { ok: false, reason: 'low-score' };
    }

    const pickIdx = hiddenVowelIndices[Math.floor(rng() * hiddenVowelIndices.length)];
    state.revealedIndices.push(pickIdx);
    state.hintsUsedOnWord += 1;
    if (usingToken) {
      state.hintTokens -= 1;
      state.feedback = `Free Hint Token used! Revealed '${word[pickIdx]}'`;
    } else {
      state.score = Math.max(0, state.score - GAME_CONFIG.hintCost);
      state.feedback = `Revealed vowel '${word[pickIdx]}' (-${GAME_CONFIG.hintCost} pts)`;
    }
    state.feedbackKind = 'hint';
    return { ok: true, index: pickIdx, letter: word[pickIdx] };
  }

  function finishGame() {
    state.screen = 'gameover';
    state.phase = 'input';
    if (state.score > state.bestScore) {
      state.bestScore = state.score;
      saveBestScore(state.bestScore);
    }
  }

  function submitGuess() {
    if (state.screen !== 'playing' || state.phase !== 'input' || !state.currentEntry) {
      return { result: 'ignored' };
    }
    const target = state.currentEntry.word;
    if (state.typed.length < target.length) {
      state.feedback = `Type all ${target.length} letters before cracking!`;
      state.feedbackKind = 'error';
      state.shakeAt = Date.now();
      return { result: 'incomplete' };
    }

    state.attempts += 1;
    if (state.typed === target) {
      state.correctAttempts += 1;
      state.wordsCracked += 1;
      state.streak += 1;
      if (state.streak > state.bestStreak) state.bestStreak = state.streak;

      const mult = Math.min(GAME_CONFIG.maxStreakMultiplier, state.streak);
      const base = GAME_CONFIG.basePointsPerLetter * target.length;
      const timeBonus = Math.ceil(state.timerLeft) * GAME_CONFIG.timeBonusPerSecond;
      const goldenMult = state.isGolden ? GAME_CONFIG.goldenMultiplier : 1;
      const points = (base + timeBonus) * mult * goldenMult;

      state.score += points;
      if (state.score > state.bestScore) {
        state.bestScore = state.score;
        saveBestScore(state.bestScore);
      }
      if (!state.bestWord || points > state.bestWord.points) {
        state.bestWord = { word: target, points };
      }
      if (state.isGolden) {
        state.hintTokens += 1;
      }

      state.phase = 'cracked';
      state.phaseTimerMs = GAME_CONFIG.crackDelayMs;
      state.lastPointsPopup = `+${points}`;
      state.feedback = state.isGolden
        ? `GOLDEN CRACK! +${points} pts & +1 Free Hint Token!`
        : `CRACKED! +${points} pts (×${mult} streak)`;
      state.feedbackKind = state.isGolden ? 'golden' : 'success';
      return { result: 'correct', points, isGolden: state.isGolden };
    }

    // Wrong full-length guess: lose a life, reset streak, clear typed answer
    state.lives = Math.max(0, state.lives - 1);
    state.streak = 0;
    state.typed = '';
    state.shakeAt = Date.now();
    if (state.lives <= 0) {
      state.feedback = `VAULT LOCKED! The word was ${target}.`;
      state.feedbackKind = 'error';
      finishGame();
      return { result: 'gameover', target };
    }
    state.feedback = `Wrong code! Lost 1 Vault Lock (${state.lives} left).`;
    state.feedbackKind = 'error';
    return { result: 'wrong', livesLeft: state.lives };
  }

  function update(dtMs) {
    if (state.screen !== 'playing' || !state.currentEntry) return null;

    if (state.phase === 'cracked' || state.phase === 'escaped') {
      state.phaseTimerMs -= dtMs;
      if (state.phaseTimerMs <= 0) {
        if (state.lives <= 0) {
          finishGame();
          return { event: 'gameover' };
        }
        startRound(state.round + 1);
        return { event: 'next-round' };
      }
      return null;
    }

    // Input phase countdown
    const prevCeil = Math.ceil(state.timerLeft);
    state.timerLeft = Math.max(0, state.timerLeft - dtMs / 1000);
    const nextCeil = Math.ceil(state.timerLeft);

    if (state.timerLeft <= 0) {
      state.attempts += 1;
      state.lives = Math.max(0, state.lives - 1);
      state.streak = 0;
      state.phase = 'escaped';
      state.phaseTimerMs = GAME_CONFIG.revealDelayMs;
      state.feedback = `TIME UP! Word escaped: ${state.currentEntry.word}`;
      state.feedbackKind = 'error';
      return { event: 'timeout', livesLeft: state.lives };
    }

    if (nextCeil !== prevCeil && nextCeil <= 3 && nextCeil > 0) {
      return { event: 'tick', secondsLeft: nextCeil };
    }
    return null;
  }

  function getAccuracy() {
    if (state.attempts === 0) return 100;
    return Math.round((state.correctAttempts / state.attempts) * 100);
  }

  function getLevelInfo() {
    return getLevelForRound(state.round);
  }

  return {
    state,
    startNewGame,
    startRound,
    typeLetter,
    backspace,
    clearTyped,
    useHint,
    submitGuess,
    update,
    getAccuracy,
    getLevelInfo,
  };
}
