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
| `src/live/` | GitHub year and French streak | If a number fails to load, hide it | nothing |
| `src/check/` | Reads the words and posts, and stops the build if something is wrong | Every message says which file to fix | `words`, `posts` |
| `src/world/` | Turns words and posts into one list of islands and landmarks | No drawing, no web page | `check`, `live` |
| `src/planet/` | Draws the World | No words typed in | `world` |
| `src/styles/` | Colours, fonts and layout used everywhere | Colours are named once | nothing |
| `src/photos/` | My photos, already made small | A line in `photos.yaml` for each | nothing |
| `src/components/` | Parts used on more than one page | Knows nothing about the planet | `check`, `live`, `styles`, `photos` |
| `src/pages/` | One file per page address | Layout only | `check`, `live`, `world`, `planet`, `styles`, `components` |

`tools/` holds edit mode, which only `npm run dev` turns on. `tests/` holds the checks that run on every change: a bug gets a test before it gets a fix. `docs/` holds these docs, which change in the same pull request as the code.

A test reads this table and fails if the code breaks it, so the map and the code can’t drift apart. A folder shows up in the repo once a ticket needs it.

## What it’s built with

| Tool | What it’s for |
| --- | --- |
| Astro | Turns the files into plain web pages |
| TypeScript | Catches mistakes in the code before it runs |
| Node’s own test runner | Runs the tests. Nothing extra to install |
| Fontsource | Keeps the fonts on the site, so nothing loads from Google |
| resvg | Draws the picture people see when a page is shared |
| axe | Checks that everyone can use the pages |
| Playwright | Opens the finished site in a real browser and tries it, on five screen sizes |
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

There are two ways to change words: open the file, or run `npm run dev` and press “Edit words” on the page. The button finds the words in the text files and changes only those. It isn’t part of the build, so the real site can’t have it.

## Inside the planet

| File | Its job, in one line |
| --- | --- |
| `Planet.astro` | Its place on the page |
| `index` | Starts it all and runs each frame |
| `scene` | What every part shares: where the planet is, and how a dot is described |
| `sphere` | The maths that turns a place on the planet into a spot on the screen |
| `ground` | The dots that make the sea and the islands |
| `drawings` | The rook, the hammer and every other small picture |
| `landmarks` | Builds one flag or tree out of dots |
| `plots` | Decides where each landmark stands, so none overlap |
| `standing` | Shows the landmarks and their names, and lights up the matching row |
| `threads` | The arcs between related things, and the line about them on the side screen |
| `timeline` | What exists on each date |
| `slider`, `Timeline.astro` | Plays, drags and closes the timeline |
| `crane` | The turning crane on Now |
| `signs` | One sign and one name per island, for the front page |
| `name` | Spells “thev” once per visit, then becomes the planet |
| `stops` | Knows which stop the page is at, from how far it’s scrolled |
| `ring` | Turns the planet into the ring at the end |
| `camera` | Where the planet sits and which way it faces, for each stop |
| `hands` | Dragging |
| `return` | Puts you back where you were on the planet |
| `search`, `Search.astro` | Finds landmarks, and the box you type in |
| `paint` | Sends the dots to the screen |

**The main idea:** a dot is a small rule. Given the scene right now, it says where it is and how it looks. The ground, the flags and the threads are all lists of dots, and `paint` draws them without knowing which is which. So a new kind of thing on the planet never means touching the drawing code.

`sphere`, `plots`, `search` and `timeline` are pure: same input, same answer, nothing on screen. That makes them the easiest to test and to understand first.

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

## Live numbers

They’re fetched once, when the site is built, and the site is rebuilt every day. When a website doesn’t answer, its number hides. It never shows an old one.

| Number | From | Needs |
| --- | --- | --- |
| GitHub year | GitHub | Works without anything. With a `GITHUB_TOKEN` in Vercel it uses GitHub’s official way |
| French streak | Duolingo | Nothing, but Duolingo never promised it would keep working |

Chess rating and photo views are typed in by hand, in `pages.yaml`.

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
