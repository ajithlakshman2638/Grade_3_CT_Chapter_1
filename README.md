# The Lantern Festival: What's in a Name? (CT_G3_01, Grade 3, Chapter 1)

Open `index.html` in Chrome or Edge, or host the whole folder. No build step, no internet needed to play.

Five classes: Ci, C1 (Levels 1 to 3), C2 (Levels 4 to 6), Cc, then the assessment (10 missions). Each level lights a lantern and wins a coin. `App.LOCK_ORDER = false` in `js/content.js`, or Teacher notes > Unlock all classes, opens every class.

| File | What it holds |
|---|---|
| `js/content.js` | All text, puzzles, answers and voice lines. `App.LOCK_ORDER = false` opens every place |
| `js/app.js` | Screens, feedback, rewards, report |
| `js/art.js` | All drawings |
| `js/course.js` | Course home, class pages, levels, coins, lantern tower, assessment road, teacher notes |
| `js/map.js` | Place pictures, title scene and backgrounds |
| `js/sync.js` | Teaching screens that act out the voice-over (story and concept slides) |
| `js/timings.js` | Word times for those voice clips; remake with `python tools/make_timings.py` |
| `js/core.js` | Saving, music, voice, scaling |
| `css/style.css` | The sample project's header and footer stylesheet, unchanged |
| `css/game.css` | Game screens |
| `tools/check_answers.js` | `node tools/check_answers.js` re-solves every puzzle |
| `tools/make_vo.py` | Remakes voice clips (edge-tts, needs internet). Delete a clip to remake it |

Next and Back stay locked until the screen's voice-over has finished (first hearing) and, on activity screens, the child has tried it.

On every activity with a Check button, the second wrong check shows the right answer and opens Next. Scored items have two stars: 100% first try, 70% second, 10% if the answer is shown.

A finished level or class cannot be replayed; the Grand Gate still opens its score report. The assessment judges nothing until the gate is opened. Start again (press twice) resets the game.

Progress is saved in the browser. Press the restart button twice to clear it for the next child.

## Before release

- Confirm rights to reproduce the CBSE handbook content.
- Have a subject expert confirm the answers and intended rules.
- Listen to the voice clips; test on a real tablet and in Safari; playtest with Grade 3 children.
- Not included: LMS/SCORM adapter, per-learner variants, five separate packages.
- Differs from the Development Ask: 1280 x 720 sample shell (not 1920 x 1080), music on by default.
