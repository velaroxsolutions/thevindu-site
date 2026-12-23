# thev

My site: [thevindu.velarox.app](https://thevindu.velarox.app). Astro, one stylesheet, one WebGL point field, no UI framework.

## Change the words

You can do this on GitHub: open the file, press the pencil, change the text, commit. The site rebuilds by itself.

| Words | File |
| --- | --- |
| Homepage | `src/text/homepage.yaml` |
| Projects | `src/text/projects.yaml` |
| Other pages | `src/text/pages.yaml` |
| Lessons and research | write them at `/write`, or edit the files in `src/content/` |
| Résumé | `src/data/cv.ts` |

## Change something else

| What | File |
| --- | --- |
| Menu, links, email | `src/data/site.ts` |
| Places and lines on the planet | `src/data/places.ts` |
| Photos | `src/assets/photos`, listed in `src/data/photos.ts` |
| Account names and ratings | `src/data/profiles.ts` |

After adding a lesson or project, run `npm run og` to draw its link-preview card.

## Write a lesson

Open `/write` on the live site. Nothing links to it and search engines skip it. It has a title, hashtags, simple formatting and a live preview, and your draft stays in the browser until you publish. Publishing saves a file in this repo, and the site rebuilds in about a minute.

It needs two settings in Vercel (Project, Settings, Environment Variables), then one redeploy:

1. `WRITE_PASSWORD`: at least 16 characters, used nowhere else.
2. `GITHUB_WRITE_TOKEN`: a fine-grained GitHub token for this repo only, with **Contents: read and write** and nothing else.

This repo is public, so anything saved with "keep it hidden" is hidden from the site but still readable on GitHub.

## Run

`npm install`, then `npm run dev`. `npm run check` type-checks. `npm run dev:offline` skips Notion.

## How the points work

`src/scripts/field.ts` draws one canvas behind the page. Any element with `data-shape` is a slot, and the points fly between slots as you scroll. With reduced motion on they don't move, and without JavaScript the page still reads in full.

## Planet Thev

One planet stays on screen for the whole homepage, and scrolling flies it from island to island (`src/scripts/world.ts`). What stands on each island comes from real content (`src/data/places.ts`): every lesson is a tree, and everything else flies a flag with its own drawing (`src/scripts/landmarks.ts`). An island shows its first six at full size; the rest stand in front, small, and show their name when you point at them. Pick a Now block's drawing with `icon` in `src/text/homepage.yaml`.

The chess puzzles on the About page are in `src/data/chess.json`, each checked to have exactly one mate.

## Now

GitHub and the French streak load on every build and hide themselves if they don't answer. The FIDE rating is in `src/data/profiles.ts`. The latest log line hides after 60 days, so the site never looks abandoned.

## Light and dark

Follows the device until someone uses the switch. All colours are variables at the top of `src/styles/site.css`.

## Motion

Motion is on for everyone. The pause button in the menu stops it, and the site remembers. On slow computers the planet draws at a slightly lower resolution to stay smooth.

## Threads and the time slider

Threads are the lines between things that belong together. The pairs are listed under `threads` in `src/text/homepage.yaml`, using the names written under the flags.

The slider grows the planet from its oldest flag to today. A project or Now block joins it when it has a `since: 2026-04` line. Lessons and research use their own date. Anything without a date only shows on Now. The Growing up island in `src/data/places.ts` works the other way: it only shows in the past.

## One name per thing

The menu, the lands on the planet and the homepage sections share the same names: Now, Lessons, Projects, Research, About. Rename one, rename all: `NAV` in `src/data/site.ts` and `world()` in `src/data/places.ts`.
