# Launch

## Before

- [ ] Tickets 1 to 13 are merged into `rebuild`, in order
- [ ] Every post, date and line has been read once more
- [ ] Tried on a real phone and a real computer, using the test link on the last pull request
- [ ] The checks on `rebuild` are green

## Going live

1. Open a pull request from `rebuild` into `main`.
2. Wait for the green check, and look at its test link one last time.
3. Merge it. Vercel puts it on the real site in a minute or two.

## Right after

- Open the front page, a lesson, About and the résumé on the real address
- Try one old address, like `/work/aperis`
- Check that the French streak shows on About. If it doesn’t, Duolingo didn’t answer, and it tries again at the next daily rebuild

## If something is wrong

In Vercel, open **Deployments**, find the last good one and choose **Instant Rollback**. The site is back in seconds. Then fix the problem on a branch, with a test, and merge again.

## Left over from the earlier site

`PUBLISH_KEY`, `NOTION_TOKEN` and `NOTION_LOG_DB` aren’t used anymore and can be removed from Vercel if they’re there. Keep `VERCEL_DEPLOY_HOOK` on GitHub: the daily rebuild needs it.
