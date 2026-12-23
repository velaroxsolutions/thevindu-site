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

| Folder | What it holds | Its one rule |
| --- | --- | --- |
| `src/words/` | Homepage, pages, projects and threads, as text files | No code |
| `src/posts/` | Lessons and research, one file each | One post, one file |
| `src/world/` | Turns words and posts into one list of islands and landmarks | No drawing, no web page |
| `src/planet/` | Draws the World | No words typed in |
| `src/pages/` | One file per page address | Layout only |
| `src/components/` | Parts used on more than one page | Knows nothing about the planet |
| `src/live/` | GitHub year, French streak and the Latest line | If a number fails to load, hide it |
| `src/styles/` | Colours, fonts, photos and layout | Colours are named once |
| `tests/` | The checks that run on every change | A bug gets a test before it gets a fix |
| `docs/` | These docs | Changed in the same pull request as the code |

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

## Rules every part follows

- **It works without the planet.** Every word and link can be reached with JavaScript off.
- **It works without a mouse.** Everything can be reached with the keyboard.
- **Motion can be paused.** The pause button is always on the front page and in the footer.
- **Only real facts.** No made-up dates, numbers or results.

## What we are not building

- A login, a database or a page for writing posts on the live site
- Quizzes, points, badges or sound
