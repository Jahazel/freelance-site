# Design rules

The owner approved these rules on 2026-12-23, and more on 2026-12-29 and 2026-12-30. A reason marked *inferred* is the agent's reading, because the owner gave none. The comment under a rule holds the owner's own words.

Full detail for the first design: [brief](docs/design/research/portfolio/brief.md) and [motion spec](docs/design/research/portfolio/motion.md). For the glossary, the icons, and the spacing: [brief](docs/design/research/glossary/brief.md) and [motion spec](docs/design/research/glossary/motion.md).

## Color

- **The site has a dark mode on `#0e0e0e` and a light mode on `#fcfcfc`. A first visit is dark. After that, the site keeps the visitor's choice.** Every new part must work in both modes. Both use the same color names, so a part never checks which mode is on.
  Why: the owner chose the dark look for its simplicity, then asked for a light mode too. *Inferred:* dark stays first because it is the look the owner picked.
  <!-- 2026-12-23: "Use the dark mode like the first img. I like the simplicity"; "I want to create a light mode too" -->
- **Main text is white `#ffffff`, or `#111111` in light mode. Section labels, dates, and small details are grey `#7d7d7d`, or `#6f6f6f` in light mode. Text has no third color.**
  Why: *inferred:* two shades show what to read first, without larger or bolder text.
  <!-- 2026-12-23: "follow this same text color structure" -->
- **Sky blue appears only in the Activity squares.** From empty to busiest: `#1b1b1b`, `#14354e`, `#206694`, `#48a8e8`, `#c2e5ff`. In light mode: `#ececec`, `#c2e5ff`, `#7cc4f2`, `#2b86c5`, `#14354e`, because a busy day must stand out from the page. Never use blue for links, buttons, or text. Company logos keep their own colors.
  Why: *inferred:* one place with color stays special on a quiet page.
  <!-- 2026-12-23: "I want the color in sky" -->

## Typography

- **All text is 14 px on a 22 px line. Never use a larger headline. Only names are bold (weight 600): the owner's name, project names, and the email address. Everything else is weight 400.** Set sizes in `rem` or `em`, so text still grows when a visitor enlarges it. One exception: a prompt that the reader can copy is 13 px on a 22 px line, in the monospace font.
  Why: the owner wants the page to stay minimal and simple. With no bold text at all, everything looked equally important.
  <!-- 2026-12-23: "follow this same text color structure and font size/weight of all iterations"; "fix the overall heiarchy of the website", then the version with bold names; 2026-12-29: "Yes", to the exception for prompts -->

## Spacing & layout

- **All text and pictures start on the same left line, on every page.** The Back pill is the only part that moves to the middle. The only exception is a glossary word page.
  Why: *inferred:* one line makes parts of different widths look like one page.
  <!-- 2026-12-23: "left edge" -->
- **A glossary word page is one column in the middle of the page, 672 px wide. The text and the diagram boxes have that width. Only the prompts are wider: up to 960 px, centered on the same column. Each caption is centered below its box.** Inside a box, the diagram keeps its own size, in the middle. In a prompt row, the name, the prompt, and [copy] share one baseline.
  Why: *inferred, approved by the owner:* text and diagrams of different widths look unrelated. The prompts are long, and in 672 px their lines are too short.
  <!-- 2026-12-30: "I dont like how the text looks in position to the diagrams"; "I want it similar like this", with shedsgns.me/radius; "672 iteration is fine"; "I feel like the widths can be wider" and "I like wider 960", about the prompts -->
- **Each home page section after the intro starts with a thin line (`#222222`, or `#e4e4e4` in light mode) and a grey label.**
  Why: *inferred:* it separates sections without headings, boxes, or backgrounds.
  <!-- 2026-12-23: "I kind of want it to look similar to this" -->
- **Each project is a row with its name on the left and its date on the right. It opens its own page: a short story, then pictures in one column. Use the browser's normal scrolling, with no snapping and no scroll effects on the pictures.**
  Why: the home page stays simple, and scrolling feels smooth and clean.
  <!-- 2026-12-23: "I like the own page"; "I also like the dates next to the project"; "I like how the scrolling feels. It feels smooth and clean" -->

- **Every gap between blocks uses the spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, or 96 px. The [brief](docs/design/research/glossary/brief.md#scales) says which value goes where on a phone, a tablet, and a desktop.** The space inside a group is always smaller than the space between groups. Every page has the same left and right edges.
  Why: uneven gaps and edges made the pages look unrelated.
  <!-- 2026-12-29: "define one spacing scale"; "Space inside a group must be smaller than space between groups"; "remove the space, I dont want that" -->
- **Every page with two or more sections, or two or more project pictures, has the section lines at the right edge of the screen: one line for each, and the current one is long and bright.** Below 1024 px they are hidden, because the margin has no room.
  Why: they show where the reader is on the page.
  <!-- 2026-12-29: "Add this sidebar to the main. I like it more"; "add the sidebar when I click drillmap (for each work page)" -->

## Motion

- **The page moves by itself only once, when the site loads. After that, it moves only when the visitor does something.** The load motion never blocks a click, and it does not play again on return from a project.
  Why: *inferred:* the page is for reading.
  <!-- 2026-12-23: "I like the words iteration" -->
- **Movement is slow and soft, and it turns around smoothly when it is interrupted.** Page changes take about 800 ms in total. Parts that move across the page use 600 to 650 ms with `cubic-bezier(0.45, 0, 0.15, 1)`. With reduced motion, nothing moves.
  Why: quick changes felt abrupt, not clean.
  <!-- 2026-12-23: "too fast, I want clean" -->

- **Every page inside the site opens the same way: the name that was clicked glides to the title, the old page fades out, and the content rises.** Back plays it in reverse, without the rise.
  Why: all pages feel like one site.
  <!-- 2026-12-29: "I want it to do the same thing when you click the glossary tab. Then also when you click the word" -->
- **A button that appears or leaves with a page change fades together with that page, never before it.**
  Why: Home was almost fully visible before its page, and that felt abrupt.
  <!-- 2026-12-30: "I dont like how abrupt the home button appears. Make it smooth." -->

## Interaction

- **Every text link uses the same hover effect: its grey line leaves to the right.** Never give one link its own effect.
  Why: the owner wants everything on the site to be consistent.
  <!-- 2026-12-23: "I like the handoff one"; "I want to keep everything in this website consistent" -->
- **Keyboard focus shows a 2 px underline on text links and a 1 px ring on everything else. Both use the text color and appear with no motion.** A glossary word has the underline on its name, and a slider has the ring on its handle.
  Why: *inferred, approved by the owner:* a box around a link touches the words beside it and looks messy.
  <!-- 2026-12-30: "it does the underline on the ones with links and then has the ring for the other ones. Can we do that?", about shedsgns.me; "I approve Mixed" -->
- **Every icon button has the same 1.1 px line and one small size that never changes. It has no circle until the visitor points at it or presses it. Then a circle draws itself around the icon.** A link to another site has only words, with no arrow.
  Why: the same kind of button had three looks, and the site did not feel like one design.
  <!-- 2026-12-29: "I feel like the website isn't coherent"; "remove the circle around it and have it so that when you hover, the circle animation appears"; "remove the arrow where it says visit the site". This replaces the ring rule of 2026-12-23. -->
- **Icon buttons have fixed places. Back is with the title at the left, and moves with it into the pill. Home and the light and dark switch stay at the top right of the screen. Back to top is at the bottom center, on every page except the home page, and shows as soon as the page scrolls.**
  Why: the visitor knows where to look on every page.
  <!-- 2026-12-29: "Do you feel like the icons, locations of icons feel inconsistent?", then "I like this more"; "make the button appear right when the user scrolls" -->
- **Never show two buttons that go to the same place.** Home shows only on a page where Back goes somewhere other than the home page.
  Why: Back already does that job.
  <!-- 2026-12-29: "We don't need the home on the glossary page, since the arrow already takes me back to main page" -->
- **Each word on the glossary has its own small picture. When the visitor points at it, the picture acts out the meaning.** For Deterministic, the top row gives a new result and the bottom row stays the same.
  Why: *inferred, approved by the owner:* the hover teaches something, and does not only decorate.
  <!-- 2026-12-30: "I like run again iteration" -->

## Copy

- **Each thought gets its own paragraph, 8 px from the next, and leads to the next one.** Never list facts as separate sentences that all start the same way.
  Why: the reader sees how the parts belong together.
  <!-- 2026-12-23: "I can better read/distinguish the relationship between the text"; "Mine feel like 4 non coherent sentences" -->
- **Sentences are short, and the page says each thing once.** Links sit inside the sentences. Never add a greeting, a slogan, or a second link to the same place.
  Why: the owner removed each of these from the first versions.
  <!-- 2026-12-23: "For the hello and cst line you can remove it"; "You can remove this too: See my work, or email me" -->
- **The site is the owner's personal site, for work and knowledge. It never sells services or speaks to clients.**
  Why: the owner changed its purpose.
  <!-- 2026-12-28: "this website is now meant for me"; 2026-12-29: "my personal site in general and not one for clients" -->
- **A glossary word starts with its basic, traditional definition in one plain sentence. Short sections with pictures explain it after that.**
  Why: the owner uses it as a refresher, and learns best visually.
  <!-- 2026-12-29: "just give a basic traditional definition"; "Remember that I learn best visually" -->
- **A word page first shows what the word means, with an everyday example. Advice about agents comes after that.**
  Why: *inferred, approved by the owner:* a reader cannot use advice about a word they do not understand yet.
  <!-- 2026-12-30: "I meant how its explained in the whole page" -->
- **Never invent results, numbers, or quotes.** Show another person's words or numbers only with that person's approval.
  Why: *inferred:* a visitor must be able to trust every claim.
  <!-- 2026-12-22: "Do not invent testimonials, results, or clients." -->
- **Product pictures show the current product, from a test account. Never show real student data.**
  Why: old pictures show a design that no longer exists, and student data is private.
  <!-- 2026-12-23: "there were some changes visually to the website so can you update the img" -->
