# hrydaylath.vercel.app

My portfolio. It isn't a scrolling page, it's a desktop: a Windows XP / Frutiger Aero
operating system that boots in the browser, with a BIOS screen, a startup chime,
draggable windows and a taskbar.

I'm Hryday, a second-year manufacturing engineering student at BITS Pilani. Most of
my time goes into startups (I co-founded Kapital Grants), finance, and small tools I
actually ship. A normal portfolio page felt like the wrong container for that, so I
built an OS instead.

**Live:** [hrydaylath.vercel.app](https://hrydaylath.vercel.app)

## What's on the desktop

| App | What it is |
| --- | --- |
| Journal | Who I am, how I think, and a few things I've written |
| My Projects | Everything I've built, with links to the code and live versions |
| Skills | Engineering, programming, design, AI and finance, with how well I know each |
| Experience | My startup, internship, campus roles and education |
| Resume | My one-page resume, readable in the window or as a PDF |
| Contact Me | A form that sends me a message directly |
| Claude | A Claude-style chat app. Ask it anything about me, or read my questionable chat history |
| Spotify | A working music player with six playlists of songs I actually listen to |
| Messages | My DMs with tech founders and billionaires (not real, obviously) |
| read.md | The one-line version of all of this |

There's also Paint, Minesweeper, a command prompt with easter eggs, Notepad, and
Settings with light and dark mode.

On a phone you get a separate phone OS rather than a squashed desktop: a lock screen,
home pages of app icons, and the same content rebuilt for touch.

## How it's built

**One source of truth.** Everything about me lives in `/content` as typed TypeScript.
`lib/profile.ts` turns it into one profile on the server, and that same profile feeds
the windows, the AI assistant, the structured data Google reads, `/llms.txt`, and the
plain-text version at `/profile`. Changing a project updates all of them in one commit.

**Crawlers can still read it.** The desktop renders in the browser, so on its own a
search engine would see an empty page. Underneath it there's a real server-rendered
profile, a `<noscript>` fallback and JSON-LD, so the desktop is the presentation layer
rather than the only layer.

**The assistant is hard to break.** It runs on Groq and only talks about me. The
system prompt refuses attempts to rename me, rewrite my background or reveal its own
instructions. Prompt rules alone weren't enough (it once spelled its prompt out as an
acrostic), so a guard also checks the response stream before anything reaches the
screen.

**Sound effects are generated, not downloaded.** Window open, minimise, errors and the
startup chime are synthesised at runtime with the Web Audio API in `lib/sounds.ts`.
The music in Spotify is real MP3s, compressed to keep the site light.

**Dragging doesn't re-render.** Windows move by writing `transform` straight to the
DOM during a drag and saving the position once on release, so React never re-renders
mid-drag. Resizing works the same way.

## Stack

Next.js (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Groq,
deployed on Vercel.

## Credits

| Asset | Source |
| --- | --- |
| Wallpaper | [grafismasakini.com](https://grafismasakini.com/article/frutiger-aero-and-the-nostalgia-for-early-2000s-digital-aesthetics/en) |
| Desktop icons | [XP icon set](https://www.pinterest.com/pin/897342294504788059/) |
| Paint | [jspaint.app](https://jspaint.app) |
| Minesweeper | After the 1990 Microsoft original |
| Cursor | [Wii cursor set by Stefano Tinaglia](https://www.rw-designer.com/cursor-set/wii-cursor-by-stefano-tinaglia) |

Song rights belong to their artists. They're here as a personal playlist, not for
redistribution.
