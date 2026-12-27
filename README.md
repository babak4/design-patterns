# Design patterns, animated

Interactive lessons on 12 design patterns. Each one shows the code without the pattern, puts it through ordinary change requests until something breaks, then makes the same changes with the pattern in place. Examples come in JavaScript, TypeScript and Python.

**Free for learning and classroom teaching. No commercial use, company training or changed copies without written permission.** See [Licence](#licence).

It's a static site: HTML, CSS and JavaScript, with no framework, bundler or server.

## Run it

```bash
make install   # only needed for the tests
make start     # http://localhost:5180 (uses Python's built-in web server)
make test      # needs Node 22+ and Python 3
```

Run `make` to see every target. Use `make start PORT=8000` if port 5180 is busy. The npm commands (`npm install`, `npm start`, `npm test`) still work.

## Where things are

| Path | What it holds |
|---|---|
| `js/catalog.js` | The 12 patterns: order, levels, icons, and which are ready |
| `patterns/` | One lesson per file: animation, captions, code examples, comparison |
| `games/` | "Survive the change requests" for each pattern |
| `js/engine.js` | Languages, code panel, player, "Predict the break" |
| `js/rules.js` | Game rules, with no page code |
| `js/game.js`, `js/progress.js`, `js/app.js` | Game screen, stars, page layout |
| `tools/pages.mjs` | Writes `index.html` and one page per pattern |
| `tools/share.html`, `share/` | Draws the preview images for shared links, and holds them |
| `docs/` | The product spec (`PRD.md`) and the implementation plan (`PLAN.md`) |
| `tests/` | Runs every code example in every language, and checks the games can be won and lost as intended |

## Add a pattern

1. Write `patterns/<id>.js`, using `patterns/strategy.js` as a guide. Add `quiz` for "Predict the break". The step buttons come from `cues` and `caps`. If a chapter clears the stage as it ends, do it in the last 0.6 seconds, so the step before shows the whole picture.
2. Write `games/<id>.js` with two jobs: one where the pattern pays off, and one where it doesn't. Give it `nodes` and `mark`, which draw the game's picture.
3. Add the pattern to `tests/cases.mjs`, with what each version should print.
4. Set `ready:true` in `js/catalog.js` and run `npm run pages`.
5. Make its preview image, `share/<id>.png`, [as below](#preview-images).
6. Run `npm test`.

## Preview images

Each page has a 1200×630 picture that shows when someone shares its link. `tools/share.html` draws it from `js/catalog.js`, and headless Chrome saves it. From the top folder:

```bash
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"   # or any Chrome or Chromium
"$CHROME" --headless --hide-scrollbars --force-device-scale-factor=1 --window-size=1200,630 \
  --virtual-time-budget=10000 --screenshot="$PWD/share/observer.png" "file://$PWD/tools/share.html?id=observer"
```

For the home page, save to `share/home.png` and leave off `?id=observer`. `--virtual-time-budget` makes Chrome wait for the web font, so you need to be online. Look at the picture before you commit it, full size and about 400px wide.

Make an image again if its pattern's name, line, colour or icon changes. The home image shows the first four icons.

## Add a language

1. Add it to `LANGS` in `js/engine.js`. The `id` is also the file extension shown in the code panel.
2. Add its key to `code.bad`, `code.good` and `note` in every lesson.
3. Teach `tests/examples.test.mjs` and `tests/cases.mjs` how to run it.

## Publishing

`.github/workflows/site.yml` runs the tests on every push and pull request, then publishes `main` to GitHub Pages. In the repo settings, set **Pages > Source** to **GitHub Actions** once.

## Suggesting a change

Fixes and ideas are welcome. You may fork the repo to propose a change here. By submitting it, you let Babak Tourani use it as part of the project, as [section 6 of the licence](LICENSE.md#6-suggesting-changes) explains.

## Licence

Copyright © 2026 Babak Tourani.

**The intention:** anyone should be able to learn from this for free. Nobody should make money from it, use it to train a company's staff without asking, or pass round altered versions.

| You want to | Allowed? |
|---|---|
| Learn from it yourself, including for your job | Yes |
| Teach students with it at a school, college or university, or in a free class | Yes, if nobody is charged specifically for access to it |
| Share an exact, complete copy for free | Yes, with the licence and copyright notice |
| Use the short code examples from the lessons in your own code, even in paid work | Yes, with no need to ask or give credit |
| Sell it, charge for access, show adverts with it, or put it in a paid course or product | Only with written permission |
| Use it for staff training, onboarding or workshops at a company or other organisation | Only with written permission, even if nobody pays |
| Share a changed or translated version | Only with written permission |

**To ask for permission,** contact Babak Tourani through his GitHub profile before you start. Permission has to be in writing, and no reply means no.

**The code examples** are the short JavaScript, TypeScript and Python programs in each lesson's code panel. The code that runs the website is not included.

This is a custom licence, not an open source one. This section is a summary, and the full terms are in [LICENSE.md](LICENSE.md). If the two differ, LICENSE.md applies.
