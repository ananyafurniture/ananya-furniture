// Builds the website into dist/: every .html file in the project root, the
// legal/ pages, and the bundled login and booking script.
import { cp, mkdir, readdir, rm } from "node:fs/promises";
import { build } from "esbuild";

await rm("dist", { recursive: true, force: true });
await mkdir("dist");
for (const file of await readdir(".")) {
  if (file.endsWith(".html")) await cp(file, `dist/${file}`);
}
await cp("legal", "dist/legal", { recursive: true });
await build({
  entryPoints: ["src/account.js"],
  outfile: "dist/account.js",
  bundle: true,
  minify: true,
  format: "iife",
  target: "es2020",
});
