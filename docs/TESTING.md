# Verification guide

Run from the repository root with Node.js 22 and Python 3. No npm installation is required for the repository's current static project checks.

```bash
python3 scripts/check_repo.py
node --check assets/js/site.js
node --test cyber-hygiene/tests/*.test.cjs
node --test cyber-hygiene-extension/tests/*.test.cjs
(cd zesco-load-track && node check.cjs)
```

## Portfolio interaction checks

The repository checker and portfolio contract checker do not simulate a browser. Verify the actual page at desktop and narrow widths before publishing.

1. Load the homepage at desktop, tablet and 360–390 px. Confirm the brand mark, hero systems map, terminal panel, project cards and footer fit without horizontal scrolling. Confirm the four selected project screenshots load; CLI/lab cards intentionally remain illustration-led.
2. Open mobile navigation with keyboard and pointer. Confirm `aria-expanded` changes, links navigate, and Escape closes the menu.
3. Cycle the Cobalt, Aurora, Violet and Ember accent palettes. Confirm the accent colour shifts smoothly across buttons, focus states, systems map and project artwork, and the selected palette persists after refresh.
4. Switch light and dark appearance in each palette. Confirm text and action contrast remains readable after refresh and the site renders when local storage is unavailable.
5. Select all four engineering-focus tabs. Confirm the explanatory copy and matching systems-map node update together.
6. In the founder section, type help, pwd, ls ~/projects, cd ~/projects/chitalu-cyber-lab, cat README.md, uname -a, free -h and history. Confirm the virtual working directory, output, command history (Up/Down), reset control, shortcuts and visible focus. Try a shell operator such as a semicolon and confirm it is rejected. The terminal is a browser-side simulation; it never executes a real command.
7. Select All work, Security, Infrastructure, Software and Research. Confirm category counts match visible cards, the result sentence names the selected category, rapid filter changes do not leave stale cards hidden, and reduced-motion preference removes transitions.
8. Open the brief for every project card. Confirm title, category, current state, focus, evidence, boundaries and links match the selected card. On a desktop pointer, move across a project card and confirm the soft highlight and subtle tilt follow the pointer and reset on pointer leave. Close briefs with the button, Escape and backdrop; focus should return to the button that opened the brief.
9. Touch, hover or focus each of the five engineering-method stages. Confirm the selected stage rises, its number and detail copy update, and the progress line tracks the selected stage. Use Left/Right and Home/End while focused. Scroll the page and confirm the reading-progress line advances and the matching navigation link receives `aria-current=\"location\"`. Navigate the page using Tab and Shift+Tab; confirm visible focus for the terminal, process stages, filters and project controls.
10. Enable the operating system's reduced-motion preference. Confirm the page has no reveal-hidden content and nonessential motion is disabled. The page should remain understandable without animation.
11. Confirm all external repository, standards and demonstration links open the intended destinations.

## Project-specific coverage

| Check | Coverage |
| --- | --- |
| Repository checker | Local HTML/Markdown links, referenced CSS assets and JavaScript syntax |
| Portfolio interactions | Theme cycling, Linux command tour, focus selector, project filters, scroll reveals and accessible project briefs require browser QA |
| Cyber Hygiene tests | Navigation, auth return destination, vault setup, credential CRUD, encryption persistence, rejected wrong passphrases and locking |
| Extension tests | Local hashing, mocked range API, TLS summaries and mocked Firefox permission/message behaviour |
| Power checks | Load thresholds, runtime arithmetic, input validation, appliance actions and local persistence |

Automated checks do not prove browser layout, screen-reader usability, native permission prompts, real TLS delivery or network-service availability.

## Manual project checks

1. In Cyber Hygiene, create a disposable local profile, open My Account → Password storage → Add account, create a vault, save a fictional login, reveal/edit/delete it and lock/unlock. Repeat Add account as a guest and verify the return after sign-in. Hiding the tab should lock the vault.
2. Complete a lesson quiz, save/export a practice report and verify progress under a second profile. Reloading requires a fresh sign-in; do not assume a persisted authenticated session.
3. Follow the [extension browser checklist](../cyber-hygiene-extension/TESTING.md).
4. Toggle the simulator kettle: the demo should change from 1090 W to 190 W. Export and reimport a synthetic profile.
5. Play Starbound Drift with keyboard and mouse; test launch, movement, docking and audio after interaction.

Record which browser, viewport sizes and checks actually ran in the pull request. A passing Node suite is not a claim of manual browser QA.
