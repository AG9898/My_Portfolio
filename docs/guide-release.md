# Releasing The Guide

How to put the guide live on both sites, what to check after each step, and how to go back. How it works is in [`ARCHITECTURE.md`](ARCHITECTURE.md#the-guide).

The order matters. Glass Atlas reads the portfolio's content file, so the file goes first. The button goes last, so nobody sees it before there is something to answer them.

| Step | What | What visitors notice |
|---|---|---|
| 1 | Put the portfolio live, guide off | Corrected text about Glass Atlas. No guide button. |
| 2 | Put Glass Atlas live | Its chat answers questions about my work, with a link to the portfolio |
| 3 | Turn the guide on | The Guide button, and conversations that carry over |

Steps 2 and 3 use one chat question each. The free models share a small number of requests a day with visitors, so don't ask more than that.

## Before You Start

- Note which deployment is live now on Vercel and on Railway. Those are the ones to go back to.
- The database needs nothing. The new table is already in production.
- Glass Atlas needs no new settings on Railway. `GUIDE_ALLOWED_ORIGINS` and `PORTFOLIO_CONTENT_URL` already default to `https://adenguo.com`.
- Don't set `NEXT_PUBLIC_GUIDE_API_URL` on Vercel yet. If it is there, remove it.

## 1. The Portfolio, Guide Off

Merge `feature/guide` into `main` and push. Vercel builds and publishes it.

Check:

- `curl -sI https://adenguo.com/guide-content.json` answers 200 with `content-type: application/json`. If it's a 404, stop here.
- The site opens as usual, and there is no Guide button.

**To go back:** on Vercel, roll back to the deployment you noted.

The portfolio's text already says that Glass Atlas answers questions about my work. That is true from step 2, so don't leave long between them.

## 2. Glass Atlas

Merge `feature/portfolio-guide` into `main` in the Glass Atlas repository and push. Railway builds and publishes it.

Check that the portfolio may call it. This asks no model:

```bash
curl -si -X OPTIONS https://glassatlas.dev/api/guide \
  -H 'Origin: https://adenguo.com' \
  -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: content-type'
```

It should answer 204 with `Access-Control-Allow-Origin: https://adenguo.com`. If it doesn't, don't go on to step 3.

Then ask one question on <https://glassatlas.dev/ask>: "What did you build at Canada West Land?" The answer should come from the portfolio, with a "Continue on my portfolio: CV" link under it. Leave that page open for step 3.

If the answer comes from the notes instead, look in Railway's log for `[portfolio] Couldn't read the content file`. It tries again after five minutes.

Until step 3, that link opens the right place on the portfolio, but the conversation doesn't come along.

**To go back:** on Railway, redeploy the deployment you noted. The new table can stay; the older version doesn't use it. If the guide is already on, turn it off first, as in step 3.

## 3. Turn The Guide On

On Vercel, add this to the project's environment variables, for **Production only**:

```text
NEXT_PUBLIC_GUIDE_API_URL=https://glassatlas.dev
```

It has no slash at the end. It is an address and not a secret.

The value is built into the site, so saving it changes nothing by itself. Redeploy the latest production deployment, without the existing build cache.

Leave it out of previews. Glass Atlas only accepts questions from `https://adenguo.com`, so on a preview address every typed question would say that the assistant can't be reached. The same goes for `my-portfolio-sepia-xi-89.vercel.app`, which serves the production site.

Check:

1. Open <https://adenguo.com> and the Guide. Press a suggested question. It answers at once and opens a window, without a request to Glass Atlas.
2. Go back to the page from step 2 and press the link. The CV opens with the guide open and that conversation under "Continued from Glass Atlas". The address has no code in it. This asks no model.
3. Type one question there, such as "How is Cloo different from PigeonCoop?". The answer arrives and two windows open side by side.
4. Do the second check on an iPhone too, if there is one at hand. It has been tested in Safari's engine but not on a phone.
5. Press "Start over" in the guide and "New conversation" on Glass Atlas, so the test conversations are deleted.

**To go back:** remove the variable on Vercel and redeploy. The button is gone and nothing contacts Glass Atlas. The rest of the site, and Glass Atlas, stay as they are.

If it can't wait for a build, roll back to the deployment from step 1 first, which takes seconds. Remove the variable as well. After a rollback Vercel stops publishing new pushes by itself until you promote a deployment, so do that once a build without the variable is ready.

## Later: Conversations Going Back To Glass Atlas

For the change that takes a conversation from the guide to Glass Atlas. Each site works with the other's older version, so there is no hurry between the two steps.

1. Merge and push Glass Atlas (`feature/carry-back`). The database and Railway's settings need nothing.
   - Check: `curl -si -X OPTIONS https://glassatlas.dev/api/guide/return -H 'Origin: https://adenguo.com' -H 'Access-Control-Request-Method: POST' -H 'Access-Control-Request-Headers: authorization'` answers 204.
   - From now on a question asked in the portfolio's Glass Atlas window opens in a new tab. It takes two seconds and comes without the conversation until step 2.
2. Merge and push the portfolio (`feature/carry-back`).
   - Check: say "open Glass Atlas" in the guide and press the "Glass Atlas" link under the answer. `/ask` opens with that conversation. This asks no model.

**To go back:** either site can return to its earlier deployment alone. Without its part, links open the plain address.

## Afterwards

- Glass Atlas reads the content file once a day. After a change to the portfolio's text, its answers can be a day behind. Restarting Glass Atlas makes it read the file again.
- If Glass Atlas is down or the daily limit is used up, the guide says so, and its suggested questions and tours still work.
