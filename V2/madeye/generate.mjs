#!/usr/bin/env node
// Mad Eye image generation for Move with Anjali - V2.
// Run ONLY when the user explicitly asks to generate with Mad Eye.
// The API key is read at runtime from the owner's private .env in Creatives Explorations.
// It is never copied, printed, or written anywhere in this project.

import { createHash } from "node:crypto";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { basename, dirname, extname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const MADEYE_HOME = process.env.MADEYE_HOME || "/Users/chirag.pawar/Desktop/Pocket/Creatives/Creatives Explorations";
const ENV_FILE = join(MADEYE_HOME, ".env");
const CONFIG_FILE = join(MADEYE_HOME, "madeye.config.json");

const usage = `
Generate images with Mad Eye for the V2 website.

  node madeye/generate.mjs --name hero-temple --prompt-file prompts/hero-temple.md [--reference references/ref.jpg] [options]

Required
  --name <slug>          Output name
  --prompt "<text>"      Prompt text            (or)
  --prompt-file <path>   Prompt file, relative to madeye/
Optional
  --reference <path>     Reference image, relative to madeye/ (repeat in order). With references the
                         edits endpoint is used (proven); without, the generations endpoint (unverified).
  --variations <n>       Separate images (default 1)
  --parallel <n>         Concurrent requests, max 8 (default 1)
  --size <WxH>           Default 1536x1024
  --quality <value>      Default high
  --dry-run              Validate everything without calling the API
`;

const fromHere = (p) => (isAbsolute(p) ? p : resolve(HERE, p));
const sha256 = (b) => createHash("sha256").update(b).digest("hex");
const stamp = () => new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
const slugify = (v) => v.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "image";
const mimeFor = (f) => ({ ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp" }[extname(f).toLowerCase()] || "image/png");
const extFor = (m) => (m.includes("webp") ? ".webp" : m.includes("jp") ? ".jpg" : ".png");

function parseArgs(argv) {
  const o = { references: [], variations: 1, parallel: 1, size: "1536x1024", quality: "high", dryRun: false };
  const need = (i, f) => { const v = argv[i + 1]; if (!v || v.startsWith("--")) throw new Error(`${f} requires a value.`); return v; };
  const int = (v, f) => { const n = Number.parseInt(v, 10); if (!Number.isInteger(n) || n < 1) throw new Error(`${f} must be a positive integer.`); return n; };
  for (let i = 0; i < argv.length; i++) {
    const f = argv[i];
    if (f === "--help" || f === "-h") o.help = true;
    else if (f === "--dry-run") o.dryRun = true;
    else if (f === "--name") o.name = need(i++, f);
    else if (f === "--prompt") o.prompt = need(i++, f);
    else if (f === "--prompt-file") o.promptFile = need(i++, f);
    else if (f === "--reference") o.references.push(need(i++, f));
    else if (f === "--variations") o.variations = int(need(i++, f), f);
    else if (f === "--parallel") o.parallel = int(need(i++, f), f);
    else if (f === "--size") o.size = need(i++, f);
    else if (f === "--quality") o.quality = need(i++, f);
    else throw new Error(`Unknown option: ${f}`);
  }
  if (o.parallel > 8) throw new Error("--parallel is capped at 8.");
  return o;
}

async function loadEnv() {
  const env = {};
  const text = await readFile(ENV_FILE, "utf8");
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^['"]|['"]$/g, "");
  }
  for (const [k, v] of Object.entries(process.env)) if (k.startsWith("MADEYE_") && k !== "MADEYE_HOME") env[k] = v;
  return env;
}

let SECRET = "";
function redact(message) {
  let text = String(message);
  if (SECRET) text = text.split(SECRET).join("[redacted]");
  return text.replace(/Bearer\s+\S+/g, "Bearer [redacted]");
}

async function fetchRetry(url, init, retries) {
  let last;
  for (let a = 0; a <= retries; a++) {
    try {
      const r = await fetch(url, init);
      if (r.ok || (![408, 409, 425, 429].includes(r.status) && r.status < 500)) return r;
      last = new Error(`API ${r.status}: ${(await r.text()).slice(0, 400)}`);
    } catch (e) { last = e; }
    if (a < retries) await new Promise((d) => setTimeout(d, 1000 * 2 ** a));
  }
  throw last;
}

function findImage(node) {
  if (!node || typeof node !== "object") return null;
  for (const key of ["b64_json", "base64", "image_base64"]) if (typeof node[key] === "string") return { b64: node[key] };
  if (typeof node.url === "string" && /^https?:|^data:image/.test(node.url)) return { url: node.url };
  for (const v of Array.isArray(node) ? node : Object.values(node)) { const hit = findImage(v); if (hit) return hit; }
  return null;
}

async function readImage(response, retries) {
  if (!response.ok) throw new Error(`API ${response.status}: ${(await response.text()).slice(0, 800)}`);
  const type = response.headers.get("content-type") || "";
  if (type.startsWith("image/")) return { mime: type.split(";")[0], bytes: Buffer.from(await response.arrayBuffer()) };
  const hit = findImage(await response.json());
  if (!hit) throw new Error("No image found in the Mad Eye response.");
  if (hit.b64) return { mime: "image/png", bytes: Buffer.from(hit.b64, "base64") };
  if (hit.url.startsWith("data:image/")) { const [head, data] = hit.url.split(","); return { mime: head.slice(5).split(";")[0], bytes: Buffer.from(data, "base64") }; }
  const r = await fetchRetry(hit.url, {}, retries);
  if (!r.ok) throw new Error(`Image download failed with HTTP ${r.status}.`);
  return { mime: (r.headers.get("content-type") || "image/png").split(";")[0], bytes: Buffer.from(await r.arrayBuffer()) };
}

async function main() {
  const o = parseArgs(process.argv.slice(2));
  if (o.help) return console.log(usage.trim());
  if (!o.name) throw new Error("--name is required.");
  if (!o.prompt && !o.promptFile) throw new Error("--prompt or --prompt-file is required.");

  const prompt = (o.prompt ?? (await readFile(fromHere(o.promptFile), "utf8"))).trim();
  const refs = await Promise.all(o.references.map(async (p) => { const file = fromHere(p); const bytes = await readFile(file); return { file, bytes, mime: mimeFor(file), sha256: sha256(bytes) }; }));

  const env = await loadEnv();
  const cfg = JSON.parse(await readFile(CONFIG_FILE, "utf8"));
  SECRET = env.MADEYE_API_KEY || "";
  const baseUrl = (env.MADEYE_BASE_URL || cfg.baseUrl).replace(/\/$/, "");
  const endpoint = refs.length ? env.MADEYE_IMAGE_ENDPOINT || cfg.imageEndpoint : env.MADEYE_GENERATIONS_ENDPOINT || "/v1/images/generations";
  const model = env.MADEYE_MODEL || cfg.model;
  const userEmail = env.MADEYE_USER_EMAIL || cfg.userEmail;
  const imageField = env.MADEYE_IMAGE_FIELD || cfg.imageField || "image[]";
  const retries = Number.parseInt(env.MADEYE_MAX_RETRIES || "3", 10);
  const apiUrl = new URL(endpoint, `${baseUrl}/`).toString();

  if (!SECRET) throw new Error(`MADEYE_API_KEY is missing from ${ENV_FILE}.`);
  if (!userEmail || !userEmail.endsWith("@pocketfm.com")) throw new Error("Mad Eye requires a @pocketfm.com user email.");

  const kind = refs.length ? "edits" : "generations (unverified)";
  const summary = `${o.name}: ${o.variations} image(s), ${refs.length} reference(s), ${o.size}, ${o.quality}, model ${model}, ${kind} endpoint`;
  if (o.dryRun) return console.log(`Dry run OK - key found (not shown), config loaded.\n  ${summary}\n  prompt: ${prompt.length} characters`);

  const slug = slugify(o.name);
  const outDir = join(HERE, "generated", `${slug}-${stamp()}`);
  await mkdir(outDir, { recursive: true });
  const jobs = Array.from({ length: o.variations }, (_, i) => i + 1);
  let cursor = 0;
  const results = [];
  const worker = async () => {
    while (cursor < jobs.length) {
      const v = jobs[cursor++];
      console.log(`Generating ${slug} v${v}...`);
      let init;
      if (refs.length) {
        const form = new FormData();
        form.append("model", model); form.append("prompt", prompt); form.append("n", "1");
        form.append("size", o.size); form.append("quality", o.quality);
        form.append("metadata", JSON.stringify({ user_email: userEmail }));
        for (const r of refs) form.append(imageField, new Blob([r.bytes], { type: r.mime }), basename(r.file));
        init = { method: "POST", headers: { Authorization: `Bearer ${SECRET}` }, body: form };
      } else {
        init = { method: "POST", headers: { Authorization: `Bearer ${SECRET}`, "Content-Type": "application/json" },
          body: JSON.stringify({ model, prompt, n: 1, size: o.size, quality: o.quality, metadata: { user_email: userEmail } }) };
      }
      const image = await readImage(await fetchRetry(apiUrl, init, retries), retries);
      const file = `${slug}-v${v}${extFor(image.mime)}`;
      await writeFile(join(outDir, file), image.bytes, { flag: "wx" });
      results.push({ variation: v, file, mime: image.mime, sha256: sha256(image.bytes) });
      console.log(`Saved ${file}`);
    }
  };
  await Promise.all(Array.from({ length: Math.min(o.parallel, jobs.length) }, worker));

  const record = {
    provider: "madeye", createdAt: new Date().toISOString(), name: o.name, model, endpoint, userEmail,
    size: o.size, quality: o.quality, prompt,
    references: refs.map((r, i) => ({ order: i + 1, file: relative(HERE, r.file), sha256: r.sha256 })),
    results: results.sort((a, b) => a.variation - b.variation), status: "needs-review",
  };
  await writeFile(join(outDir, "run.json"), `${JSON.stringify(record, null, 2)}\n`, { flag: "wx" });
  console.log(`Done - ${results.length} image(s) in ${relative(process.cwd(), outDir) || outDir}`);
}

main().catch((e) => { console.error(`Error: ${redact(e.message)}`); process.exitCode = 1; });
