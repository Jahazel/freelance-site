# Design rules

The owner approved these rules on 2026-12-23. A reason marked *inferred* is the agent's reading, because the owner gave none. The comment under a rule holds the owner's own words.

Full detail for the first design: [brief](docs/design/research/portfolio/brief.md) and [motion spec](docs/design/research/portfolio/motion.md).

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

- **All text is 14 px on a 22 px line. Never use a larger headline. Only names are bold (weight 600): the owner's name, project names, and the email address. Everything else is weight 400.** Set sizes in `rem` or `em`, so text still grows when a visitor enlarges it.
  Why: the owner wants the page to stay minimal and simple. With no bold text at all, everything looked equally important.
  <!-- 2026-12-23: "follow this same text color structure and font size/weight of all iterations"; "fix the overall heiarchy of the website", then the version with bold names -->

## Spacing & layout

- **All text and pictures start on the same left line, on every page.** The Back pill is the only part that moves to the middle.
  Why: *inferred:* one line makes parts of different widths look like one page.
  <!-- 2026-12-23: "left edge" -->
- **Each home page section after the intro starts with a thin line (`#222222`, or `#e4e4e4` in light mode) and a grey label.**
  Why: *inferred:* it separates sections without headings, boxes, or backgrounds.
  <!-- 2026-12-23: "I kind of want it to look similar to this" -->
- **Each project is a row with its name on the left and its date on the right. It opens its own page: a short story, then pictures in one column. Use the browser's normal scrolling, with no snapping and no scroll effects on the pictures.**
  Why: the home page stays simple, and scrolling feels smooth and clean.
  <!-- 2026-12-23: "I like the own page"; "I also like the dates next to the project"; "I like how the scrolling feels. It feels smooth and clean" -->

## Motion

- **The page moves by itself only once, when the site loads. After that, it moves only when the visitor does something.** The load motion never blocks a click, and it does not play again on return from a project.
  Why: *inferred:* the page is for reading.
  <!-- 2026-12-23: "I like the words iteration" -->
- **Movement is slow and soft, and it turns around smoothly when it is interrupted.** Page changes take about 800 ms in total. Parts that move across the page use 600 to 650 ms with `cubic-bezier(0.45, 0, 0.15, 1)`. With reduced motion, nothing moves.
  Why: quick changes felt abrupt, not clean.
  <!-- 2026-12-23: "too fast, I want clean" -->

## Interaction

- **Every text link uses the same hover effect: its grey line leaves to the right.** Never give one link its own effect.
  Why: the owner wants everything on the site to be consistent.
  <!-- 2026-12-23: "I like the handoff one"; "I want to keep everything in this website consistent" -->
- **A ring around an arrow means a button that goes back. A plain arrow means a link to another site.** Both arrows are one drawing, mirrored: a 14.5 px line, a 4 px head, and a 1.1 px stroke. The line gets shorter only to fit inside the ring. In the Back pill, the ring shows only while the visitor points at it.
  Why: the two arrows must look like a pair, but they do different jobs.
  <!-- 2026-12-23: "I want to keep the ring"; "keep the circle animation on the arrow in the pill too when you hover" -->

## Copy

- **Each thought gets its own paragraph, 8 px from the next, and leads to the next one.** Never list facts as separate sentences that all start the same way.
  Why: the reader sees how the parts belong together.
  <!-- 2026-12-23: "I can better read/distinguish the relationship between the text"; "Mine feel like 4 non coherent sentences" -->
- **Sentences are short, and the page says each thing once.** Links sit inside the sentences. Never add a greeting, a slogan, or a second link to the same place.
  Why: the owner removed each of these from the first versions.
  <!-- 2026-12-23: "For the hello and cst line you can remove it"; "You can remove this too: See my work, or email me" -->
- **Never invent testimonials, results, or clients.** Show business numbers or a testimonial only with that client's approval.
  Why: *inferred:* a visitor must be able to trust every claim.
  <!-- 2026-12-22: "Do not invent testimonials, results, or clients." -->
- **Product pictures show the current product, from a test account. Never show real student data.**
  Why: old pictures show a design that no longer exists, and student data is private.
  <!-- 2026-12-23: "there were some changes visually to the website so can you update the img" -->
