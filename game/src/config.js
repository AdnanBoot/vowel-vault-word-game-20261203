// Tuning constants, difficulty levels, scoring, and palette for Vowel Vault.

export const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

export const GAME_CONFIG = {
  maxLives: 3,
  maxHintsPerWord: 2,
  hintCost: 15,
  basePointsPerLetter: 10,
  timeBonusPerSecond: 2,
  maxStreakMultiplier: 5,
  goldenInterval: 5,
  goldenMultiplier: 2,
  revealDelayMs: 1150,
  crackDelayMs: 750,
};

export const VAULT_LEVELS = [
  { level: 1, name: 'VAULT ENTRY', minWord: 1, maxWord: 4, minLen: 4, maxLen: 5, timerSec: 14 },
  { level: 2, name: 'CIPHER CHAMBER', minWord: 5, maxWord: 8, minLen: 5, maxLen: 6, timerSec: 12 },
  { level: 3, name: 'LASER CORRIDOR', minWord: 9, maxWord: 12, minLen: 6, maxLen: 7, timerSec: 10 },
  { level: 4, name: 'MASTER SAFE', minWord: 13, maxWord: 999, minLen: 7, maxLen: 9, timerSec: 8 },
];

export function getLevelForRound(roundNumber) {
  for (const lvl of VAULT_LEVELS) {
    if (roundNumber >= lvl.minWord && roundNumber <= lvl.maxWord) {
      return lvl;
    }
  }
  return VAULT_LEVELS[VAULT_LEVELS.length - 1];
}

export function getTimerForRound(roundNumber) {
  const lvl = getLevelForRound(roundNumber);
  if (roundNumber >= 17) {
    return 7;
  }
  return lvl.timerSec;
}
