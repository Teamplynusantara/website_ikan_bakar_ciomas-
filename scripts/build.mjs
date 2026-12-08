import { readFile, writeFile } from 'node:fs/promises';
import CleanCSS from 'clean-css';
import { minify } from 'terser';

async function buildCss() {
  const source = await readFile('styles.css', 'utf8');
  const result = new CleanCSS({
    level: 2,
    inline: false,
    rebase: false,
  }).minify(source);

  if (result.errors.length) {
    throw new Error(`CSS minify failed: ${result.errors.join('; ')}`);
  }
  if (result.warnings.length) {
    console.warn(`CSS warnings: ${result.warnings.join('; ')}`);
  }

  await writeFile('styles.min.css', result.styles, 'utf8');
  console.log(`styles.css -> styles.min.css (${result.styles.length} bytes)`);
}

async function buildJs() {
  const source = await readFile('app.js', 'utf8');
  const result = await minify(source, {
    compress: { passes: 2 },
    mangle: true,
    format: { comments: false },
  });

  if (!result.code) throw new Error('JS minify produced no output');
  await writeFile('app.min.js', result.code, 'utf8');
  console.log(`app.js -> app.min.js (${result.code.length} bytes)`);
}

await buildCss();
await buildJs();
