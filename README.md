# freelance-site

Jahazel Sanchez's personal site. It shows work, and notes on what Jahazel learns.

Stack: React, TypeScript, Vite, and Tailwind CSS.

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install the packages |
| `npm run dev` | Start the local site with live reload |
| `npm run build` | Check the types and build into `dist/` |
| `npm run preview` | Serve the built site |
| `npm run lint` | Run the linter |
| `npm test` | Build the site and run the browser tests in `tests/` |

## Add a word to the glossary

Add it to `TERMS` in `src/glossary/terms.ts`. The build makes its page at `/glossary/<slug>`, with its own title and description. `wallPicture` names its picture on the glossary, from `src/glossary/WallPicture.tsx`. Without one, the word has an empty frame.
