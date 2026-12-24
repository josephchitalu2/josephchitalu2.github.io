# Chitalu Software Solutions — Studio Portfolio

The public portfolio for **Chitalu Software Solutions**, a founder-led engineering studio based in Lusaka, Zambia, founded by Joseph Chitalu.

**Portfolio:** https://josephchitalu2.github.io/

The studio works across practical software development, cybersecurity, infrastructure engineering, systems resilience and industrial systems research. The portfolio is designed to show the thinking behind the work as well as the work itself.

## What the portfolio presents

- **The studio:** positioning, principles and engineering capabilities.
- **Selected work:** demonstrations, tools, prototypes, research programmes and design baselines, each labelled by its actual maturity.
- **Engineering method:** a repeatable process from problem definition to verification and operation.
- **Standards and references:** frameworks that inform the work, without implying certification or blanket compliance.
- **Governance & standards:** public commitments for engineering quality, security, privacy, responsible AI and client engagement at [`/governance/`](https://josephchitalu2.github.io/governance/). Internal approval matrices, personnel records, client agreements and security procedures are not published.
- **The founder:** Joseph Chitalu's background, practical experience and direction.

## Project status language

The portfolio deliberately distinguishes between:
- **Working tool / demonstration:** a feature or tool that can currently be run or explored; this is not automatically a production service.
- **Hosted demonstration:** an online demonstration; its current availability should be checked before relying on it.
- **Prototype in review:** implementation is under review and has not been released on the default branch.
- **Research programme:** research scope and protocol work; not a claim that field research has been completed.
- **Design baseline:** architecture and requirements exist; implementation has not started.

A framework reference is not a certification. A test suite does not prove that every deployment environment is secure. Each project owns its specific limitations and evidence.

## Local preview

This is a static site with no package installation or build step.

```bash
git clone https://github.com/josephchitalu2/josephchitalu2.github.io.git
cd josephchitalu2.github.io
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/.

## Verification

Run from the repository root:

```bash
python3 scripts/check_repo.py
python3 scripts/check_portfolio.py
node --check assets/js/site.js
node --test cyber-hygiene/tests/*.test.cjs
node --test cyber-hygiene-extension/tests/*.test.cjs
(cd zesco-load-track && node check.cjs)
```

The repository checkers validate local references, portfolio interaction contracts and JavaScript syntax. The project test suites cover selected logic and behaviours. They do not replace browser testing, screen-reader review, real device testing or a security assessment.

## Portfolio interface

The homepage includes:
- responsive navigation with keyboard and Escape-key handling;
- a light/dark theme switch with a safe storage fallback;
- an interactive engineering-focus panel;
- project filters with announced result counts;
- a reduced-motion mode and visible keyboard focus;
- a typed, browser-side Linux terminal with a bounded virtual filesystem, history and reset (no real shell execution);
- a touch-, pointer- and keyboard-reactive engineering process map;
- four genuine screenshot previews from Papino, CHAP, ZescoLoad-Track and Chitalu Industrial Research. CLI and lab projects stay illustration-led rather than being shown with invented graphical interfaces.

The project pages and demos remain in their respective directories. Preserve their existing URLs and relative assets when changing the root page.

## Brand and design

The site uses the Chitalu Software Solutions electric-blue and ink-navy identity. The supplied logo asset at `assets/chitalu-software-solutions.png` is reused without alteration. The portfolio does not load remote fonts, scripts or image libraries.

## Repository map

| Path | Purpose |
| --- | --- |
| `index.html` | Studio portfolio and founder story |
| `assets/css/site.css` | Responsive design system and themes |
| `assets/js/site.js` | Accessible interactions and project filters |
| `assets/chitalu-software-solutions.png` | Original studio logo |
| `cyber-hygiene/` | Cyber-awareness platform |
| `cyber-hygiene-extension/` | Firefox development companion |
| `zesco-load-track/` | Household load simulator |
| `games/starbound-drift/` | Independent browser game |
| `docs/` | Project, maintenance and verification guides |
| `downloads/` | Public distribution copies |

## Project boundaries

Each project documents its own scope. Browser-local encrypted data is not a hosted password-management service. The analysis lab uses benign fixtures and does not execute malware. The power simulator is educational modelling, not electrical design advice. Research programme pages distinguish plans and protocols from completed empirical findings.

The repository contains third-party tools and assets with their own terms. No repository-wide software licence grant is made unless a specific project says otherwise.

## Contributing and security

Use focused branches and pull requests. Describe changed behaviour, checks performed, known limitations and screenshots at desktop and mobile widths. For sensitive security reports, follow [SECURITY.md](SECURITY.md); do not publish secrets, private data or confidential assessment evidence.
