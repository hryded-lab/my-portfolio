# How to edit the Log (this file is ignored, files starting with _ never show up)

Each note is one `.md` file in this folder. Save the file and refresh localhost, that's it.

## Add a note
1. Copy any existing file here, rename it (the name doesn't matter, e.g. `hackathons.md`).
2. Edit the top block (between the `---` lines) and the text below it.

## The top block
---
title: hackathons & wins      <- name shown on the tab and as the big heading
emoji: 🏆                      <- shown before the title
order: 4                       <- tab position, lowest first. Notes without one go last
pinned: true                   <- optional. true = tab sits first and opens first
cover: /log/hackathon.jpg      <- optional big picture under the title
---

## The text
Write normal text. Blank line = new paragraph. You can use:
- `# Big heading`, `## Medium heading`, `### Small heading`
- `- item` for bullet lists, `1. item` for numbered lists
- `**bold**`, `*italic*`, `` `code` ``, `[link text](https://example.com)`
- `> a quote`
- `---` on its own line for a divider
- `![caption](/log/photo.jpg)` on its own line for a picture

## Pictures
Put image files in `public/log/` and refer to them as `/log/filename.jpg`.

## Delete a note
Delete its file.

## Stickers
Stickers are set per note in `content/stickers.ts` (note file name without `.md` -> list of stickers). Images live in `public/stickers/`.
