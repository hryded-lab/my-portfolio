# How to edit the Log (this file is ignored, files starting with _ never show up)

Each note is one `.md` file in this folder. Save the file and refresh localhost, that's it.

## Add a note
1. Copy any existing file here, rename it (the name doesn't matter, e.g. `hackathons.md`).
2. Edit the top block (between the `---` lines) and the text below it.

## The top block
---
title: hackathons & wins      <- name shown in the sidebar and as the big heading
emoji: 🏆                      <- shown before the title
date: 2026-06-24 18:30         <- YYYY-MM-DD or YYYY-MM-DD HH:mm. Decides the order and the group
pinned: true                   <- optional. true = sits under "Pinned" at the top and opens first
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

Sidebar groups (Pinned / Today / Previous 7 Days / Previous 30 Days / Older) are worked out from `date`.
