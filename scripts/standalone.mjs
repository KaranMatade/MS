// Run with node scripts/standalone.mjs to make a single invitation that opens via file://.
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { build } from "vite";
import react from "@vitejs/plugin-react";

const { output } = await build({
  configFile: false,
  plugins: [react()],
  base: "./",
  build: {
    write: false,
    assetsInlineLimit: Infinity,
    modulePreload: false,
    rollupOptions: {
      input: resolve("index.dev.html"),
      output: { inlineDynamicImports: true }
    }
  }
});

const entry = output.find(file => file.isEntry);
const css = output.filter(file => file.fileName.endsWith(".css")).map(file => file.source).join("\n");
const template = output.find(file => file.fileName === "index.dev.html").source;
let html = template
  .replace(/<link\b[^>]*rel="stylesheet"[^>]*>/g, "")
  .replace(/<script type="module"[^>]*src="[^"]+"[^>]*><\/script>/, "")
  .replace("</head>", () => `<style>${css}</style></head>`)
  .replace("</body>", () => `<script type="module">${entry.code.replace(/<\/script/gi, "<\\/script")}</script></body>`);

// Vite bundles imported assets. References to public/ in JSX, CSS and metadata
// are otherwise left as relative URLs and must travel with an offline copy.
const types = {
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp",
  avif: "image/avif", svg: "image/svg+xml", woff2: "font/woff2", mp3: "audio/mpeg"
};
const assetUrl = /(?<=["'(`])(?:\.{0,2}\/)?assets\/[\w./-]+\.(?:jpe?g|png|webp|avif|svg|woff2|mp3)\b/g;
const replacements = new Map();
for (const url of new Set(html.match(assetUrl))) {
  const relative = url.slice(url.indexOf("assets/"));
  const contents = await readFile(resolve("public", relative));
  const type = types[url.split(".").at(-1)];
  replacements.set(url, `data:${type};base64,${contents.toString("base64")}`);
}
html = html.replace(assetUrl, url => replacements.get(url));
const credits = await readFile("public/assets/credits.txt", "utf8");
html = html.replace("</html>", () => `<!--\n${credits}\n-->\n</html>`);
await writeFile("Miraj-Shahnaz.html", html);
console.log("Created Miraj-Shahnaz.html");
