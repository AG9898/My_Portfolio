# ENV_VARS.md — Environment Variable Reference

This is the canonical source for environment variable and secret configuration.

> **Security rules:**
> - Never commit secret values to source control.
> - `.env.local` must stay uncommitted.
> - `NEXT_PUBLIC_*` variables are browser-visible; never put secrets in them.
> - Rotate any secret that may have been committed.

---

## Variable Matrix

The deployed frontend requires no environment variables today. Two variables are needed only by the
on-demand resume-sync script (`npm run sync:resume` / `publish:resume`), never by the site itself.

| Variable | Required | Default | Description | Where set |
|---|---|---|---|---|
| `NEXT_PUBLIC_GUIDE_API_URL` | No | unset | Origin of Glass Atlas, which answers the guide, for example `https://glassatlas.dev`. Without it the guide isn't shown and nothing is requested. Read at build time. Public by design; no key is stored here. Glass Atlas must accept this site's origin (`GUIDE_ALLOWED_ORIGINS` there). | Vercel project settings, Production only, as the last step of [`guide-release.md`](guide-release.md) |
| `NEXT_PUBLIC_WAYPOINT_DEMO_URL` | No | `http://localhost:3130` in development, otherwise unset | Address of the Waypoint demo shown in the phone. Without it the phone shows pictures and no "Try it" button. Only ever the demo with the made-up trip, never the private app. Read at build time. | Vercel project settings, once the demo is hosted |
| `WAUNDER_BASE_URL` | Only for `sync:resume` | N/A | Public origin of the Waunder web service that receives the resume push (`POST /api/profile/resume`). | Shell env / `.env.local` when running the sync script |
| `WAUNDER_APP_SECRET` | Only for `sync:resume` | N/A | Shared secret (Waunder's `APP_SHARED_SECRET`) used to open a Waunder session for the push. **Secret — never commit.** | Shell env / `.env.local` only |

---

## Local Development Setup

No `.env.local` file is required to run the current frontend portfolio.

If future work adds environment variables:
- document them in the matrix above
- add a committed `.env.example` with placeholder values if useful
- keep real values in `.env.local` or deployment provider secrets only

---

## Per-Environment Summary

| Environment | Required variables |
|---|---|
| Local dev | None |
| Preview | None. The guide stays off: Glass Atlas accepts only the production address |
| Production | None. `NEXT_PUBLIC_GUIDE_API_URL` turns the guide on |
