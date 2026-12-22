# Portfolio

Static site built with [Astro](https://astro.build).

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # type check, then output in dist/
```

- **Projects:** one Markdown file each in `src/content/projects/`. Every `## Heading` becomes a section of the page.
- **Résumé:** put the public version at `public/resume.pdf`; the links to it then appear.
- **Experience chart:** `src/components/Experience.astro`.
- **Colours, light and dark:** `src/styles/global.css`.
