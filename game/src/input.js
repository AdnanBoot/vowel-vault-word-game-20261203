// Keyboard, on-screen keyboard, and action button input binding for Vowel Vault.

export function bindInput(handlers) {
  function onKeyDown(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    const key = e.key;
    const upper = key.toUpperCase();
    const screen = handlers.getScreen();

    if (upper === 'M' && screen !== 'playing') {
      e.preventDefault();
      handlers.onToggleMute();
      return;
    }

    if (screen === 'title') {
      if (key === 'Enter' || key === ' ') {
        e.preventDefault();
        handlers.onStart();
      }
      return;
    }

    if (screen === 'gameover') {
      if (upper === 'R' || key === 'Enter' || key === ' ') {
        e.preventDefault();
        handlers.onRestart();
      }
      return;
    }

    // Playing state
    if (/^[A-Z]$/.test(upper)) {
      e.preventDefault();
      handlers.onLetter(upper);
    } else if (key === 'Backspace') {
      e.preventDefault();
      handlers.onBackspace();
    } else if (key === 'Enter') {
      e.preventDefault();
      handlers.onSubmit();
    } else if (key === ' ') {
      e.preventDefault();
      handlers.onHint();
    } else if (key === 'Escape') {
      e.preventDefault();
      handlers.onClear();
    }
  }

  window.addEventListener('keydown', onKeyDown);

  const keyboardEl = document.getElementById('onscreen-keyboard');
  if (keyboardEl) {
    keyboardEl.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-key]');
      if (!btn) return;
      const k = btn.dataset.key;
      if (k === 'ENTER') handlers.onSubmit();
      else if (k === 'BACK') handlers.onBackspace();
      else if (/^[A-Z]$/.test(k)) handlers.onLetter(k);
    });
  }

  const startBtn = document.getElementById('btn-start');
  if (startBtn) startBtn.addEventListener('click', () => handlers.onStart());

  const restartBtn = document.getElementById('btn-restart');
  if (restartBtn) restartBtn.addEventListener('click', () => handlers.onRestart());

  const crackBtn = document.getElementById('btn-crack');
  if (crackBtn) crackBtn.addEventListener('click', () => handlers.onSubmit());

  const hintBtn = document.getElementById('btn-hint');
  if (hintBtn) hintBtn.addEventListener('click', () => handlers.onHint());

  const clearBtn = document.getElementById('btn-clear');
  if (clearBtn) clearBtn.addEventListener('click', () => handlers.onClear());

  const muteBtn = document.getElementById('btn-mute');
  if (muteBtn) muteBtn.addEventListener('click', () => handlers.onToggleMute());

  return () => {
    window.removeEventListener('keydown', onKeyDown);
  };
}
