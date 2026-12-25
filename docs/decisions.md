# Decisions

Every big choice, with the reason, so nobody has to guess later. A one-way door is hard to undo, so we slow down for it. A two-way door is easy to change, so we move fast. Agreed on December 22, 2026, with 19 to 23 added while building.

| # | Decision | Why | Door |
| --- | --- | --- | --- |
| 1 | The planet is the whole homepage | It’s the thing nobody else’s site has | One-way |
| 2 | The front page shows one sign per island | Everything at once was too much to take in. Details come out on arrival | Two-way |
| 3 | The site never tells anyone what to do | It shares what happened. It doesn’t teach | Two-way |
| 4 | No page for writing posts on the live site | Updates go through the text files. It also means no password to protect | Two-way |
| 5 | New code, same design and words | The look is settled. The prototype’s code wasn’t clean enough to build on | One-way |
| 6 | Childhood only exists on the timeline | It’s part of the story, not what’s happening now | Two-way |
| 7 | Motion is on for everyone, with a pause button | The movement is the point. The button is there for people it bothers | Two-way |
| 8 | Everything in the prototype launches together | Final changes happen before it goes live | Two-way |
| 9 | Going back returns to the same spot | Starting over at the top breaks the flow | Two-way |
| 10 | Thev explains each piece before merging it | Full knowledge of everything that gets built | Two-way |
| 11 | Keep Astro | It turns text files into plain web pages, which is what this site is. Next.js is made for apps with logins and data, and sends more code to the visitor | One-way |
| 12 | Draw the planet without a 3D library | All of the prototype’s browser code is about 19 KB zipped. Three.js is easier to look up, but much bigger, and hides how the planet works | One-way |
| 13 | Fetch live numbers when the site is built | Visitors never wait on GitHub or Duolingo. If one is down, that number hides | Two-way |
| 14 | Only show projects that got built | An idea has nothing to open. It joins Projects once it’s being built | Two-way |
| 15 | No “Publish now” link | Merging a change already publishes it. Without the link, the site has no server code | Two-way |
| 16 | Nothing private goes in the repo | It’s public, and history stays even after a file is deleted | One-way |
| 17 | The planet can grow | Five islands is the start, not a limit. An island is one entry in a text file, and no code counts on there being five | One-way |
| 18 | No résumé PDF for now | The résumé is a page on the site | Two-way |
| 19 | Plain files only, with no Vercel add-on | The site has no server code, so it doesn’t need one. That removes most of the old security warnings, and the site could move to any host | Two-way |
| 20 | A test enforces the code map | A rule nobody checks gets broken by accident | Two-way |
| 21 | No “Latest” line | It needed someone to keep a log, and an old update makes a site look abandoned | Two-way |
| 22 | The planet finds a place for each island | Nobody has to work out angles to add one. It goes up to about 12 islands before the build says it’s full | Two-way |
| 23 | No link to my reading notes | The research posts stand on their own. My reading library is still public, and I share it by link | Two-way |
