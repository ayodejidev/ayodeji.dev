import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { externalLinksPlugin } from './src/lib/external-links.mjs';
import usesCategories, { usesListSemantics } from './src/lib/uses-categories.mjs';

export default defineConfig({
  site: 'https://ayodeji.dev',
  output: 'static',
  trailingSlash: 'never',
  redirects: { '/about': '/#about' },
  integrations: [
    {
      name: 'content-markdown',
      hooks: {
        'astro:config:setup': ({ config }) => {
          config.markdown.processor.options.mdastPlugins.push(usesCategories);
          config.markdown.processor.options.hastPlugins.push(externalLinksPlugin(config.site), usesListSemantics);
        },
      },
    },
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname;
        return path !== '/404' && path !== '/about' && !path.startsWith('/blog/tags/') && !path.startsWith('/markdown/') && !path.startsWith('/raw/') && !path.startsWith('/content-media/');
      },
    }),
  ],
});
