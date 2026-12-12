# Bento Bay

<img src="dist/harbour.svg" alt="A ferry crossing the bay off a small seaside town" width="100%">

Run a lunch counter by the ferry pier. Eight animal commuters have picture orders for you. A small box has four spaces, a large one has six, and the last few customers like double portions.

**[Download the game](https://github.com/FengyanWong/bento-bay/archive/refs/heads/main.zip)**, extract the folder and open [dist/index.html](dist/index.html) in a browser. The game plays offline with a mouse, touchscreen or keyboard.

## Pack a lunch

Choose ingredients in the order shown on the ticket, reading each row left to right. The highlighted space fills next. Tap a space to change it. Serve the box when it matches, then go to the next customer.

| Action | Keyboard |
| --- | --- |
| Add an ingredient | 1 to 8 in menu order |
| Undo one move | Z |
| Serve or take the next order | Enter |
| Pause a timed shift | P |
| Select a control or space | Tab, then Space |

A correct lunch is worth 100 coins. Earn 25 more by packing it without undoing, replacing an ingredient or trying to serve a mismatched box. A perfect shift is worth 1,000 coins.

## Pick a shift

- **Harbour lunch** gives you as much time as you like. An unfinished shift resumes when you return. Choose a new lunch under Shifts to start over with different orders.
- **Ferry rush** gives you 90 seconds from your first ingredient. The clock keeps running between orders. The same eight tickets are available all day, changing at midnight UTC. Opening a menu or switching tabs pauses the clock. You can return to your saved Harbour lunch from Shifts.

Best scores, the current Harbour lunch and the sound setting stay in your browser when local storage is available. Timed shifts do not resume after a reload.

## Development

There are no packages to install. Run `node verify.cjs` with Node.js 18 or newer to check order generation, illustrations, scoring, corrections and the timer. [engine.js](dist/engine.js) contains the game rules. The harbour, ingredients, guests and lunchbox are original SVG illustrations. Sounds are synthesised in the browser. The two local fonts are [DM Sans](dist/assets/dm-sans-license.txt) and [Fraunces](dist/assets/fraunces-license.txt).

Explore [Pocket Arcade](https://github.com/FengyanWong/pocket-arcade) or browse the [shared GitHub topic](https://github.com/topics/fengyanwong-arcade).
