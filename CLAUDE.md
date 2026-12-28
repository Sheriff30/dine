# Dine

A restaurant's site: a Frontend Mentor challenge, built full-stack. The rules in the parent folder's `CLAUDE.md` apply. This file adds what is specific to this app and wins where the two differ.

- **Design:** the Figma file in the parent's `designs/dine`. Never copy it into this repository. Its tokens are in `src/app-config/dine.css`: `type-*` for text, `coal`, `ink`, `clay`, `smoke`, `mist` for colour
- **Text sizes** always come from a `type-*` utility, which also handles Arabic
- **Motion:** pictures are uncovered, words float in, both through `Reveal`. The restaurant's book doesn't move
- **Hours** are in `src/lib/constants/restaurant.ts` and in `dine.free_times`. Change both together. The database has the last word
- **Times** are London's, through `src/lib/utils/restaurantTime.ts`. Never use the browser's own time zone
- **Database:** the `dine` schema of the shared `portfolio` project. Migrations go through that project's own history, with names starting `dine_`
- **Pictures:** nobody's face, and no alcohol
