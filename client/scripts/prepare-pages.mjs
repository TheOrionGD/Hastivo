import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const env = {
  ...process.env,
  GITHUB_PAGES: "true",
  VITE_BASE_PATH: process.env.VITE_BASE_PATH || "/Hastivo/",
};

execSync("npx vite build", { stdio: "inherit", env });

const outPublic = path.resolve(process.cwd(), ".output", "public");
const indexPath = path.join(outPublic, "index.html");
const shellPath = path.join(outPublic, "_shell.html");

if (!fs.existsSync(indexPath) && fs.existsSync(shellPath)) {
  fs.copyFileSync(shellPath, indexPath);
}

if (!fs.existsSync(indexPath)) {
  throw new Error(`Expected static SPA entry at ${indexPath} or ${shellPath}`);
}

const basePath = env.VITE_BASE_PATH.replace(/\/+$/, "");
const pathSegmentsToKeep =
  basePath && basePath !== "/" ? basePath.split("/").filter(Boolean).length : 0;

const redirect404Html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Hastivo — Redirecting...</title>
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

fs.writeFileSync(path.join(outPublic, "404.html"), redirect404Html, "utf8");
fs.writeFileSync(path.join(outPublic, ".nojekyll"), "", "utf8");
console.log(`[build-pages] Prepared static GitHub Pages bundle in ${outPublic}`);
