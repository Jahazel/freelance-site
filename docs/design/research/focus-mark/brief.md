# Design brief: focus mark

Tracking ticket: #42

## Job
A visitor who presses Tab sees which link or button Enter will open. The mark must be clear and must look like part of the site.

The owner asked for a cleaner look, like shedsgns.me. That site has no box around a focused link: the link's underline becomes 2 px thick, in the strong text color.

## Flow map
| From | User action | To |
| --- | --- | --- |
| Any page | Tab or Shift+Tab | The mark moves to the next or previous element at once, with no motion |
| A marked link | Enter | The page opens, and its title takes focus without a mark |
| Any page | Mouse click | No mark on links and buttons |

## States
| State | When it happens | What it must show |
| --- | --- | --- |
| Text link | Home, contact, project pages | The mark on the link text |
| Icon button | Back, Home, theme switch, Back to top | The mark on the round icon |
| Text button | Copy, Ask again, Fix the bug | The mark on the word that shows |
| Glossary tile | Glossary | The mark on the tile or its name |
| Activity squares | Home | The mark on the whole group, also after Escape closes the day label |
| Slider | Word page | The mark on the handle |

## Data cases
A link that wraps to two lines, a long email address, and both color modes.

## Out of scope
Hover and press effects, and the order of the Tab stops. They stay as they are.

## Open questions
None.

## Sections
| Section | Picked variant | Axis | User's reason |
| --- | --- | --- | --- |
| Focus mark | Mixed | Underline on text links, ring on everything else | "on the website that I showed you, it does the underline on the ones with links and then has the ring for the other ones" |

## How the mark looks
| Element | Mark |
| --- | --- |
| Text link | Its underline becomes 2 px thick, in the text color, on every line it wraps to |
| Glossary tile | The same underline, on the name |
| Button, icon, activity squares | A 1 px ring in the text color, and grey text becomes the text color |
| Slider | The handle takes the text color and gets the ring |

The mark uses the text color, because color is only for the Activity squares. The reference site uses pink for many rings.

## Motion
None. The mark appears and leaves at once, because a visitor can press Tab many times in a row. So the prototype has no switch for reduced motion, and there is no motion spec.

## History
- **Versions, 2026-12-30:** Underline (all marks are lines, and icons show their hover circle), Ring (a thin grey line around everything), Highlight (text and background swap colors), and Now (the 2 px box). The owner asked for a mix of Underline and Ring.
- **Mixed approved, 2026-12-30:** "I approve Mixed, go ahead".
- **Checks:** 182 Tab stops with worst-case text in Chromium and WebKit, at 320, 390, 768, and 1440 px. Each showed a mark, none was cut off, and nothing scrolled sideways. Not tested on a real phone or in Firefox.
- **Prototype deleted:** the site got this mark (#44). The prototype stays in the git history, at `a811510`.
