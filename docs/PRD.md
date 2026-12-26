# Product spec: Design patterns, animated

**Owner:** Babak Tourani
**Last updated:** 26 December 2026
**Status:** Agreed direction. Lesson designs are reviewed one at a time.

This says what we're building and why. [PLAN.md](PLAN.md) says what's done and what comes next.

## 1. Summary

A free website that teaches 12 software design patterns through short interactive animations and games. Each lesson shows real code without the pattern, puts it through ordinary change requests until something breaks, then makes the same changes with the pattern in place.

## 2. The problem

Most explanations of design patterns show the finished structure and name its parts. They rarely show what the code was like before, what went wrong, or whether the pattern was worth the extra code. People end up knowing the names without knowing when to use them.

## 3. Goals

1. **Show the benefit of every pattern.** This matters more than anything else here. Each lesson must answer:
   - What does the code look like without the pattern?
   - What's wrong with it, and what happens when it has to change?
   - What gets better with the pattern?
2. **Make learning fun,** through games that come from the subject itself.
3. **Work for every level,** from beginners to experienced developers.
4. **Be honest.** Say when a pattern isn't worth it and what it doesn't fix.

### Not goals

- Making money. There are no plans to charge, show adverts or sell anything.
- Covering all 23 patterns from the "Gang of Four" book.
- Accounts, a server or a database.
- Daily streaks, countdown timers or public leaderboards. They reward speed over understanding.
- Video files. The lessons are interactive pages.

## 4. Who it's for

| Audience | What they need |
|---|---|
| **Beginners** | Plain words, hints, no time pressure, one idea at a time |
| **Working developers** | Recognisable problems, code in their own language, clear advice on when to use a pattern |
| **Experienced developers** | A way to skip to the challenge, honest trade-offs, notes on shorter versions in each language |
| **Teachers** | Free classroom use, and links to individual lessons |

## 5. The patterns

Each lesson prepares for the next. There are three levels of four.

| # | Pattern | Group in the book | What goes wrong without it |
|---|---|---|---|
| **Level 1** | **Swapping behaviour** | | |
| 1 | Observer | Behavioural | One failure stops everyone else being told |
| 2 | Strategy | Behavioural | An `if` ladder where one edit breaks another case |
| 3 | State | Behavioural | Flags pile up until impossible combinations happen |
| 4 | Factory Method | Creational | Every place that creates an object must change |
| **Level 2** | **Wrapping things** | | |
| 5 | Adapter | Structural | A supplier changes its API and the whole app feels it |
| 6 | Facade | Structural | Every caller repeats the same fiddly steps |
| 7 | Decorator | Structural | A new class for every mix of extras |
| 8 | Proxy | Structural | Caching and access checks leak into every caller |
| **Level 3** | **Building bigger things** | | |
| 9 | Command | Behavioural | Undo is very hard to add later |
| 10 | Composite | Structural | Single items and groups need separate code everywhere |
| 11 | Builder | Creational | A long list of arguments, two of them swapped |
| 12 | Singleton | Creational | Two copies of something that should be shared |

**Why this order**
- Strategy introduces the idea most of the others rely on: putting the part that changes behind a common shape.
- State looks like Strategy in code, so they're taught side by side. Factory Method then answers who decides which object to create.
- The four wrappers are often confused, so telling them apart is the lesson of Level 2.
- Composite builds on Command, since a macro is a group of commands. Builder can then assemble Composite's trees.
- Singleton comes last as a twist: using the pattern is often what causes the trouble.

**Related patterns**
- Abstract Factory is a "next step" inside Factory Method.
- Iterator may become a short bonus, because JavaScript and Python have it built in.
- Template Method and Chain of Responsibility are first in line if the list grows.

## 6. What the site must do

### 6.1 Home page

- List all 12 patterns by level, each with an icon and one line on the problem it solves.
- Let people choose the language for examples, and remember it.
- Filter by the book's three groups: Creational, Structural, Behavioural.
- Show the stars won for each pattern.
- Say "Coming soon" on patterns that aren't ready.
- Lock nothing. Any ready lesson can be opened at any time.

### 6.2 Lessons

Every lesson has the same five chapters:

1. **The use case:** the obvious code, working.
2. **What goes wrong:** two ordinary change requests arrive, and something breaks.
3. **With the pattern:** the same feature, restructured.
4. **Same changes again:** the identical two requests.
5. **Try it:** a live sandbox that switches between both versions.

And these rules:

- One physical metaphor per pattern, which people can recognise without knowing the pattern.
- Code sits beside the animation, and the lines being run or edited light up in step with it.
- Playback can be paused at any moment, scrubbed and jumped by chapter. It stops at the end of each chapter so people can read.
- People can also step through, forwards and back, one highlighted piece of code at a time. Each step shows the lines together with what they did. Stepping asks "Predict the break" just as playing does.
- Below the animation: a side-by-side comparison, when to use the pattern, when to leave it out, what to watch for, and a note on the chosen language.

### 6.3 Languages

- JavaScript, TypeScript and Python at launch, as three separate choices.
- More can be added later without redesigning lessons.
- Every example must run, and must do what the animation says it does. Tests enforce this.

### 6.4 Games

| Game | What the player does | When |
|---|---|---|
| **Predict the break** | The animation stops just before the failure and asks what will happen | Every lesson |
| **Survive the change requests** | Requests keep arriving, and the player chooses to patch or refactor | Every lesson |
| **Name that pattern** | Picks the pattern that fits a messy situation, or "none needed" | Once four or five lessons exist |
| **Boss level** | Fixes one codebase that needs two or three patterns together | End of each level |
| **Fix it** | Puts shuffled lines of code in order | Later |

**Survive the change requests** is the core game. Its rules:

- Effort is the lines changed plus the things that must be re-tested. Lower is better.
- Counts must be honest. They come from the lesson's own JavaScript example.
- Each pattern has two jobs. In one, the pattern pays off. In the other, leaving it out is the better choice.
- Nothing is random. The same choices always give the same result.
- At the end, players see their run beside "patching every time" and "refactoring first".
- Hints and costs are available, but hidden until asked for.

### 6.5 Rewards

- Three stars per pattern: finish the lesson, predict the break, survive the change requests.
- Winning all three brings the pattern's icon to life on the home page.
- Progress is saved in the visitor's browser only, and can be cleared.

## 7. Look and words

- Flat, bold colour, with code beside the animation. Babak approved this style from the first sample.
- The page turns red only when something breaks. Yellow marks what's running. Pink marks what had to be edited.
- Fonts: Familjen Grotesk, and JetBrains Mono for code.
- Plain, short sentences in British English.

## 8. Quality

- **Phones:** every page works at 360px wide, with a layout designed for narrow screens and no sideways scrolling.
- **Accessibility:** works by keyboard, has visible focus and text for screen readers, and turns motion off when the visitor asks for reduced motion.
- **Privacy:** no accounts, no tracking, no personal data collected by the site.
- **Simplicity:** plain HTML, CSS and JavaScript. No framework, bundler or server.
- **Finding it:** each pattern has its own page, title and description, for search and link previews.

## 9. Hosting

- Public repo called `design-patterns`, on Babak's personal GitHub account.
- Served as a static site by GitHub Pages.
- Tests run on every change. A failing example stops the site from being published.
- If the project ever becomes a business, move it to another host, because GitHub Pages isn't meant for that.

## 10. Licence

A custom licence, in [LICENSE.md](../LICENSE.md). The intention is that anyone can learn from this for free, and nobody can make money from it.

- **Free:** personal learning, teaching students, sharing exact copies.
- **Needs Babak's written permission:** any commercial use, staff training by a company or other organisation, and sharing changed versions.
- **Exception:** the short code examples in the lessons are free for any use, including paid work.

## 11. How we'll know it works

The site doesn't track visitors, so these are checked by people:

- Someone new to a pattern can say what goes wrong without it after one lesson.
- Players can explain why the second job in each game was better without the pattern.
- Experienced developers don't find the "without" code unfair or unrealistic.
- Babak has played and approved every lesson before the next one starts.

## 12. Open questions

| Question | Who decides |
|---|---|
| Is the Observer game fun, and is the difficulty right? | Babak, after playing it |
| Should the site go public before all 12 are ready? Unfinished patterns already say "Coming soon". | Babak |
| Should people contact Babak by email as well as through his GitHub profile? | Babak |
| Which language comes after Python? | Babak, later |
