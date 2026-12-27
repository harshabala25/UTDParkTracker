# UTD Garage Pulse

A lightweight web app showing live open-spot counts for **Gold** and **Orange** student permits in UT Dallas garages **PS1, PS3, and PS4**. It must work well on phones and laptops.

## Stack
- Next.js (App Router) with TypeScript: UI and API in one project
- Tailwind CSS
- Cheerio for HTML parsing
- Vercel (free tier), deploying from `main`

## Commands
- `npm run dev`: local server at http://localhost:3000
- `npm run lint`: lint
- `npm run build`: production build (must pass before a PR)

## Data source
- Page: `https://services.utdallas.edu/transit/garages/_code.php`
- Inspect the real HTML before writing or changing selectors. Never guess the markup.
- Keep a saved copy in `fixtures/garages.html` and verify the parser against it.
- Fetch only on the server (in the API route), never from the browser.
- Cache responses for about 60 seconds so visitors don't each hit UTD's server.

## API contract: `GET /api/garages`
```json
{
  "fetchedAt": "2026-01-15T15:30:00.000Z",
  "garages": [
    { "id": "PS1", "gold": 42, "orange": 17 }
  ]
}
```
- Return PS1, PS3, and PS4 only.
- Count Gold and Orange only. Exclude Purple and Pay-By-Space.
- If a garage has several rows or levels for a permit, sum them.
- A missing or unparseable value is `null`, **never `0`**. Zero means the garage is full.
- If the fetch or the whole parse fails, return HTTP 502 with `{ "error": "..." }`. Never return made-up or placeholder counts.

## UI
- One card per garage: `grid-cols-1`, then `md:grid-cols-3`.
- Show Gold and Orange separately, each with its own status badge:
  - `Open`: more than 20 spots (green)
  - `Filling`: 1 to 20 spots (amber)
  - `Full`: 0 spots (red)
  - `Unknown`: `null` (gray)
- Badges always include the text label, not color alone.
- Show "Last updated" from `fetchedAt`, in America/Chicago time.
- Each card has a one-tap "Open in Maps" link. Use verified coordinates for each garage; ask if you don't have them.
- Handle loading and error states.

## Git workflow
- **Never edit files, commit, merge, or push on `main`.** Run `git branch --show-current` before any change. If it says `main`, switch to a feature branch first.
- Changes reach `main` only through a PR that the user merges.
- **No AI attribution:** no `Co-Authored-By` trailers, "Generated with Claude Code" lines, or session links in commits or PRs. Never set Claude as commit author.

Each step is its own branch and PR.

1. `feat/garage-scraper`: parser and `/api/garages` route
2. `feat/garage-dashboard`: homepage, cards, badges, timestamp, map links (start after step 1 is merged)

## Working rules
- Stay within the current branch's scope.
- Keep it small: no database, auth, or state library.
- Keep parsing logic in `lib/parseGarages.ts`, separate from the route.
- Ask before adding a dependency.

## Claude Code settings
If `.claude/settings.json` is missing, create it on a feature branch (never on `main`) with this content and commit it:

```json
{
  "attribution": {
    "commit": "",
    "pr": "",
    "sessionUrl": false
  },
  "permissions": {
    "deny": [
      "Bash(git push origin main)",
      "Bash(git push origin main:*)",
      "Bash(git push -u origin main)"
    ]
  }
}
```

## GitHub protection for `main` (the user sets this up)
After the first push: **Settings → Rules → Rulesets → New branch ruleset**. Target the default branch, turn on **Require a pull request before merging**, set it to **Active**, and leave the bypass list empty. On a free account this is only enforced for public repos.