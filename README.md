# The Mix Jackpot - demo slot (math and tests)

Demo only. Virtual credits, no cash value, no prizes. Ages 18+. Made for 104.7 The Mix, Watsonville, CA.

## Files
- engine.js - game math: reel strips, 25 fixed paylines, paytable, wild and scatter rules, free spins with sticky wilds, pick bonus, per-bet jackpot pools, 5,000x win cap, RNG, simulator
- tests.js - 23 self-tests (line wins, wilds, scatters, bonus triggers, sticky rules, pick fairness, RNG range, weights, balance formula, forced-outcome rule)
- sim.js - command-line simulator
- runtests.js - command-line test runner
- index.html - the playable game (upload separately; it contains the same engine and tests inline)

## Run
    node runtests.js
    node sim.js 10000000 20261207

## Results (10,000,000 spins, bet 100, seed 20261207)
- RTP 95.337% (base lines 51.853, base scatter 2.385, free-spin lines 33.888, free-spin scatter 0.144, pick bonus 5.111, jackpot 1.957)
- Hit frequency 42.247% (15.009% excluding Returned wins)
- Free spins about 1 in 102 spins, pick bonus about 1 in 320, jackpot 957 hits (about 1 in 10,449)
- Volatility (SD of win per spin) 6.738x bet, largest win 1,120.1x bet, 5,000x cap never reached
- Tests: 23 of 23 pass

Simulated at bet 100 only. Each bet level has its own jackpot pool (1% of every wager, restarts at 100x the bet).

## Publish
Upload index.html, then Settings > Pages > Deploy from a branch > main > /(root).
