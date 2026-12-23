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

The repository checker and JavaScript syntax check do not simulate a browser. Verify the actual page at desktop and narrow widths before publishing.

1. Load the homepage at a desktop width and at 360–390 px. Confirm the logo, hero diagram, project cards and footer fit without horizontal scrolling.
2. Open the mobile navigation with the keyboard and pointer. Confirm `aria-expanded` changes, links navigate, and Escape closes the menu.
3. Use the theme control. Confirm both themes remain readable after refresh and that the site still renders when local storage is unavailable.
4. Use each engineering-focus control. The heading and explanatory copy should update and the selected button should expose `aria-pressed="true"`.
5. Use every project filter. Only matching cards should remain visible, the result count should update, and keyboard focus should remain visible.
6. Navigate the whole page using Tab and Shift+Tab. Confirm the skip link, links and buttons have visible focus and no interactive element is unreachable.
7. Enable the operating system's reduced-motion preference. The page should not depend on animation to communicate meaning.
8. Confirm all external repository and demonstration links open the intended destinations.

## Project-specific coverage

| Check | Coverage |
| --- | --- |
| Repository checker | Local HTML/Markdown links, referenced CSS assets, external-script and inline-JavaScript syntax |
| Cyber Hygiene tests | Navigation, auth return destination, vault setup, credential CRUD, encryption persistence, rejected wrong passphrases and locking |
| Extension tests | Local hashing, mocked range API, TLS summaries and mocked Firefox permission/message behaviour |
| Power checks | Load thresholds, runtime arithmetic, input validation, appliance actions and local persistence |

These automated checks do not prove browser layout, native permission prompts, real TLS delivery or network-service availability.

## Manual project checks

1. In Cyber Hygiene, create a disposable local profile, open My Account → Password storage → Add account, create a vault, save a fictional login, reveal/edit/delete it and lock/unlock. Repeat Add account as a guest and verify the return after sign-in. Hiding the tab should lock the vault.
2. Complete a lesson quiz, save/export a practice report and verify progress under a second profile. Reloading requires a fresh sign-in; do not assume a persisted authenticated session.
3. Follow the [extension browser checklist](../cyber-hygiene-extension/TESTING.md).
4. Toggle the simulator kettle: the demo should change from 1090 W to 190 W. Export and reimport a synthetic profile.
5. Play Starbound Drift with keyboard and mouse; test launch, movement, docking and audio after interaction.

Record which browser, viewport sizes and checks actually ran in the pull request. A passing Node suite is not a claim of manual browser QA.
