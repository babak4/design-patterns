# CLAUDE.md

Interactive, animated lessons on design patterns. Public, free and educational. See `README.md` for commands, layout and how to add a pattern or language. This project is unrelated to the other folders beside it.

## What matters most

Every lesson must show **why the pattern is worth it**: what the code looks like without it, what goes wrong, and what gets better with it. The same change requests go through both versions.

## Decisions already made

- **Audience:** everyone. Beginners get hints and no timers. Experienced developers can skip straight to the challenge. Nothing is locked.
- **Patterns, in teaching order:** Observer, Strategy, State, Factory Method | Adapter, Facade, Decorator, Proxy | Command, Composite, Builder, Singleton. Each prepares for the next.
  - Abstract Factory goes inside Factory Method as a next step. Iterator may become a short bonus. Template Method and Chain of Responsibility are next if the list grows.
  - Singleton is a twist lesson: using the pattern is often what causes the trouble.
- **Languages:** JavaScript, TypeScript and Python, with more later. Keep lessons free of language-specific logic outside `code` and `note`.
- **Lesson chapters:** The use case, What goes wrong, With the pattern, Same changes again, Try it. Playback stops at the end of each chapter.
- **Stars:** finish the lesson, predict the break, survive the change requests. All three bring the pattern's icon to life on the home page.
- **Games:** two jobs per pattern. In one the pattern pays off, in the other leaving it out is right.
- **Left out on purpose:** daily streaks, countdowns, public leaderboards, accounts. Progress stays in the browser.
- **Licence:** a custom one, in `LICENSE.md`. Free to learn from and teach with. No commercial use, company staff training or shared changes without written permission from Babak. The short code examples in the lessons are free for any use.
  - Don't call it open source or Creative Commons. Creative Commons doesn't allow the extra staff training condition.
  - Don't change the terms without asking Babak. If they change, update `LICENSE.md`, the README and the notice at the bottom of the site together.
  - Don't copy in outside text, artwork or code unless its licence allows this use.
- **Hosting:** GitHub Pages from a public repo called `design-patterns` on Babak's personal account.

## Status and next steps

`docs/PLAN.md` holds the status of every step, the proposed design for each pattern and the checklist for calling one done. `docs/PRD.md` holds the requirements. Read both before starting work, and update the plan in the same commit as the work.

Show Babak the design of each pattern and wait for his approval before building it.

## How the code works

- **Plain scripts, not ES modules.** The Claude preview runs in a sandboxed frame where module scripts may not load. All files share one scope, so load order matters: see `tools/pages.mjs`.
- **Animations are pure functions of time.** `frame(t)` returns a state object and `draw(S)` paints it. No timers or tweens inside a lesson. The sandbox uses the same `draw`.
- **Code examples carry tags after `§`.** `+x` shows a line only when `x` is on, `-x` only when it is off, and any other word is a name that a cue can highlight.
- **Every stage has a wide and a narrow layout**, chosen in `build(svg, narrow)`.
- **Game numbers come from the examples.** Effort is lines changed plus things to re-test. If a lesson's code changes, recheck the counts in `games/`.
- `index.html` and `<pattern>/index.html` are generated. Edit `tools/pages.mjs`, not those files.

## Look

Flat, bold colour with code beside the animation. The page turns red only when something breaks. Yellow marks what is running, pink marks what you had to edit. Fonts: Familjen Grotesk and JetBrains Mono. Motion is off when the visitor asks for reduced motion.

## Words

Plain, short sentences in British English. Be honest about trade-offs: say when a pattern isn't worth it, and what it doesn't fix.
