# Waldorf Weekly

A lightweight weekly blog for articulate, evidence-informed posts about the benefits of Waldorf education.

## What Is Included

- A clean static blog site in `dist/`
- Source posts in `content/posts/`
- An editorial guide and citation bank in `content/editorial-guide.md`
- A Saturday publishing workflow in `content/publishing-workflow.md`
- A post scaffold generator: `npm run new-post`

## Preview

Build the site with the bundled runtime available in this workspace:

```bash
/Users/riverjones/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node scripts/build.js
```

Preview it locally:

```bash
/Users/riverjones/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node scripts/serve.js
```

Then open the local address shown in the terminal.

If Node and npm are installed normally on your computer later, `npm run build`, `npm run serve`, and `npm run new-post` will work too.

## Weekly Rhythm

Every Saturday morning, the workflow should:

1. Choose one focused parent-friendly question.
2. Draft a 900-1,200 word post in a calm, educational tone.
3. Include 2-4 credible sources.
4. Avoid overstating claims.
5. Save the post in `content/posts/`.
6. Run `npm run build`.
