# Motion spec: portfolio

The page is for reading, so it moves by itself only once: when the site loads. After that, motion only answers a tap, a click, a hover, or a scroll. The site has no motion settings of its own yet, so these values come from the prototype.

| Element | Trigger | Motion | Duration | Reduced motion |
| --- | --- | --- | --- | --- |
| Intro words | The home page loads | Fade in one after another, in reading order | 500 ms each, `ease`, 28 ms apart | The whole page is one 300 ms fade |
| The rest of the home page | The home page loads | Fades in as one piece, with empty Activity squares | 800 ms, `ease`, after a 650 ms delay | Part of the same fade |
| Activity squares | The home page loads | Take their color from the oldest week to today, with a soft edge 12 weeks wide | 1300 ms, slowing down, after a 900 ms delay | Full color at once |
| Every text link | Hover with a mouse, or press | The grey line leaves to the right | 280 ms, `cubic-bezier(0.77, 0, 0.175, 1)` | The line disappears at once |
| "Visit the site" link | The same hover or press | After the line leaves, an arrow draws from left to right beside the title. It takes no space, so the text never moves. | 200 ms, `cubic-bezier(0.23, 1, 0.32, 1)`, after a 180 ms delay | The arrow appears at once |
| Light and dark switch | Click, tap, or keyboard | Every color on the page fades to the other mode in one piece, the Activity squares too | 450 ms, `ease` | Changes at once |
| Moon icon | The same press | The lit part grows from thin to full, or back | 600 ms, `cubic-bezier(0.45, 0, 0.15, 1)` | Changes at once |
| Moon icon | Hover with a mouse, or press | Goes from grey to the main text color | 450 ms on hover and 100 ms on a press, `ease` | Same, no movement |
| Page change, interrupted | Go back, or open again, before it ends | The title and date turn around from where they are. The page that comes back continues from the brightness it still had, and waits only as long as the other page needs to fade out. | The same values as below | Changes at once |
| Page change, both ways | Open a project, or Back | The old page fades out | 320 ms, `ease` | The page changes at once |
| Project title and date | The same change | They glide to their place on the other page | 650 ms, `cubic-bezier(0.45, 0, 0.15, 1)` | None |
| New page | The same change | Fades in after the old page has gone. It takes clicks at once. | 450 ms, `ease`, after a 320 ms delay | None |
| Project pictures | A project opens | Rise together by 20% of the screen height | 1000 ms, `cubic-bezier(0.2, 0.8, 0.2, 1)`, after a 200 ms delay | None |
| Back title | Scroll past 40 px | Moves to the middle while a pill fades in around it | Move 600 ms, `cubic-bezier(0.45, 0, 0.15, 1)`. Fade 300 ms, `ease`. | Changes at once |
| Back arrow | The same scroll | The ring fades out, and the arrow line grows from 72% to its full length | Ring 300 ms, `ease`. Line 600 ms, `cubic-bezier(0.45, 0, 0.15, 1)`. | Changes at once |
| Back title and arrow | Scroll back to the top | The same in reverse. The fades take 450 ms. | As above | Changes at once |
| Back arrow | Hover with a mouse, or press | The arrow goes from grey to the main text color. A line in that color also draws itself around the arrow, at the top and in the pill. In the pill, the arrow line gets shorter to fit inside. | Color 450 ms on hover and 100 ms on a press, `ease`. Line 600 ms, `cubic-bezier(0.45, 0, 0.15, 1)`. | Color fades, the ring changes at once |
| Activity day with contributions | Hover with a mouse, or tap | The square becomes a circle at 80% size | About 200 ms, exponential ease with a 50 ms time constant | The square only gets brighter |
| Activity day with contributions | While the pointer stays | Three dots circle the day in the gap around it. After a tap they stop by themselves after 4 seconds. | 2.6 s for one lap, `linear` | No dots |
| Activity days near it | The pointer rests for 90 ms | One soft wave of light crosses up to 3 squares, and does not repeat. A busier day reaches further. | 3.5 squares a second | No wave |
| Activity label | A day opens or closes | Fades and grows from 97%. It moves to the next day at once. | 125 ms, `cubic-bezier(0.23, 1, 0.32, 1)` | Fades, no growth |
| Activity day with no contributions | Hover or tap | None | None | None |
| Activity day | Arrow keys | None. The square lights up and the label shows at once. | None | Same |
| Copy button | Hover with a mouse | The text goes from grey to the main text color | 150 ms, `cubic-bezier(0.23, 1, 0.32, 1)` | Same, no movement |
| Copy button | Press | Shrinks to 97% | 150 ms, `cubic-bezier(0.23, 1, 0.32, 1)` | No shrink |
| Copy button | Address copied | "Copy" fades to "Copied" in the main text color, then back after 2 seconds | 150 ms, `ease-out` | Same, no movement |
| Links to other sites and to the mail app | Click | None. The browser opens a tab or the mail app. | None | None |

The load motion never blocks a click. It does not play again when a visitor comes back from a project page. Load the font early, so the words do not change shape while they fade in.

Hover effects run only with a mouse or trackpad, so a tap never leaves one behind.

Most of these times are longer than the usual 300 ms limit for controls. The owner asked for this: "too fast, I want clean". Nothing waits for them: a click works at once.

Known limit: a page change that is interrupted in its first 300 ms shows one empty frame in the page color. The browser needs it to swap the two changes.

Known limit: halfway through the light and dark switch, text and page are both grey for a moment, so the text is hard to read.

Every effect turns around from where it is when it is interrupted. The Activity squares are drawn on a canvas, which only runs while something moves. All other effects are CSS transitions.
