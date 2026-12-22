import { defineConfig } from 'astro/config';

// If the repository is not named <user>.github.io, add base: '/<repository>'.
export default defineConfig({
  site: 'https://tizmax.github.io',
});
