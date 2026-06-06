import fs from 'fs';
import path from 'path';

const distDir = './dist';
const assetsDir = path.join(distDir, 'assets');

try {
  // Read built index.html
  let html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

  // Find JS and CSS files in assets
  const files = fs.readdirSync(assetsDir);
  const jsFile = files.find(f => f.endsWith('.js'));
  const cssFile = files.find(f => f.endsWith('.css'));

  if (!jsFile || !cssFile) {
    throw new Error('Built assets not found in dist/assets');
  }

  console.log(`Inlining CSS: ${cssFile}`);
  console.log(`Inlining JS: ${jsFile}`);

  const cssContent = fs.readFileSync(path.join(assetsDir, cssFile), 'utf8');
  const jsContent = fs.readFileSync(path.join(assetsDir, jsFile), 'utf8');

  // Replace link tag with style tag
  const linkRegex = /<link rel="stylesheet"[^>]*href="[^"]*"[^>]*>/;
  html = html.replace(linkRegex, () => `<style>${cssContent}</style>`);

  // Replace script tag with inlined script module
  const scriptRegex = /<script type="module"[^>]*src="[^"]*"[^>]*><\/script>/;
  html = html.replace(scriptRegex, () => `<script type="module">${jsContent}</script>`);

  // Save the inlined file
  const outputPath = path.join(distDir, 'index.html');
  fs.writeFileSync(outputPath, html, 'utf8');
  console.log(`Successfully generated inlined HTML at: ${outputPath}`);

} catch (err) {
  console.error('Inlining failed:', err.message);
  process.exit(1);
}
