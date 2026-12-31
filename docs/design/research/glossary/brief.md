# Design brief: glossary

Tracking ticket: [#21](https://github.com/Jahazel/freelance-site/issues/21)

## Job

The owner forgot what a word means and wants a quick refresher: the meaning, a picture, and how to use the word in a prompt.

This changes the site's purpose. On 2026-12-28 the owner said: "this website is now meant for me", a place for "information about what i have done/learned", "Where I want to show my knowledge". The site used to speak to small business owners first.

The glossary is for important words, and words people use in the age of AI. They do not have to be software terms. The owner on 2026-12-28: "to remember important words/words that are used in this age of ai".

## Style reference

- [emilkowal.ski](https://emilkowal.ski/), "Agents with Taste": a calm, narrow reading page with examples inside the text. Leave out its large headings, because `DESIGN.md` keeps all text at 14 px.
- [shedsgns.me/taste](https://shedsgns.me/taste): the scroll lines, a column of short lines at the left edge (ours is at the right edge). The line for the current place is long and strong, and the lines near it fade. Use white and grey, because blue belongs to Activity.

## One term

1. Name, and the month the owner learned it
2. Meaning: one very short sentence
3. Picture: a simple line drawing with a caption
4. In a prompt: an example that uses the word
5. What it asks for: the same prompt in plain words

## Flow map

| From | User action | To |
| --- | --- | --- |
| Home page | Opens Glossary | The glossary, at the top |
| A saved link | Opens it | The glossary, at the top or at one term |
| Home page | Scrolls | The line of the section being read is long and bright |
| Glossary | Opens a word | The word's own page, at the top |
| Word | Clicks Back | The glossary, where the owner left it |
| Word | Clicks Home | The home page, where the owner left it |
| Home page | Opens a project | The project's page, at the top |
| Glossary, word, or project | Clicks Back to top | The top of the same page |
| Any page | Clicks the moon | The same page, in the other mode |
| Glossary | Clicks Back | The home page, where the owner left it |
| Any page | The browser's Back or forward | The same pages, with the same motion |

Every path has its motion in [motion.md](motion.md).

## States

| State | When it happens | What it must show |
| --- | --- | --- |
| Default | The page opens | The title, one sentence, then the terms |
| Dark and light | The visitor's choice | Both work, pictures included |
| Tablet and phone | Below 1024 px wide | No section lines, because the margin has no room. The reference hides them on small screens too. |
| Reduced motion | The device asks for less motion | The lines change at once, with no glide. Pages change at once. |
| Empty | There are no words | "No words yet." |

## Data cases

- 3 real terms today, about 10 to 15 at launch, and 50 or more later.
- A long name, such as "Single source of truth".
- A term with no picture or no prompt yet.

## Content rules

- Write each term in the style of the [AI Coding Dictionary](https://www.aihero.dev/ai-coding-dictionary) (owner, 2026-12-29). Start with a short definition, then why it matters, then "Avoid" (the word people confuse it with), then "Usage" (a two-line conversation). Copy the style, never the sentences. Keep our pictures and the plain explanation of each prompt.
- Use the owner's own words. Only the meanings of Deterministic, Entropy, and Software rot are the owner's. All other prototype text and dates are samples.
- The site is public. Keep private notes in the wiki.

## Out of scope

- A timeline of everything learned, and longer notes. Dates on each term leave room for a timeline.
- An editor on the site. Terms live in a file in the repo.

## Open questions

1. Answered: the intro and Contact have new words for a personal site.
2. Answered: only Deterministic at launch.
3. Does the glossary need search once it has many terms?

## Rounds

This is the history of the choices, oldest first. A later line replaces an earlier one. The prototype had only the final version. It was deleted when the site got its last screen (#25). It stays in the git history, at `4a3f96b`.

- **Round 1, rejected 2026-12-28:** Long page, Fold, One at a time. The owner said "I dont like these options. Keep going." and gave no reason. All three used the same boxed block for a term, so round 2 changes the term itself.
- **Scroll lines:** the owner wants them on the home page ("This was meant for the main page"), not in the glossary. They need a page that scrolls.
- **Round 2:** Essay, Pictures, Prompts. On 2026-12-29 the owner asked for "different iterations of the pictures iteration".
- **Round 3, all led by pictures:** Wall (the round 2 version), Beside, Unfold, Strip. They differ in where the words go: in a card on top, beside the picture, in a row that opens below it, or under one large picture. Wall won.
- **One term first:** the owner wants only Deterministic for now, defined "in terms how of its used in the new ai space", with context from the wiki and the "Determinism in software" lesson, and said "I learn best visually".
- **One term, card:** the owner approved the words ("Yes this is fine") but not the look ("I dont like how this page looks when you click on deterministic").
- **One term, own page:** Article, Pinned, Glance, inspired by [shedsgns.me/radius](https://shedsgns.me/radius): grey section headings, dashed picture frames with captions, pictures you can play with, and one line per section at the right edge. Left out: its colors, because color belongs to Activity, and its smaller caption text, because all text is 14 px. Article centers its column like the reference, so it leaves the site's shared left line. The numbers in the pictures are examples, not real data.
- **Prompts:** Beside, Stacked, Line by line, inspired by [aiforui.dev/prompts](https://www.aiforui.dev/prompts), "in the style that we already have in place". Three prompts for a word instead of one. Beside keeps the reference's shape. The other two move the meaning under the prompt, or under each sentence. The owner likes the Beside shape but not its look ("I like the beside one, but I dont like how the design looks").
- **Prompts, round 2:** Typed, Open, Numbered, Choose. All keep the words on the left and the prompt on the right, and use the full 820 px page width instead of the 540 px column. Typed copies the reference most closely. The typewriter font is new to the site and would need a rule in `DESIGN.md`.
- **Prompts, round 3:** the owner asked for "different iterations based off of the typed iteration". Typed stays as version 1. Framed uses the dashed frame of the pictures. Marked highlights the glossary word. Reply adds an example of what the agent does (sample text). Table drops the block and saves space. Table won.
- **Scroll lines, matched to the reference 2026-12-28:** the owner said "something about it is off". The first version followed the scroll exactly, with 24 lines up to 44 px long. The reference has 16 lines, up to 32 px, 10 px apart, and each change glides for 420 ms (length) and 360 ms (brightness). Nothing in it can be clicked.
- **Scroll lines, side:** on 2026-12-29 the owner asked to "move this scrolling animation to the right instead". They sit 24 px from the right edge and grow to the left.
- **Home page, round 1:** the owner does not want the terms listed there ("I dont want the words to appear there"). Three places for one link: in the intro, its own section, in the margin.
- **Spacing:** with today's spacing the home page barely scrolls on a desktop screen, so the lines have nothing to show. The prototype has a roomier version (144 px above each section) to compare. The owner removed it on 2026-12-29: "remove the space, I dont want that". The home page keeps today's spacing, so the lines at the right edge show only when the window is shorter than the page.

- **Prompts approved 2026-12-29:** "Yeah this is good."
- **Launch words and definition, 2026-12-29:** only Deterministic ("We can just keep it with just deterministic"). The definition is the traditional one, in the owner's wiki words ("just give a basic traditional definition"). The AI meaning stays in the sections below it.
- **Worst-case test 2026-12-29:** the toolbar has Demo, Worst case, Empty, and 60 words (now in `tests/worst/terms.ts`). Fixed: long links pushed prompts and Copy off a phone screen, enlarged text squeezed the table, the table's middle line moved between rows, wall marks shrank to dots on a phone, long names were cut, every tile showed the same picture, and an empty glossary or a word without prompts had no proper state. A long meaning stops after five lines on the wall. Copy selects the prompt when the browser blocks it. Still open: a name over about 30 letters is cut at 320 px wide, and the order and search for many words.
- **Whole screen finished 2026-12-29:** page changes, phone fixes (larger tap areas for the slider, picker, switch, and Copy), and [motion.md](motion.md). Glossary and tiles are now real links, so they can open in a new tab. The owner approved the final prototype later the same day: "I like this more. Whats the next step in playbook".
- **Way home from a word, 2026-12-29:** the owner said the word page "looks fine" and asked for "a thing that takes you back to main page". Three places: in the title, beside Back, at the end of the page. In the title won ("create iterations for in the title iteration"). Going home returns to the same place on the main page.
- **Title, round 2:** Path (the round 9 version), Links (no arrow, each step is a link), Split (Home after a thin line), Tabs (like the tabs on [shedsgns.me/infinity](https://shedsgns.me/infinity)). Split won: "I like the split iteration" (2026-12-29).
- **Home icon, 2026-12-29:** the owner wants an icon for Home, "based on icons already used in the website". The owner did not pick one, but asked for every icon to be consistent. The agent then joined House and Ring into one icon that works like Back.
- **Home icon, place:** the owner asked for the icon "on the right", like [shedsgns.me/overconsumption](https://shedsgns.me/overconsumption). Three places: at the right edge and into the pill on scroll, at the right edge with its own pill, and in the title (Split). The owner's screenshots all show the icon in the title, so the next round keeps it there.
- **One icon style, 2026-12-29:** "make sure every icon/arrow used is like consistent in the site". Every line icon is 1.1 px with square ends. Back, Home, and Back to top share one behavior: a ring at the top of the page, no ring in a pill, and a ring that draws itself on hover. The checks and crosses in the pictures had thicker, round lines, and now use 1.1 px too. This changes the ring rule in `DESIGN.md`: every arrow and the house has a ring, not only Back. Profile logos keep their own shapes.
- **One system, 2026-12-29:** the owner said "I feel like the website isn't coherent", with four screenshots: the glossary title, the word title, the word title in the pill, and Back to top. The same kind of button had three looks, and only the word page had Home. Four systems, each with one rule for all four places: Rings (always small, in a ring), Bare (no ring until hover), Buttons (always a 40 px circle), Bar (always inside one pill). In all four, the icons keep their size on scroll, and every page inside the site has Back and its name. Rings and Bar keep Back to top in the title. Rings won: "Ok keep rings and make sure whole website follow this". Home shows only where Back goes somewhere else, so only on a word. The owner: "We don't need the home on the glossary page, since the arrow already takes me back to main page". The prototype now has the DrillMap page too, with the same title and no Home. The main page has no such buttons. Its moon already is a ring, and the "Visit the site" arrow stayed plain at first, because it opens another site. The owner then sent a picture of it: "I found somewhere were it doenst match the entire design system". Now every arrow has the ring, and its direction says where it goes: left is back, up is the top, right is another site. The "Visit the site" arrow stays hidden until hover: "I want the arrow to not appear until after you hover", with [shedsgns.me](https://shedsgns.me/) as the example. Its arrows fade in and slide 3 px the way they point. Ours keeps the ring. The next line changes when the ring shows.
- **Circle only on hover, 2026-12-29:** "For all icons, remove the circle around it and have it so that when you hover, the circle animation appears". No arrow or house has a circle at rest. On hover, or while pressed, the circle draws itself. At first the icon shrank to fit in it. The owner then asked: "Can we keep the arrow the same size (smaller one)". Now the arrows and the house always have the small size.
- **Place of Home, round 2, 2026-12-29:** the owner asked for "a couple of iterations of where this should be placed? One of them should be on the right". Beside (after the name and a thin line), Right (at the right edge, then it glides into the pill), Left (before Back), On scroll (only in the pill). Right won: "I like the home button on the right" (2026-12-29).
- **Place of Back to top, 2026-12-29:** the owner asked for "different iterations of the 'going back to top' button", one of them at the bottom like [shedsgns.me/infinity](https://shedsgns.me/infinity). In the title (the version before), Bottom (floats at the bottom centre), Corner (floats at the bottom right, under the section lines), End of page (a line with words after the content). All use the same icon. Bottom won: "I like the bottom iteration, but make the button appear right when the user scrolls" (2026-12-29). It shows on every page inside the site as soon as the page leaves the top.
- **Back to top, 2026-12-29:** the owner asked for "some kind of back to the top button", with the buttons at the bottom of shedsgns.me/infinity as the example. There, the first button goes home and the up arrow joins it after a scroll. Ours has only the up arrow, because Home is in the title.

- **Section lines on the main page, 2026-12-29:** the owner sent a picture of the word page's lines: "Add this sidebar to the main. I like it more". They replace the 16 scroll lines there: one line each for Work, Notes, Activity, and Contact.
- **"Visit the site", 2026-12-29:** the owner removed its arrow: "remove the arrow where it says visit the site". This replaces the hover arrow above. The link has only its words and the site's grey line.
- **Home icon, round 2, 2026-12-29:** "give me iterations of the home icon because I dont like this one". Door, Solid, Roof (over a floor line), Soft (one line, round corners), Start (a Back arrow that stops at a wall). "Create more iterations based off of soft and remove previous ones but soft iteration". Round 3: Soft, Round (every corner round), Tall, Door (one line for a door), Open (a gap in the floor for a door), Eaves (the roof hangs over the walls). Eaves won: "Lets keep eaves iteration" (2026-12-29).
- **Light and dark switch, 2026-12-29:** the owner wants it "on the top right of screen where like the scrolling animation is", to "stay there with the scrollbar regardless of where you click". It is fixed at the top right on every page, and its right edge is the right edge of the section lines. Below 1024 px the page scrolls under it, so it gets a round background after a scroll, and long titles stop before it. Its light version is not full any more ("I dont want the cicle to be completely full"): both modes show the same thin moon, on opposite sides.
- **Section lines on work pages, 2026-12-29:** "add the sidebar when I click drillmap (for each work page)". One line for each picture of the project. A project with one picture has no lines.
- **Spacing and hierarchy audit, 2026-12-29:** the owner asked for one spacing scale and one type scale, with values for phone, tablet, and desktop. Both are below, and the spacing values live in `src/index.css`. The word page now has the same left and right edges as every other page, instead of a column in the middle with wider prompts.
- **Places of the icons, 2026-12-29:** the owner asked if "the icons, locations of icons feel inconsistent". They did: the house was on the edge of the content and moved into the title on scroll, while the moon stayed at the edge of the screen, and the moon was larger and had no circle on hover. Now each side has one job. Left, with the title: only Back and the name. Top right of the screen: Home (only on a word) and the moon, which never move. Bottom: Back to top. The moon has the size and the hover circle of the other icons. This replaces the place of Home above. The owner also approved the new word page: "Add changes to the new word page iteration I like it".
- **Words for a personal site, 2026-12-29:** "this has just become my personal site in general and not one for clients. fixs wordings". The owner approved the words: "Yeah this is fine."

| Where | Before | After |
| --- | --- | --- |
| First line | I’m Jahazel Sanchez, a web developer for small businesses. | I’m Jahazel Sanchez, a web developer. |
| Second line | I studied computer science at Pomona College, graduated in 2025, and now fix websites, build new ones, and make custom web apps. | I studied computer science at Pomona College and graduated in 2025. Now I build web apps and write down what I learn. |
| Contact | Tell me what is wrong with your site, or what you want to build. | Ask me about anything on this site. |
| Description for search engines (`src/head.ts`, `index.html`) | I’m Jahazel Sanchez, a web developer for small businesses. | The personal site of Jahazel Sanchez, a web developer: work, and notes on what I learn. |

## Scales

Every gap between blocks is 4, 8, 12, 16, 24, 32, 48, 64, or 96 px. Offsets inside the title pill and icons follow the drawing of the icon, not this scale.

| Name | For | Phone | Tablet, from 640 px | Desktop, from 1024 px |
| --- | --- | --- | --- | --- |
| tight | A name and its description | 4 | 4 | 4 |
| near | Two paragraphs | 8 | 8 | 8 |
| label | A label and its content, a picture and its caption | 12 | 12 | 12 |
| part | Text and its picture, two columns | 16 | 24 | 24 |
| inset | Inside a dashed frame | 16 | 24 | 32 |
| group | Above a line, a title block and the content below it | 24 | 32 | 32 |
| section | Two sections, two project pictures | 48 | 64 | 64 |
| side | The side margin | 24 | 32 | 32 |
| page | Above the title | 64 | 96 | 96 |
| end | Below the last part, on pages with Back to top | 96 | 96 | 96 |

| Text | Phone, tablet, and desktop |
| --- | --- |
| Names and titles | 14 px on 22 px, weight 600 |
| All other text | 14 px on 22 px, weight 400 |
| Prompts | 13 px on 22 px, monospace |

The type sizes do not change with the width, because `DESIGN.md` keeps all text at 14 px with no larger headline.

## Sections

In build order. Fill a row when the owner approves the section.

| Section | Picked variant | Axis | User's reason |
| --- | --- | --- | --- |
| 1. Page layout | Wall | Where the words go: in a card on top of a wall of pictures | None given. "Lets just keep the wall iteration" (2026-12-29) |
| 2. One term | Article | How the pictures and words share the page: one narrow column | None given. "I like the article iteration" (2026-12-29) |
| 2b. Prompts | Table | Side by side, with lines instead of blocks | None given. "I like table iteration" (2026-12-29). Then "just fix the hierarchy": the name comes first in bold, then when to use it in white, then what it asks in grey |
| 2c. Width of the prompts | Wider 960 | Width: the prompts are 960 px wide, centered on the 672 px column | "I feel like the widths can be wider", then "I like wider 960" (2026-12-30) |
| 3. Section lines | One line for each section, at the right edge, on the main page, the word page, and every work page | Sixteen lines that follow the scroll, or one line for each section | "Add this sidebar to the main. I like it more", with a picture of the word page's lines (2026-12-29) |
| 4. Way in from the home page | Own section, "Notes" | Place: in a sentence, as a section, or outside the column | "I like its own section, but change the description." Then "I like notes" for its name. Its description is "Useful words, explained simply.", part of "Ok I like this" (2026-12-29). It must describe the glossary, not the owner: "no not related to me". |
| 5. Title and buttons | Small icons with a circle only on hover, and Home beside the moon at the top right of the screen | One rule for every arrow and the house: one small size, and a circle that draws itself on hover | "I feel like the website isn't coherent", then "Ok keep rings and make sure whole website follow this", then "remove the circle around it and have it so that when you hover, the circle animation appears" (2026-12-29) |

- **Deterministic page, round 2** ([#31](https://github.com/Jahazel/freelance-site/issues/31)): the owner does not like how the whole page explains the word. The new order is what it is, that it can still be wrong, why it matters with agents, and when to use it. A new first picture asks a calculator and an AI model the same question again and again. Its answers are examples. The picture of the rule in capitals goes away. The definition and the prompts stay. The prototype was deleted when the site got its last screen (#35). It stays in the git history, at `a231e6f`.
- **Home fade:** "I dont like how abrupt the home button appears. Make it smooth." On the live site, Home is 92% visible about 0.2 seconds after it starts, while the new page is still hidden. In the prototype, it fades in with the new page (450 ms after a 320 ms delay) and out with the old one (320 ms).
- **Deterministic page, text and pictures, 2026-12-30:** the owner likes the page ("I like it") but not "how the text looks in position to the diagrams". Rejected: Column, Beside, and Open, because they moved the pictures ("just the text"). Passed over: Middle, Centered, and Split. The owner then sent a screenshot of [shedsgns.me/radius](https://shedsgns.me/radius): "I want it similar like this". One column follows it, in the middle of the page, with text and picture boxes of the same width and a centered caption. It was 540 px wide first. The owner: "You can make it wider". Now it is 672 px, the narrowest width where the prompts fit beside their explanations again. The owner keeps that version and asked for one more, with the original 820 px boxes and prompts. There, the text is 820 px wide too. 672 px won: "672 iteration is fine". It needs an exception to the rule that every page starts on the same left line.
- **Hover on a word in the glossary:** the owner asked for iterations that "keep the same vibe as the current site". Line (a line draws itself around the picture, like the circle around the icons), Closer (the picture grows by 6% and the meaning brightens), Run again (the top row gets a new result, and the bottom row stays the same). Today, the picture fades to 70%. The owner asked for "iterations of run again": Run again (the version above), Both rows (both rows empty, then fill in from the left), Keeps going (a new result every 1.8 seconds until the mouse leaves), Follow (the mark under the mouse changes, and the one below it never does). The owner then asked for "more example words just to see what it looks like". The prototype has five: Context window, Entropy, Idempotent, Single source of truth, and Software rot. Each has its own picture and a hover that shows its meaning. They are examples, not words for the live site. Run again won: "I like run again iteration". It fits only Deterministic, so each new word needs its own picture and hover.
- **Checks of the whole prototype, 2026-12-30:** every hover and page change was interrupted at two moments, with no jump. Checked in Chrome and Safari's engine, at 320, 390, and 1440 px. Fixed: the parts of two example pictures turned back one by one, and now they turn back at once. Not tested on a real phone.
- **Final prototype approved, motion included, 2026-12-30:** "Yes I approve".
- **Width of the prompts, 2026-12-30:** four versions beside the live 672 px: Wide 820, Wider 960, To the right 900 (only the right side grows), and Stacked 672 (the prompt below its explanation). Wider 960 won. The explanation keeps its width, so the prompt gets the new space. On a smaller screen the table stops at the side margin, and from 1024 px also 24 px before the section lines. A phone does not change. The owner also asked to "make sure the copy text are all lined up": the name, the prompt, and [copy] share one baseline in Chrome and Safari. In Chrome, the prompt and [copy] stood 1 px higher before. It needs an exception to the rule that the text, the diagrams, and the prompts have one width. The prototype was deleted when the site got this width (#40). It stays in the git history, at `0810dcc`. Approved the same day, with the exception: "Yes this is fine."
