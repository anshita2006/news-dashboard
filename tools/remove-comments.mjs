import fs from 'fs/promises';
import path from 'path';
import fg from 'fast-glob';
import stripJs from 'strip-comments';
import stripCss from 'strip-css-comments';

const root = process.cwd();
const targets = [
  'frontend/src/**/*.{js,jsx,ts,tsx,css,html}',
  'frontend/public/**/*.{html,css}',
  'backend/**/*.{js,ts}',
];
const ignore = ['**/node_modules/**', '**/build/**', '**/dist/**', '**/*.min.*'];

function removeJsxComments(code) {
  return code.replace(/{\s*\/\*[\s\S]*?\*\/\s*}/g, '');
}
function removeHtmlComments(html) {
  return html.replace(/<!--[\s\S]*?-->/g, '');
}

async function processFile(file) {
  const ext = path.extname(file).toLowerCase();
  const orig = await fs.readFile(file, 'utf8');
  let out = orig;
  try {
    if (ext === '.css') {
      out = stripCss(orig, { preserve: false });
    } else if (ext === '.html') {
      out = removeHtmlComments(orig);
    } else if (ext === '.js' || ext === '.jsx' || ext === '.ts' || ext === '.tsx') {
      out = removeJsxComments(orig);
      out = stripJs(out, { preserve: false });
    }
    if (out !== orig) await fs.writeFile(file, out, 'utf8');
  } catch (e) {
    console.error(`Failed to strip comments in ${file}:`, e.message);
  }
}

async function main() {
  const files = await fg(targets, { ignore, dot: false, cwd: root });
  console.log(`Processing ${files.length} files...`);
  await Promise.all(files.map((f) => processFile(path.join(root, f))));
  console.log('Done.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
