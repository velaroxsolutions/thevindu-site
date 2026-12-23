# Code map

The site is a set of text files that get turned into plain web pages. Only the planet runs in the visitor’s browser. There is no database, no login and no server code to look after.

## How it fits together

```mermaid
flowchart TD
  W["Words<br/>headlines, blocks, projects"] --> C
  P["Posts<br/>lessons and research, one file each"] --> C
  L["Live numbers<br/>fetched once per build"] --> C
  C["Check<br/>a wrong date, a dead link or a thread to nowhere stops the build"] --> O["World<br/>one list: islands, landmarks, threads, dates"]
  C --> G["Pages<br/>plain web pages, readable without the planet"]
  O --> N["Planet<br/>reads the World and draws it"]
  N --> G
```

The words never know the planet exists, and the planet never has words typed inside it. That is what keeps one change in one place.

## Where everything lives

| Folder | What it holds | Its one rule | May use |
| --- | --- | --- | --- |
| `src/words/` | Homepage, pages, projects and threads, as text files | No code | nothing |
| `src/posts/` | Lessons and research, one file each | One post, one file | nothing |
| `src/live/` | GitHub year, French streak and the Latest line | If a number fails to load, hide it | nothing |
| `src/check/` | Reads the words and posts, and stops the build if something is wrong | Every message says which file to fix | `words`, `posts` |
| `src/world/` | Turns words and posts into one list of islands and landmarks | No drawing, no web page | `check`, `live` |
| `src/planet/` | Draws the World | No words typed in | `world` |
| `src/styles/` | Colours, fonts and layout used everywhere | Colours are named once | nothing |
| `src/photos/` | My photos, already made small | A line in `photos.yaml` for each | nothing |
| `src/components/` | Parts used on more than one page | Knows nothing about the planet | `check`, `styles`, `photos` |
| `src/pages/` | One file per page address | Layout only | `check`, `live`, `world`, `planet`, `styles`, `components` |

`tests/` holds the checks that run on every change: a bug gets a test before it gets a fix. `docs/` holds these docs, which change in the same pull request as the code.

A test reads this table and fails if the code breaks it, so the map and the code can’t drift apart. A folder shows up in the repo once a ticket needs it.

## What it’s built with

| Tool | What it’s for |
| --- | --- |
| Astro | Turns the files into plain web pages |
| TypeScript | Catches mistakes in the code before it runs |
| Node’s own test runner | Runs the tests. Nothing extra to install |
| Fontsource | Keeps the fonts on the site, so nothing loads from Google |
| resvg | Draws the picture people see when a page is shared |
| GitHub Actions | Runs the checks on every pull request |
| Vercel | Hosts the site, and makes a test link for every pull request |

**Known security warnings:** `npm audit` lists five, all from SVGO, an image tool inside Astro. It only runs on the site’s own files during a build, so it never touches a visitor. They go away when Astro updates it.

## The text files

| File in `src/words/` | What’s in it |
| --- | --- |
| `site.yaml` | Name, description, email and links |
| `home.yaml` | The front page and the end |
| `islands.yaml` | Every island and what stands on it |
| `threads.yaml` | Which landmarks belong together |
| `projects.yaml`, `earlier.yaml` | Projects with a page, and small ones without |
| `pages.yaml` | Headings and lines on the other pages |
| `photos.yaml` | The photos, and what’s in each one |
| `resume.yaml` | The résumé and the short version |
| `drawings.yaml` | The names of the drawings a landmark can use |

A mistake stops the build with a message like `src/words/islands.yaml, line 34: a date is a year or a month, like 2026 or 2026-09`.

## Inside the planet

| File | Its job, in one line |
| --- | --- |
| `sphere` | The maths that turns a place on the planet into a spot on the screen |
| `plots` | Decides where each landmark stands, so none overlap |
| `ground` | The dots that make the sea and the islands |
| `drawings` | The rook, the hammer and every other small picture |
| `landmarks` | Builds flags, trees and signs out of dots |
| `threads` | The arcs between related things |
| `timeline` | What exists on each date |
| `camera` | Where the planet sits and which way it faces, for each stop |
| `labels` | Names under landmarks and islands |
| `hands` | Dragging, pointing and tapping |
| `paint` | Sends the dots to the screen |
| `index` | Starts it all and runs each frame |

`sphere`, `plots` and `timeline` are pure maths: same input, same answer, nothing on screen. That makes them the easiest to test and to understand first.

## Adding to the planet

Most additions need no new code.

| To add | Change | The rest happens by itself |
| --- | --- | --- |
| A lesson or research post | One new file | Its page, its landmark, its place on the timeline, search |
| A project or a block | One entry in a text file | Its landmark, its row on the side screen, search |
| A thread | One line with the two names | The arc and both side screens |
| An island | One entry: name, colour, sign and what goes on it | Its spot on the planet, its stop, its menu link, its side screen |
| A drawing | One new shape in `drawings` | This one does need code |

The planet finds free space for a new island. If there isn’t enough, the build stops and says so, instead of letting two islands overlap.

## How a change goes live

1. A file changes on its own branch: a word, a post or some code.
2. A pull request opens, with a short plain-English summary.
3. The checks run by themselves, and Vercel makes a private test link.
4. Thev looks, asks questions, and explains it back in his own words.
5. Thev merges.

If something breaks after that, Vercel can put the previous version back.

## Old addresses

Earlier versions of the site had other addresses, and people may have saved them. `tests/old-addresses.txt` lists them all, and `vercel.json` says where each one leads now. A test follows every one.

## Rules every part follows

- **It works without the planet.** Every word and link can be reached with JavaScript off.
- **It works without a mouse.** Everything can be reached with the keyboard.
- **Motion can be paused.** The pause button is always on the front page and in the footer.
- **Only real facts.** No made-up dates, numbers or results.

## What we are not building

- A login, a database or a page for writing posts on the live site
- Quizzes, points, badges or sound
