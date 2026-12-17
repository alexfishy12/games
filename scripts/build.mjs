// Builds the site for Cloudflare Pages into dist/.
// Pages refuses files over 25 MiB, so any .wasm that big is stored brotli-compressed
// as <name>.wasm.br; functions/ serves it back under its original name.
import { brotliCompressSync, constants } from "node:zlib";
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const out = join(root, "dist");
const skip = new Set([".git", ".gitattributes", ".gitignore", "dist", "functions", "scripts", "README.md"]);
const LIMIT = 25 * 1024 * 1024;

rmSync(out, { recursive: true, force: true });

function copy(dir) {
  for (const name of readdirSync(dir)) {
    const src = join(dir, name);
    if (dir === root && skip.has(name)) continue;
    const dest = join(out, relative(root, src));
    if (statSync(src).isDirectory()) {
      copy(src);
      continue;
    }
    mkdirSync(join(dest, ".."), { recursive: true });
    const size = statSync(src).size;
    if (size <= LIMIT) {
      cpSync(src, dest);
    } else if (name.endsWith(".wasm")) {
      const data = readFileSync(src);
      const br = brotliCompressSync(data, {
        params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_SIZE_HINT]: data.length },
      });
      writeFileSync(dest + ".br", br);
      console.log(`compressed ${relative(root, src)}: ${(size / 2 ** 20).toFixed(1)} MiB -> ${(br.length / 2 ** 20).toFixed(1)} MiB`);
    } else {
      throw new Error(`${relative(root, src)} is over 25 MiB and isn't a .wasm file`);
    }
  }
}

copy(root);
console.log("built dist/");
