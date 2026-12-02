import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const env = {
  ...process.env,
  GITHUB_PAGES: 'true',
  VITE_BASE_PATH: process.env.VITE_BASE_PATH || '/Hastivo/app/',
};

execSync('npx vite build', { stdio: 'inherit', env });

const distDir = path.resolve(process.cwd(), 'dist');
const indexPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexPath)) {
  throw new Error(`Expected build output at ${indexPath}`);
}

const basePath = env.VITE_BASE_PATH.replace(/\/+$/, '');
const pathSegmentsToKeep =
  basePath && basePath !== '/' ? basePath.split('/').filter(Boolean).length : 0;

const redirect404Html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Hastivo App — Redirecting...</title>
    <script type="text/javascript">
      (function () {
        var pathSegmentsToKeep = ${pathSegmentsToKeep};
        var l = window.location;
        l.replace(
          l.protocol + '//' + l.hostname + (l.port ? ':' + l.port : '') +
          l.pathname.split('/').slice(0, 1 + pathSegmentsToKeep).join('/') + '/?/' +
          l.pathname.slice(1).split('/').slice(pathSegmentsToKeep).join('/').replace(/&/g, '~and~') +
          (l.search ? '&' + l.search.slice(1).replace(/&/g, '~and~') : '') +
          l.hash
        );
      })();
    </script>
  </head>
  <body></body>
</html>
`;

fs.writeFileSync(path.join(distDir, '404.html'), redirect404Html, 'utf8');
fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf8');
console.log(`[build-pages] Prepared static GitHub Pages bundle in ${distDir}`);
