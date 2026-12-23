---
title: side quests
emoji: 🗺️
order: 6
---

things i picked up because they looked interesting. none of them were part of a plan.

## my own pcb

![the pcb i designed](/log/pcb.png "right")

recently i designed my own pcb: a small four-key macropad, which i named "the thing" right on the board.

it runs on a xiao rp2040, a tiny microcontroller board that does all the thinking. below it sit four mechanical key switches, and around it are four sk6812 mini rgb leds, two on each side.

in the layout, the red traces run on the front of the board and the blue ones on the back. most of the work was the routing: getting every switch and led wired to the right pin without two traces crossing on the same side.

it's a completely different kind of building from software: you can't just undo a mistake once it's printed.

## 3d printing

i've also gotten into 3d printing. i printed a case for my pcb, so the board i designed now sits in something i made too. it's its own kind of design problem: the case has to fit the board exactly, and still leave room for everything that plugs into it.

## small builds

and then there are the tools i build because i want them to exist:
- **compass:** a command centre for college, with an ai agent that reads all my trackers and messages me on telegram
- **dayforge:** i send tasks to telegram by voice through the day, and get a time-blocked schedule back at midnight
- **lawsaathi:** an indian legal rights assistant, built as a claude skill, that explains the law in plain language
- **darkroom:** a real-time ascii camera that runs in the browser, controlled with hand gestures

most of them started as a weekend idea.
