# Body Goals 💪

Personal gym workout tracker — installable PWA, works offline, no account. All data lives on your phone (IndexedDB).

## Features
- **Routines** – create / edit / duplicate / delete, start a routine and repeat it every week
- **Weekly plan** – pick any day(s) per routine, see what is done, due today or missed
- **Live workout logging** – sets × kg × reps, previous values, warmup/drop/failure sets, rest timer with beep, PR detection
- **Progressive-overload hints** – suggests when to add weight based on your last session
- **Body map** – tap a muscle to see exercises that train it; weekly muscle heat-map on Home
- **My gym** – photo catalogue of 42 machines; mark what your gym has and the rest is hidden when picking exercises
- **Exercise library** – ~900 exercises with start/end images (animated), instructions, history, charts (heaviest, 1RM, best set volume) and personal records
- **Your own photos** – snap the machine at your gym; stored on the phone and in backups
- **Your own videos** – paste a YouTube or direct video link per exercise (How to tab); streamed from the source, never copied
- **Beginner programs** – Full Body A/B (recommended), Upper/Lower, PPL, plus your old split
- **Dark / light mode** – toggle in Profile
- **2027 goal tracker**, weekly streak, body-weight log, JSON backup export/import

## Dev
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

Install on iPhone: open the deployed URL in Safari → Share → **Add to Home Screen**.

## Credits
- Exercise data & images: [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense / public domain). Regenerate with `node scripts/build-exercises.mjs path/to/exercises.json`.
- Body map: [react-body-highlighter](https://github.com/giavinh79/react-body-highlighter) (MIT).
