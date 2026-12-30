import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { TERMS } from './src/glossary/terms.ts'
import { GLOSSARY_HEAD, termHead, type Head } from './src/head.ts'

const pages = ['index.html', 'drillmap.html']

const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')

const glossaryPages: Plugin = {
  name: 'glossary-pages',
  apply: 'build',
  generateBundle: {
    order: 'post',
    handler(_, bundle) {
      const home = bundle['index.html']
      if (home?.type !== 'asset') return this.error('There is no built home page to copy.')
      const html = String(home.source)
      const copy = (fileName: string, { title, description }: Head) => {
        const [titleTag, descriptionTag] = [/<title>.*?<\/title>/, /<meta name="description" content=".*?" \/>/]
        if (!titleTag.test(html) || !descriptionTag.test(html)) this.error('The home page has no title or description.')
        const source = html
          .replace(titleTag, () => `<title>${escape(title)}</title>`)
          .replace(descriptionTag, () => `<meta name="description" content="${escape(description)}" />`)
        this.emitFile({ type: 'asset', fileName, source })
      }
      copy('glossary.html', GLOSSARY_HEAD)
      for (const term of TERMS) copy(`glossary/${term.slug}.html`, termHead(term))
    },
  },
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), glossaryPages],
  // The real numbers change every day, so the tests use the ones in the approved screenshots.
  resolve:
    mode === 'test'
      ? { alias: { './github.json': fileURLToPath(new URL('tests/activity.json', import.meta.url)) } }
      : undefined,
  // Each page is its own HTML file, so a shared link shows its title and description.
  build:
    mode === 'test'
      ? { outDir: 'dist-test', rolldownOptions: { input: [...pages, 'tests/worst/index.html'] } }
      : { rolldownOptions: { input: pages } },
}))
