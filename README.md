# Lift — Upper/Lower workout app (PWA)

A tiny, installable web app for iPhone. No App Store, no accounts, no backend.
All history is saved on her phone (localStorage). Works offline once loaded.

## What it does
- 4-day Upper/Lower split, auto-rotating: **Upper A → Lower A → Upper B → Lower B**
- Exercises stay fixed so she can progressively overload
- Logs weight + reps per exercise and shows **"Last: 40 × 8"** so she can beat it
- Built-in per-exercise rest timer (with a phone buzz when it ends)
- "Skip" to jump days, "Reset" to wipe history

## Edit the program
Everything lives in **`program.js`** — change exercise names, sets, reps, rest, or cues.
Nothing else needs touching. Bump `CACHE = "liftgen-v1"` in `sw.js` when you deploy
changes so her phone pulls the update.

## Deploy (pick one — both free)
**Netlify drop (easiest):** go to https://app.netlify.com/drop and drag this folder in.
You get a URL instantly. Text it to her.

**GitHub Pages:** push this folder to a repo, Settings → Pages → deploy from `main` / root.

> Note: iOS only allows "Add to Home Screen" over **https** (or localhost). Both options
> above are https, so it'll install as a real app icon.

## Install on her iPhone
1. Open the URL in **Safari** (must be Safari, not Chrome, for install)
2. Tap the Share button → **Add to Home Screen**
3. Opens fullscreen with its own icon — feels native

## Run locally
```
python -m http.server 4173
# then open http://localhost:4173/index.html
```
