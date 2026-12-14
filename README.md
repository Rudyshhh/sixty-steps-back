# Sixty Steps Back

Walk down an Indian stepwell in VR. Every step takes you back fifteen years, from 2026 to 1126. At the bottom there is water to bring back up.

**Open it:** https://rudyshhh.github.io/sixty-steps-back/ in a headset's browser (press Enter VR), or on any computer or phone.

- The years are carved on the steps, so you read time with your feet.
- Light the lamp on each landing with the flame in your hand, and the people who used the well in that century appear, as light.
- Fill the pot, pour it on the step, and climb. The stone heals as you go, the water follows you up, and the people waiting at the top are not made of light.

## Controls
| | Headset | Screen |
|---|---|---|
| Move | Point and pull the trigger, or pinch. Left stick walks, right stick turns. Walking in your own room works too | Click or tap a step, or W A S D |
| Light, take, fill, pour | Touch it, or point and pull the trigger. Tip the pot to pour | Click, or Space |

## How it is made
Everything is code: no models, pictures or recordings. `src/plan.js` holds the measurements, `src/well.js` cuts and stacks the blocks, `src/mats.js` ages the stone by depth, `src/people.js` builds the figures, `src/story.js` holds the words and the cast, `src/sound.js` plays the drone, drips, bells and flute. Built with three.js and WebXR.

Headsets get a lighter stone shader, and the well is cut into sections so that only what you can see is drawn. Tested from start to finish with an emulated Quest 3 and its controllers, and measured on a laptop's built-in graphics; not yet tested on a real headset.

Build: `npm i`, then `npx esbuild src/app.js --bundle --format=esm --minify --outfile=app.js`.

## Is it true?
This well is invented. The history in the captions is real: see the Wikipedia pages on [stepwells](https://en.wikipedia.org/wiki/Stepwell) and [Adalaj](https://en.wikipedia.org/wiki/Adalaj_Stepwell). Sources differ on whether Adalaj was finished in 1498 or 1499.

Made by Rudraksh Mehta with Claude Code.
