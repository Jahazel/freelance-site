# Design brief: portfolio

Tracking ticket: [#1](https://github.com/Jahazel/freelance-site/issues/1)

## Job

A small business owner got an email from Jahazel and wants to know: is this a real person who can do good work, and how do I reply? The page must answer both in under a minute, usually on a phone.

## Style reference

[shedsgns.me](https://shedsgns.me/) in its dark mode first and later with its light and dark switch, and [emilkowal.ski](https://emilkowal.ski/). The owner chose both for their simplicity. They are a direction, not a source to copy.

- **Color, dark mode:** the first visit is dark, on `#0e0e0e`. White is for text people read. Grey `#7d7d7d` is for section labels and small details. The owner asked for this structure from shedsgns.me. Sky blue is the only accent, and only in the Activity squares: `#1b1b1b` for an empty day, then `#14354e`, `#206694`, `#48a8e8`, `#c2e5ff`.
- **Color, light mode:** the page is `#fcfcfc`, text is `#111111`, and grey is `#6f6f6f`. The squares run the other way, from `#ececec` through `#c2e5ff`, `#7cc4f2`, and `#2b86c5` to `#14354e`, because pale blue disappears on a light page.
- **Type:** 14 px text on a 22 px line. Only names are bold: Jahazel Sanchez, project names, and the email address. Everything else has regular weight.
- **Simplicity:** one text size, no large headline, no decoration. This ruled out the first round of Intro versions (a light page, a table of facts, and a large headline with a moving word).

- **Keep:** one narrow column, quiet greys, short sentences, links inside the text. A thin line and a grey label start each section.
- **Change:** in the activity grid, three dots circle the day instead of a full ring, one soft wave crosses the nearest days, and empty days do not react.
- **Change:** link underlines are lighter than on the reference, so people can see them. On hover, the line leaves to the right. Beside "Visit the site" it comes back as an arrow. The reference draws a white line instead. The project page starts with a short story, and its back button is the project name.
- **Change:** the light and dark switch is a moon in a ring that grows from thin to full, beside the intro. The reference shows a half circle at the top right of the page.
- **Arrows:** one drawing, used both ways. A ring means a button on this site (Back). A plain arrow means a link that opens another site.
- **Leave out:** the collage, the writing list, the top row with a greeting and clock, and the tabs and dock on the reference's work page.
- **Own work:** our own words and a free font. The reference uses a paid font.

## Flow map

| From | User action | To |
| --- | --- | --- |
| Email from Jahazel, on a phone | Taps the site link | Intro, at the top of the page |
| Search, or a link from X (Twitter), GitHub, or LinkedIn | Taps the link | Intro, at the top of the page |
| Intro | Scrolls | Work, Activity, Contact |
| Intro | Taps Pomona College | pomona.edu, in a new tab |
| Intro | Taps X (Twitter), GitHub, or LinkedIn | That profile, in a new tab |
| Intro | Taps the moon | Stays on the page. The whole site changes between dark and light. |
| Work | Taps a project title | That project's own page, at the top |
| Project page | Taps the project name or its arrow, at the top or in the pill | Back to the home page, at the same scroll position, with focus on that project |
| Project page | Taps "Visit the site" | drillmap.xyz, in a new tab |
| Activity | Points at, or taps, a day with contributions | Stays on the page. A label shows the number and the date. |
| Contact | Taps the email address | Their mail app, with the address filled in |
| Contact | Taps Copy | Stays on the page. The button confirms the copy. |

## States

| State | When it happens | What it must show |
| --- | --- | --- |
| Loading | The site opens | The intro appears word by word, then the other sections, then the Activity colors. Links work from the first moment. |
| Default | After that | All four sections |
| Dark mode | The first visit, or the visitor's last choice | The dark colors, and a thin moon at the right edge of the intro |
| Light mode | The visitor taps the moon | The light colors on every page, and a full moon. The next visit opens in light mode, with no dark flash. |
| Choice not saved | The browser blocks storage | The switch still works, until the page closes |
| Project page, at the top | A project opens | The ringed arrow and the name on the left line, the date on the right, the story, the site link, then the pictures |
| Project page, scrolled | The visitor scrolls more than 40 px | The name and the arrow in a pill at the top middle. The ring is gone until the visitor points at the pill. |
| Picture loading | Slow phone connection | A quiet box at the picture's final size, so nothing jumps |
| Picture failed | The image cannot load | The same box with the picture's description. The site link still works. |
| Day being read | The visitor points at, taps, or reaches a day with the arrow keys | A label such as "187 on Nov 11". With a pointer, a day with no contributions does nothing. The arrow keys still read it, for people who use a screen reader. |
| Copied | The visitor taps Copy | "Copied" for about two seconds, also announced to screen readers |
| Copy failed | The browser blocks copying | The address becomes selected, so the visitor can copy it by hand |
| Reduced motion | The device asks for less motion | The same page with no movement |
| Keyboard focus | The visitor presses Tab | A clear outline on each link and button |

## Data cases

- One project now, with four pictures. The Work section must also hold two or three projects later without a redesign.
- A long project name is cut with "…" beside the back arrow. The Work list always shows the full name. A two-letter name must also look right.
- A project with no pictures yet shows only its story and its link.
- A phone turned sideways, with a notch, keeps the text clear of the notch.
- The first line of the intro wraps on a phone, and never runs under the light and dark switch.
- Activity shows 53 weeks, or the last 26 on a phone. The total always matches the squares on screen. It must also hold a year with one contribution.
- A long email address must fit on a 320 px phone.
- Zero to three profile links. A missing profile leaves no gap.
- Text enlarged to 200% by the browser. On a phone, the date then moves below the project name, so the name keeps its room.

## Content rules

- Do not invent testimonials, results, or clients.
- No DrillMap business numbers or testimonial without the partner's approval.
- Use only DrillMap pictures from a test account, never a real student's data. The current pictures are from 2026-12-25. The home page comes from drillmap.xyz. The other three come from a local copy of DrillMap with made-up accounts. Each has a computer version and a phone version.
- The Activity numbers come from the owner's public GitHub calendar. The site holds a copy from 2026-12-23, in `src/activity/github.json`. The live site needs a way to refresh them.
- The intro says the owner studied computer science at Pomona College and graduated in 2025. The owner gave these facts on 2026-12-23.
- The Pomona College link has a graduation cap in the college's blue, `#0057b8`, because the college seal is a blur at 14 px.
- Use an owner's words. No technology list, prices, or promised results.
- Speak to small businesses in general, not one industry.

## Components

No library. The site has links, one copy button, a back button, and pictures. None is hard to build by hand. The browser's own View Transitions feature moves the title between the two pages. Browsers without it change the page with a fade only.

The project page needs its own web address, so a visitor can share it and the browser's Back button works. Each project page is its own HTML file, such as `drillmap.html` for `/drillmap`, so a shared link shows its title and description.

## Out of scope

- Other past sites (Chi-Spark, Chè & Café, Erwei, OP Law). The owner chose DrillMap only for now.
- Contact form and booking link. Email is enough, and the site has no backend.
- Blog, prices, logo, and visitor tracking. The page should ship soon.

## Open questions

These do not block the design. The site uses marked placeholders.

1. Which contact email address?
2. Which domain name?
3. Which host?

## Sections

In build order.

| Section | Picked variant | Axis | User's reason |
| --- | --- | --- | --- |
| Whole page | Weight | Hierarchy: names are bold, so people can scan the page. Nothing else changes size or place. | "fix the overall heiarchy of the website", then worked on from the version with bold names. |
| 1. Intro | Sentences, with the Story text | Structure: short sentences with small icons before the profile links. Replaces Nameplate. | "I kind of want it to look similar to this", with a picture of the shedsgns.me intro and contact sections. Then "For the hello and cst line you can remove it". Then removed the line with the work and email links, so the email address is only in Contact. Later the services section (Columns) moved into this text: "Maybe lets combine this with the intro but very subtle/short". The text is three thoughts that lead to each other, all in one color: who, school to now, and links. "Mine feel like 4 non coherent sentences", then "I like story". |
| 1a. Light and dark switch | Right edge, with the Phases icon | Place: the first line of the intro, in line with the project dates. Icon: a thin moon in a ring grows to a full one. It is only on the home page, but project pages follow the choice. | "I want to create a light mode too", then "I like the right edge iteration", then "I like phases". |
| 2. Work | Own page | Structure: a text list with the date on the right. Each project opens its own page. Replaces Left edge, the large picture on the home page. The shared left line stays. | "I like the own page", and "I also like the dates next to the project". |
| 2a. Project page | Scrolling pictures | Structure: the story, then large picture cards in one column, with the browser's normal scrolling. Replaces Frames. | "I like how the scrolling feels. It feels smooth and clean", then "Yes this is fine". |
| 2b. Back button | Title that becomes a pill, with the Ring arrow | Position and shape: the project name is the button. It starts on the left line, and becomes a pill in the middle on scroll. The arrow matches the link arrow, and the ring fades as the pill forms. | "keeping it like the title iteration, but as you scroll it turns to the pull", then "I want to keep the ring". |
| 3. Activity | Orbit, in sky blue | Hover effect: the day becomes a circle with three dots around it, after one soft wave. The grid, one total, and a Less to More guide are all that show before that. | "it looks more simple", "I was thinking more minimal and simple", then "I like the orbit one", with no effect on days with 0 contributions. Then "I want the color in sky". |
| 4. Contact | Sentences | Structure: two short sentences with the email link and a quiet Copy button | Same message as the Intro. |
| Page load | Words, with the filling year | Entrance: the intro arrives word by word, the rest fades in, then the Activity squares fill with color. | "I like the words iteration", with "the github activity animation from the light up iteration". |
| All links | Handoff | Hover effect: the line leaves to the right, and becomes an arrow beside a link that opens a project's own site | "I wanted you experiment with it (don't copy the orignal website) while keeping it minimal and clean", then "I like the handoff one". |
