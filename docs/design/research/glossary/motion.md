# Motion spec: glossary

The glossary uses the site's own motion from the [portfolio motion spec](../portfolio/motion.md). It adds no new page change: the owner said "Keep the same page transitions like how the current prod site" (2026-12-29). A comparison of the running animations showed the same parts, times, and curves as the live site. The site has no duration tokens, so the values are written out. The curves are the site's: `--ease-glide` is `cubic-bezier(0.45, 0, 0.15, 1)`, `--ease-rise` is `cubic-bezier(0.2, 0.8, 0.2, 1)`, and `--ease-out` is `cubic-bezier(0.23, 1, 0.32, 1)`.

"Changes at once" means no movement and no fade.

## Page changes

| Element | Trigger | Motion | Duration | Reduced motion |
| --- | --- | --- | --- | --- |
| Old page | Any change between main page, glossary, and word | Fades out | 320 ms, `ease` | Changes at once |
| New page | The same change | Fades in after the old page has gone. It takes clicks at once. | 450 ms, `ease`, after a 320 ms delay | Changes at once |
| "Glossary" | Main page to glossary, and Back | The name glides between its row and the page title | 650 ms, `--ease-glide` | None |
| The word | Glossary to word, and Back | The name glides between its tile and the page title | 650 ms, `--ease-glide` | None |
| The wall | The glossary opens from the main page | Rises by 20% of the screen height, like the project pictures. It does not rise on Back from a word, because the name must land on its tile. | 1000 ms, `--ease-rise`, after a 200 ms delay | None |
| Any page change, turned around | Back or forward before it ends | The name turns around from where it is, and the page continues from its brightness | As above | Changes at once |
| Any page change, then another name | A word opens while "Glossary" still glides | "Glossary" stops where it is and fades out with its page. The word starts from its own tile. | As above | Changes at once |
| The word's sections | A word opens from the glossary | Rise by 20% of the screen height, like the project pictures. They do not rise on Back. | 1000 ms, `--ease-rise`, after a 200 ms delay | None |
| Glossary or word opened from a saved link | The page loads | None | None | None |

Back returns to the same place on the page. If the word's tile is off the screen, the page opens at that tile.

## Parts

| Element | Trigger | Motion | Duration | Reduced motion |
| --- | --- | --- | --- | --- |
| Section lines, on the main page, word page, and work pages | A new section is being read | Its line grows from 40% to full length and gets brighter | Length 420 ms, brightness 360 ms, `--ease-out` | Changes at once |
| Title | Scroll past 40 px, and back | Moves to the middle while a pill fades in around it. The icons keep their size. | Move 600 ms, `--ease-glide`. Fade 300 ms in and 450 ms out, `ease`. | Changes at once |
| Back to top | The page leaves the top, and returns to it | Fades in at the bottom of the screen while it rises 8 px, and leaves the same way | 300 ms, `ease` | Appears at once |
| Light and dark switch | Click | The moon turns half a circle to its other side | 600 ms, `--ease-glide` | Turns at once |
| Home and the light and dark switch | Page change, or scroll | They never move, and the switch does not fade with the page. Below 1024 px a round background fades in when the page leaves the top. When Home appears or leaves, the background changes its width with it. | Fade 300 ms, `ease`. Width 450 ms after the same delay as Home, and 320 ms when Home leaves, `--ease-glide`. | Appears at once |
| Home | A word page opens or closes | Fades in with the new page, and out with the old one, beside the moon. It never moves. It takes clicks at once. | In: 450 ms, `ease`, after the new page's own delay (320 ms, less when a change is turned around). Out: 320 ms, `ease`. | Changes at once |
| Back, Home, Back to top, and the moon | Hover with a mouse, or press | Grey to the main text color, and a circle in that color draws itself around the icon. The icon keeps its size | Color 450 ms on hover and 100 ms on a press, `ease`. Line 600 ms, `--ease-glide`. | Color fades, the line changes at once |
| The page | Press Back to top | The browser scrolls up smoothly. A scroll by hand stops it at once. | About 0.8 s, set by the browser | Jumps to the top |
| Tile picture | Press | Fades to 70% | 100 ms, `ease` | Same |
| Deterministic on the wall | The mouse comes over the word | Run again: the top row changes to its next result, one mark after another from the left. The bottom row stays the same. The new result stays when the mouse leaves. | Each mark 300 ms, `--ease-out`, 70 ms after the one before | Changes at once |
| Another word on the wall | The mouse comes over the word | The word's own picture shows its meaning, and turns back when the mouse leaves. Parts take turns on the way in only. | Moves 600 ms, `--ease-glide`. Fades 300 ms, `ease`, 90 to 160 ms apart. | Changes at once |
| Answers of the calculator and the model | Ask again | The next dot fades out as its answer fades in and grows from 75% | 300 ms, `--ease-out` | Changes at once |
| Ask again | Hover with a mouse, or press | Grey to the main text color | 300 ms on hover, 100 ms on a press | Same, no movement |
| Marks in the pictures | The slider or picker changes them | One mark fades out as the next fades in and grows from 75% | 300 ms, `--ease-out` | Changes at once |
| Slider | Drag, tap, or arrow keys | The handle follows the finger directly | None | Same |
| Rule picker, and the bug switch | Click, tap, or keyboard | The pill or the knob slides to its new place | 300 ms, `--ease-glide` | Changes at once |
| Text of the picker and the switch | Hover with a mouse, or press | Grey to the main text color | 300 ms on hover, 100 ms on a press | Same, no movement |
| `[copy]` | Hover, press, copied | The same as the site's Copy button: color, a press to 97%, and a fade to `[copied]` for 2 seconds | 150 ms, `--ease-out` | Same, no shrink |

Text links do not change. The portfolio motion spec covers them. Its rows for the Back title and Back arrow are replaced by the two rows above, on every page: the arrow keeps one size, and it has no ring at rest. Its row for the "Visit the site" arrow is removed, because the link has no arrow now. The grey line under the words still leaves to the right.

## For the build

These notes are from before the build. The prototype is deleted now, and stays in the git history at `4a3f96b`.

- `BackTitle` and `BackArrow` in `src/project/` become the prototype's `TitleBar.tsx` and `Icon.tsx`, on the DrillMap page too.
- The switch leaves the intro. `Corner.tsx` holds it, with Home, outside the part of the page that fades.
- `scale.css` holds the spacing values. Its rules for the home page sections exist only because the prototype cannot change `src/`. In the build, put the values in those parts.
- `src/swap.ts` assumes one gliding name. With two levels, clear the old names before each change, and use `midway().places` only when the same name turns around. It does both now.
- A name that takes two lines in its tile needs `width: auto; height: auto` on `::view-transition-new(project-title)`, or its letters stretch.

## Known limits

- A name that takes two lines in its tile becomes one line as soon as it starts to glide. For about 0.1 seconds it can cover the name beside it.
- The limit in the portfolio spec still applies: a change interrupted in its first 300 ms shows one empty frame.
- When a phone plays its own swipe back, our page change plays after it, the same as on the live site.
- Not tested on a real phone: the swipe back, the slider under a finger, and the space around the notch.
