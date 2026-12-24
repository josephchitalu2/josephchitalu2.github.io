# Portfolio maintenance

## Structure

The root `index.html` is the Chitalu Software Solutions studio portfolio and founder profile. The site is static and buildless.

| Content | Source |
| --- | --- |
| Studio positioning, capabilities, selected work and founder story | `index.html` |
| Responsive layout, colour tokens and light/dark themes | `assets/css/site.css` |
| Navigation, theme switch, focus selector and project filtering | `assets/js/site.js` |
| Original studio logo | `assets/chitalu-software-solutions.png` |
| Cyber Hygiene | `cyber-hygiene/` |
| Firefox companion | `cyber-hygiene-extension/` |
| Power simulator | `zesco-load-track/` |
| Starbound Drift | `games/starbound-drift/` |

## Local preview and checks

Serve the repository root using the command in [README](../README.md), then follow [TESTING](TESTING.md).

The portfolio has no server-side contact form. Contact links open an email draft; the visitor must review and send it. Do not describe this as server-delivered messaging.

## Project catalogue: source of truth

Keep descriptions and maturity labels aligned with each project's default branch and latest reviewed release.

- **Working tool / demonstration** means a described capability can be exercised. It does not imply production deployment, independent security review or operational support.
- **Hosted demonstration** means a hosted link exists. Check it before describing it as available.
- **Prototype in review** means the implementation is not yet released on the default branch.
- **Research programme** means scope, protocol or planned studies; it does not claim completed fieldwork.
- **Design baseline** means requirements and architecture exist without a working application.

Link each project to its actual source, guide, demo or review. Do not use generic profile links for missing repositories. Remove or revise entries when the source status changes.

## Preview and release workflow

1. Create a focused branch and make the page or content change.
2. Run the repository checks and project-specific tests.
3. Open a pull request with desktop and mobile screenshots, changed behaviour, evidence and known limitations.
4. Review the diff and confirm that the project statuses and external links are current.
5. Merge after review, watch the GitHub Pages build and deployment, then inspect the live homepage and any changed project paths.

GitHub Pages publishes the configured source branch. Do not change Pages settings or deploy a preview over the public site as part of ordinary feature work.

A browser can retain old assets. Use a hard refresh for verification. Never clear site data as a routine update step: it may contain project-local records and vault data.

## Brand rules

- Reuse `assets/chitalu-software-solutions.png` exactly as supplied.
- Keep the electric-blue and ink-navy palette consistent.
- Do not recolour, rotate, stretch or redraw the original logo.
- Keep client brands independent. Chitalu branding should not replace a client's identity.
- Avoid remote fonts, scripts and image dependencies unless there is a documented reason.
- Support keyboard navigation, visible focus, reduced motion and narrow screens.

## Claims and standards

The portfolio can identify frameworks used as references, but must not imply certification, formal accreditation or comprehensive compliance without independently verified evidence. A passing automated test suite is not a substitute for manual browser, accessibility, performance or security testing.

Keep the founder biography current and factual. Do not publish confidential client evidence, private assessment details, secrets or personal contact information beyond the approved public channels.

## Distribution copies

The inventory download workflow synchronizes `downloads/ims.py` from the canonical inventory repository after its checks pass. Review the workflow result and public file after deployment.

Regenerate `downloads/cyber-hygiene-extension.zip` when changing distributed extension files and compare its contents with the source before publishing.

## Related Chitalu repositories

The studio's wider engineering work is maintained in separate repositories, including [Chitalu Cyber Lab](https://github.com/josephchitalu2/chitalu-cyber-lab), [Security Operations](https://github.com/josephchitalu2/chitalu-security-operations), [Analysis Lab](https://github.com/josephchitalu2/chitalu-analysis-lab), [Enterprise Network Lab](https://github.com/josephchitalu2/chitalu-enterprise-network-lab), [Systems Resilience Lab](https://github.com/josephchitalu2/chitalu-systems-resilience-lab), [Business Automation](https://github.com/josephchitalu2/chitalu-business-automation) and [Industrial Research](https://github.com/josephchitalu2/chitalu-industrial-research).

Separate repositories support distinct ownership and release histories. They do not automatically change this GitHub Pages site's storage origin or migrate application data.
