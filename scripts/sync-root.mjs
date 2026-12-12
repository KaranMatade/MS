import fs from "fs";
import path from "path";

const rootDir = process.cwd();
const distDir = path.join(rootDir, "dist");
const distHtml = path.join(distDir, "index.dev.html");
const rootHtml = path.join(rootDir, "index.html");
const distAssets = path.join(distDir, "assets");
const rootAssets = path.join(rootDir, "assets");

if (!fs.existsSync(distHtml)) {
  throw new Error("dist/index.dev.html not found. Run vite build first.");
}

// Both the dist folder and the project root can be served directly.
fs.copyFileSync(distHtml, path.join(distDir, "index.html"));
fs.copyFileSync(distHtml, rootHtml);

// Ensure root assets folder exists and clear previous hashed JS/CSS chunks
fs.mkdirSync(rootAssets, { recursive: true });
for (const file of fs.readdirSync(rootAssets)) {
  if (/-[\w-]{8}\.(?:js|css)$/.test(file)) {
    fs.unlinkSync(path.join(rootAssets, file));
  }
}

// Copy all built assets (images + hashed JS/CSS chunks)
for (const file of fs.readdirSync(distAssets)) {
  fs.copyFileSync(path.join(distAssets, file), path.join(rootAssets, file));
}

console.log("Synced dist/ -> index.html and assets/ cleanly.");
