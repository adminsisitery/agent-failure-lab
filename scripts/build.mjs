import { copyFile, mkdir, readFile } from 'node:fs/promises';
import { Script } from 'node:vm';

// Only these files belong in the offline demo and on GitHub Pages.
const files = ['index.html', 'styles.css', 'logo.svg', 'engine.js', 'art.js', 'lab.js'];
const root = new URL('../', import.meta.url);
const output = new URL('work/site/', root);
const html = await readFile(new URL('index.html', root), 'utf8');
for (const [, path] of html.matchAll(/<(?:script|link|img)\b[^>]*?\b(?:src|href)=['"]([^'"]+)['"]/gi)) {
  if (!files.includes(path)) throw new Error('Missing from offline bundle: ' + path);
}

await mkdir(output, { recursive: true });
for (const file of files) {
  const source = new URL(file, root);
  const content = await readFile(source, 'utf8');
  if (!content.trim()) throw new Error('Empty site asset: ' + file);
  if (file.endsWith('.js')) new Script(content, { filename: file });
  await copyFile(source, new URL(file, output));
}
console.log('Built ' + files.length + ' static files in work/site/');
