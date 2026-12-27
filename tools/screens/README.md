# Every screen without a server

`app.html` runs the whole app against a pretend server (`src/lab-app.tsx`, `src/lab-sock.ts`), so each screen can be
looked at and photographed: `?new=1` a newcomer, `?gift=1` with an unopened present, `?vet=1` a player with coins,
jobs and rank, `?p=SAMUI7` an invite link. `phone.html?w=844&h=390&q=vet=1` shows the same thing in a phone sized frame.
`strip.html?m=walk,run,stairs` draws the body in motion as film strips (names in `src/lab-strip.ts`).
Never part of `dist`. Build: copy this folder over a checkout of the repo and run `npx vite build -c vite.lab.config.ts`
(output in `lab/`).
