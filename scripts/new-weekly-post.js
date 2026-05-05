const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const postsDir = path.join(root, "content", "posts");

function nextSaturday(from = new Date()) {
  const date = new Date(from);
  date.setHours(12, 0, 0, 0);
  const day = date.getDay();
  const distance = (6 - day + 7) % 7 || 7;
  date.setDate(date.getDate() + distance);
  return date;
}

function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

const title = process.argv.slice(2).join(" ") || "Untitled Waldorf Topic";
const date = isoDate(nextSaturday());
const slug = slugify(title);
const file = path.join(postsDir, `${date}-${slug}.md`);

if (fs.existsSync(file)) {
  console.error(`Post already exists: ${file}`);
  process.exit(1);
}

const content = `---
title: "${title}"
date: "${date}"
summary: "A clear one-sentence summary for parents and educators."
tags: ["waldorf", "child development"]
---

# ${title}

Opening: name a real question parents ask.

## The Waldorf Idea

Explain the practice plainly.

## What Research Helps Us See

Connect the practice to credible evidence. Keep the claims balanced.

## What This Looks Like For Children

Make the idea concrete with classroom or home examples.

## A Balanced Takeaway

End with one useful insight.

## Sources

- Add source 1
- Add source 2
`;

fs.writeFileSync(file, content);
console.log(`Created ${file}`);
