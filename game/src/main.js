// Entry point for Vowel Vault: boots world, renderer, audio, input, and game loop.

import { createAudio } from './audio.js';
import { bindInput } from './input.js';
import { createRenderer } from './render.js';
import { applyShotState, createDemoAutopilot, parseUrlOptions } from './shots.js';
import { createWorld } from './world.js';

const opts = parseUrlOptions();
const world = createWorld(opts.seed);
const audio = createAudio();
const renderer = createRenderer();

const handlers = {
  getScreen() {
    return world.state.screen;
  },
  onStart() {
    world.startNewGame(opts.seed);
    audio.playHint();
    renderer.render(world, audio.isMuted());
  },
  onRestart() {
    world.startNewGame(opts.seed + Math.floor(Math.random() * 10000));
    audio.playHint();
    renderer.render(world, audio.isMuted());
  },
  onLetter(ch) {
    if (world.typeLetter(ch)) {
      audio.playType();
      renderer.render(world, audio.isMuted());
    }
  },
  onBackspace() {
    if (world.backspace()) {
      audio.playType();
      renderer.render(world, audio.isMuted());
    }
  },
  onClear() {
    if (world.clearTyped()) {
      renderer.render(world, audio.isMuted());
    }
  },
  onHint() {
    const res = world.useHint();
    if (res.ok) audio.playHint();
    else if (res.reason === 'low-score' || res.reason === 'max-hints') audio.playWrong();
    renderer.render(world, audio.isMuted());
  },
  onSubmit() {
    const res = world.submitGuess();
    if (res.result === 'correct') {
      if (res.isGolden) audio.playGolden();
      else audio.playCrack();
    } else if (res.result === 'wrong' || res.result === 'incomplete') {
      audio.playWrong();
    } else if (res.result === 'gameover') {
      audio.playGameOver();
    }
    renderer.render(world, audio.isMuted());
  },
  onToggleMute() {
    audio.toggleMute();
    renderer.render(world, audio.isMuted());
  },
};

bindInput(handlers);

const isStagedShot = applyShotState(world, opts.shot, opts.seed);
const demoStep = opts.demo ? createDemoAutopilot(world, handlers) : null;

renderer.render(world, audio.isMuted());

let lastTime = performance.now();
function frame(now) {
  const dtMs = Math.min(100, Math.max(0, now - lastTime));
  lastTime = now;

  if (!isStagedShot) {
    if (demoStep) demoStep(dtMs);
    const ev = world.update(dtMs);
    if (ev) {
      if (ev.event === 'tick') audio.playTick();
      else if (ev.event === 'timeout') audio.playWrong();
      else if (ev.event === 'gameover') audio.playGameOver();
    }
    renderer.render(world, audio.isMuted());
  }

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
