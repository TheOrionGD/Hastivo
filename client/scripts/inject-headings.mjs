import fs from 'fs';
import path from 'path';

function getFiles(dir) {
  let res = [];
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, item.name);
    if (item.isDirectory()) {
      if (!['node_modules', '.git', 'dist', '.output', '.wrangler'].includes(item.name)) {
        res = res.concat(getFiles(full));
      }
    } else if (/\.(jsx?|tsx?)$/.test(item.name)) {
      res.push(full);
    }
  }
  return res;
}

const pages = getFiles('p:/Hastivo/client/src/pages');
let enhancedHeadings = 0;

for (const p of pages) {
  let content = fs.readFileSync(p, 'utf8');
  let original = content;

  if (content.includes('<h1') && !content.includes('AnimatedHeading')) {
    const importStmt = 'import { AnimatedHeading } from "@/components/common/AnimatedHeading";\n';
    content = importStmt + content;
    content = content.replace(/<h1(\s|>)/g, '<AnimatedHeading as="h1"$1');
    content = content.replace(/<\/h1>/g, '</AnimatedHeading>');
    enhancedHeadings++;
  }

  if (content !== original) {
    fs.writeFileSync(p, content, 'utf8');
  }
}
console.log('Injected AnimatedHeading into ' + enhancedHeadings + ' pages.');
