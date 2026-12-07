import { unified } from "@astrojs/markdown-remark";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import rehypeExternalLinks from "rehype-external-links";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";

export default defineConfig({
  site: "https://torbet.co",
  trailingSlash: "never",
  build: { format: "file", assets: "assets" },

  vite: { plugins: [tailwindcss()] },
  integrations: [sitemap()],

  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [
        [rehypeKatex, { output: "mathml" }],
        [rehypeExternalLinks, { target: "_blank", rel: [] }],
      ],
    }),
    shikiConfig: { theme: "catppuccin-latte" },
  },
});
