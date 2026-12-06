// Run only after a successful build. Cross-platform replacement of docs by dist.
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
if (!fs.existsSync(path.join(dist, 'index.html')))
  throw new Error('Build first: dist/index.html is missing.');
fs.rmSync(path.join(root, 'docs'), { recursive: true, force: true });
fs.cpSync(dist, path.join(root, 'docs'), { recursive: true });
console.log('Copied the complete dist build to docs.');
