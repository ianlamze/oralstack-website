import { readFile, readdir, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const exportRoot = resolve(projectRoot, "out");

// These routes are useful while designing the site, but they contain internal
// catalogs or archived product concepts. Keep their source available locally
// without publishing them in the static production artifact.
for (const relativePath of ["dev", "journey", "compare", "articles", "lead-magnets", "functions"]) {
  await rm(resolve(exportRoot, relativePath), { recursive: true, force: true });
}

// Keep the truth-bounded /tools/ product guide, but do not publish the older
// interactive concept pages beneath it.
const toolsRoot = resolve(exportRoot, "tools");
for (const entry of await readdir(toolsRoot, { withFileTypes: true })) {
  if (entry.isDirectory()) {
    await rm(resolve(toolsRoot, entry.name), { recursive: true, force: true });
  }
}

// Keep this one public contact link native when Cloudflare email decoding
// scripts are unavailable. The rest of the site retains its zone settings.
// https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/
const walkthrough = resolve(exportRoot, "book-a-demo/index.html");
const walkthroughHtml = await readFile(walkthrough, "utf8");
const emailAnchor = /<a\b[^>]*\bdata-walkthrough-email="true"[^>]*>[^<]*<\/a>/g;
if ([...walkthroughHtml.matchAll(emailAnchor)].length !== 1) {
  throw new Error("Expected exactly one walkthrough email fallback in the static export");
}
await writeFile(
  walkthrough,
  walkthroughHtml.replace(emailAnchor, "<!--email_off-->$&<!--/email_off-->"),
);

console.log("export finalized: internal and archived routes excluded");
