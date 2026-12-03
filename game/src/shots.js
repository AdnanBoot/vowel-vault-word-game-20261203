// Deterministic screenshot staging (?shot=start|play|golden|end&seed=N) and ?demo=1 autopilot.

export function parseUrlOptions() {
  if (typeof window === 'undefined') {
    return { shot: null, seed: 1, demo: false };
  }
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seedRaw = Number(params.get('seed'));
  const seed = Number.isFinite(seedRaw) && seedRaw > 0 ? seedRaw : 1;
  const demo = params.get('demo') === '1';
  return { shot, seed, demo };
}

export function applyShotState(world, shot, seed = 1) {
  if (!shot) return false;
  const s = world.state;

  if (shot === 'start') {
    s.screen = 'title';
    return true;
  }

  if (shot === 'play') {
    world.startNewGame(seed);
    for (let r = 1; r < 8; r++) {
      world.startRound(r);
    }
    world.startRound(8);
    // Ensure a 6-letter multi-vowel word is staged for clear skeleton contrast
    if (s.currentEntry.word.length < 6) {
      s.currentEntry = { word: 'LANTERN', clue: 'Portable enclosed lamp carried by a handle', category: 'Objects' };
    }
    s.round = 7;
    s.score = 1240;
    s.bestScore = Math.max(s.bestScore, 2450);
    s.lives = 2;
    s.streak = 3;
    s.bestStreak = 3;
    s.wordsCracked = 6;
    s.attempts = 7;
    s.correctAttempts = 6;
    s.timerLeft = Number((s.timerMax * 0.68).toFixed(1));
    // Half-typed answer so the screenshot shows active play clearly
    const target = s.currentEntry.word;
    s.typed = target.slice(0, Math.min(4, target.length - 1));
    s.feedback = 'Streak ×3 active! Finish typing and press ENTER to crack!';
    s.feedbackKind = 'neutral';
    return true;
  }

  if (shot === 'golden') {
    world.startNewGame(seed);
    for (let r = 1; r < 10; r++) {
      world.startRound(r);
    }
    world.startRound(10);
    s.score = 2180;
    s.bestScore = Math.max(s.bestScore, 2450);
    s.lives = 3;
    s.streak = 4;
    s.bestStreak = 4;
    s.wordsCracked = 9;
    s.attempts = 9;
    s.correctAttempts = 9;
    s.hintTokens = 1;
    s.timerLeft = Number((s.timerMax * 0.75).toFixed(1));
    const target = s.currentEntry.word;
    s.typed = target.slice(0, Math.min(3, target.length - 1));
    return true;
  }

  if (shot === 'end') {
    world.startNewGame(seed);
    s.screen = 'gameover';
    s.score = 3420;
    s.bestScore = Math.max(s.bestScore, 3420);
    s.wordsCracked = 14;
    s.attempts = 16;
    s.correctAttempts = 14;
    s.bestStreak = 5;
    s.bestWord = { word: 'LABYRINTH', points: 540 };
    return true;
  }

  return false;
}

export function createDemoAutopilot(world, handlers) {
  let accMs = 0;

  return function stepDemo(dtMs) {
    const s = world.state;
    accMs += dtMs;
    if (s.screen === 'title') {
      if (accMs >= 350) {
        accMs = 0;
        handlers.onStart();
      }
      return;
    }
    if (s.screen !== 'playing' || s.phase !== 'input' || !s.currentEntry) {
      accMs = 0;
      return;
    }
    if (accMs < 130) return;
    accMs = 0;

    const target = s.currentEntry.word;
    if (s.typed.length < target.length) {
      handlers.onLetter(target[s.typed.length]);
    } else {
      handlers.onSubmit();
    }
  };
}
