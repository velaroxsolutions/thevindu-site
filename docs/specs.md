# Specs

What each part must do before it counts as done. The prototype shows how it looks. This says how we check it.

## Front page

- Shows the planet, “Still building.”, one line on who Thev is, and one sign per island
- The planet turns slowly by itself and stops while the visitor points at an island
- Dragging spins it. Clicking a sign or its name flies there
- Nothing overlaps on a small phone, a normal phone, a tablet, a laptop and a wide screen
- The points spell “thev” once per visit, then become the planet

## Islands and side screens

- Scrolling, the menu and clicking a sign all lead to the same stop
- Landmarks appear on arrival, up to six at full size, each on its own plot with its name
- Older ones stand in front, small, and show their name when pointed at
- Pointing at a landmark lights up its row, and pointing at a row lights up its landmark
- With JavaScript off, every side screen still shows its words and links
- Adding an island takes one entry in a text file. A test adds two pretend islands and checks that nothing overlaps or breaks
- Removing an island leaves no empty menu link, stop or thread behind

## Threads

- Only show on an island, for the landmark that’s lit up
- The side screen names each connection, and clicking one flies there with it lit up
- A thread to a name that doesn’t exist stops the build and says which one

## Timeline

- Opens with “Watch it grow”, plays from 2018 to now, then closes itself
- Can be dragged, closed with Done, or closed with Escape
- Uses only real dates. Anything without a date shows up at Now
- Growing up disappears after university starts, and never shows on Now

## Search

- Opens from the menu icon or with `/`, and closes with Escape
- Finds landmarks by name, line or hashtag
- Never shows anything from a past island

## Lessons and research

- One page each, newest first, with hashtags on top that filter the list
- Every post has its hashtags, a line inviting disagreement, and the next post
- Adding a file is enough to add the post, its tree or flag, and its place on the timeline

## Projects

- Each page shows one line, what worked, what didn’t, when, how it was built, tools and links
- A longer write-up is optional, and its space only shows if there is one
- “What worked” and “What broke” switch on the Projects side screen

## About, résumé and the short version

- About has one line on what Thev does, his numbers, a playable chess puzzle and his photos
- The résumé page shows no phone number, and the only location for Thev is Edmonton, AB. There’s no PDF download for now
- “Skip to the point” answers a recruiter’s questions without scrolling

## Getting back

- The browser’s back button, the logo and “Back to the planet” all return to the exact spot
- Every address on the earlier site leads somewhere useful

## Edit mode

- Only exists when the site runs on a local computer
- Clicking words lets you change them, and saving writes to the text file
- A test proves that no part of it is in the hosted site

## Every page

- The accessibility checker finds nothing, on a phone and a laptop
- Works with a keyboard and a screen reader, in light and dark
- First content shows in under 2 seconds on Lighthouse’s phone test
- Has no dead links
