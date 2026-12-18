# Move with Anjali - V2

The new version of Anjali Langade's yoga website. Starts as an empty page and is built up from here.

```
V2/
|- index.html        the page (empty starter)
|- assets/           final images used by the site
|- madeye/
|  |- generate.mjs   Mad Eye image generator (key read from Creatives Explorations/.env, never copied)
|  |- prompts/       prompt files
|  |- references/    reference images for a generation
|  '- generated/     Mad Eye output runs (git-ignored)
'- .claude/          preview server config (port 7802)
```

- Preview: `python3 -m http.server 7802` here, then open http://localhost:7802
- Mad Eye (only when told "Generate using Madeye"; key stays in Creatives Explorations/.env, never copied): `node madeye/generate.mjs --name <slug> --prompt-file prompts/<file>.md [--reference references/<img>] --dry-run`, then run again without `--dry-run`.
