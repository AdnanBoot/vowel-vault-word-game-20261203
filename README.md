# VOWEL VAULT

[![make.fun competition](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/AdnanBoot/vowel-vault-word-game-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/AdnanBoot/vowel-vault-word-game-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Built for the [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) competition on **make.fun**.

## The Twist

A mischievous vault has stolen every vowel (`A`, `E`, `I`, `O`, `U`). Each round reveals a word's **consonant skeleton** (e.g. `B _ N _ N _`) alongside a clue and category chip. Type the complete word before the countdown bar runs out to crack the vault!

## How to Play

1. **Crack the Skeleton**: Read the clue and category, then type the full word (consonants + missing vowels).
2. **Build Your Streak**: Fast cracks award a Time Bonus (`seconds left × 2`) and increase your **Streak Multiplier** up to `×5`.
3. **Golden Words**: Every 5th word is a **★ Golden Word** worth **2× points** and **+1 Free Hint Token**.
4. **3 Vault Locks**: A wrong full-length guess or a timeout costs 1 Vault Lock and resets your streak.
5. **Reveal a Vowel**: Stuck? Use a Hint to permanently reveal one missing vowel for `-15 pts` (or 1 Free Hint Token), up to 2 hints per word.

## Controls

- **A–Z** (physical or on-screen keyboard): Type letters
- **Backspace / DEL**: Delete last letter
- **Enter / CRACK IT**: Submit guess
- **Space / REVEAL VOWEL**: Use hint
- **Esc / CLEAR**: Clear typed letters
- **M**: Toggle WebAudio synth sound effects
- **R**: Instant restart on Game Over

## Run Locally

```bash
node serve.ts
# Open http://127.0.0.1:8080
```
