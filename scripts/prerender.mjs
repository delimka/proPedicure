import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const dist = resolve("dist");
const ssrDir = resolve("dist-ssr");
const template = await readFile(join(dist, "index.html"), "utf8");

const { render, prerenderPaths, loadServices } = await import(
  pathToFileURL(join(ssrDir, "entry-server.js")).href
);

const services = await loadServices();

const servicesScript = services
  ? `<script>window.__SERVICES__=${JSON.stringify(services).replace(/</g, "\\u003c")}</script>`
  : "";

// fetch the main fonts with the html so text is not drawn first in a fallback font
const assets = await readdir(join(dist, "assets"));
const fontPreloads = (lang) =>
  ["manrope", "cormorant-garamond"]
    .map((family) => `${family}-${lang === "ru" ? "cyrillic" : "latin"}-wght-normal-`)
    .map((prefix) => assets.find((name) => name.startsWith(prefix) && name.endsWith(".woff2")))
    .filter(Boolean)
    .map(
      (file) =>
        `<link rel="preload" href="/assets/${file}" as="font" type="font/woff2" crossorigin />`,
    )
    .join("\n    ");

function page(head, html, lang) {
  return template
    .replace('<html lang="et">', `<html lang="${lang}">`)
    .replace("<!--app-head-->", () => `${fontPreloads(lang)}\n    ${head}\n    ${servicesScript}`)
    .replace("<!--app-html-->", () => html);
}

for (const url of prerenderPaths()) {
  const { html, head, lang } = await render(url, services);
  const file = join(dist, url, "index.html");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, page(head, html, lang));
  console.log(`prerendered ${url}`);
}

// shell for pages that are not prerendered (login, admin, 404): noindex until the app takes over
const shell = await render("/404", services);
await writeFile(join(dist, "app.html"), page(shell.head, "", "et"));
await rm(ssrDir, { recursive: true, force: true });
