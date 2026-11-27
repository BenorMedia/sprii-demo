// Bundles src/ into dist/sprii-demo.min.js (CSS and HTML are inlined as strings).
import { build, transform } from "esbuild";
import { readFile, stat } from "node:fs/promises";

const cssText = {
  name: "css-text",
  setup(b) {
    b.onLoad({ filter: /\.css$/ }, async (a) => {
      const { code } = await transform(await readFile(a.path, "utf8"), { loader: "css", minify: true });
      return { contents: code, loader: "text" };
    });
    b.onLoad({ filter: /\.html$/ }, async (a) => {
      // collapse whitespace between tags; keeps text nodes intact
      const html = (await readFile(a.path, "utf8")).replace(/>\s+</g, "><").replace(/\n\s*/g, " ").trim();
      return { contents: html, loader: "text" };
    });
  }
};

await build({
  entryPoints: ["src/main.js"],
  outfile: "dist/sprii-demo.min.js",
  bundle: true,
  minify: true,
  format: "iife",
  target: ["es2019"],
  legalComments: "none",
  plugins: [cssText]
});
console.log("dist/sprii-demo.min.js", (await stat("dist/sprii-demo.min.js")).size, "bytes");
