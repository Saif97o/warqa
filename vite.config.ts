import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
const repo = process.env.GITHUB_REPOSITORY?.split("/")[1];
export default defineConfig({
  plugins: [
    react(),
    {
      name: "pages-meta",
      apply: "build",
      transformIndexHtml(html) {
        const owner = process.env.GITHUB_REPOSITORY_OWNER;
        const url =
          repo && owner
            ? "https://" +
              owner.toLowerCase() +
              ".github.io/" +
              (repo.endsWith(".github.io") ? "" : repo + "/")
            : "https://saif97o.github.io/warqa/";
        return html
          .replaceAll("https://saif97o.github.io/warqa/", url)
          .replace(
            "<head>",
            `<head><meta http-equiv="Content-Security-Policy" content="default-src 'self';img-src 'self' data: blob:;style-src 'self' 'unsafe-inline';connect-src 'none';object-src 'none';base-uri 'none';form-action 'none'">`,
          );
      },
    },
  ],
  base: repo ? (repo.endsWith(".github.io") ? "/" : "/" + repo + "/") : "./",
  build: { assetsInlineLimit: 0 },
});
