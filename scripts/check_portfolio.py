#!/usr/bin/env python3
"""Validate the studio portfolio's interactive markup and local references."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
HTML_PATH = ROOT / "index.html"
JS_PATH = ROOT / "assets/js/site.js"
CSS_PATH = ROOT / "assets/css/site.css"
html = HTML_PATH.read_text(encoding="utf-8")
css = CSS_PATH.read_text(encoding="utf-8")
js = JS_PATH.read_text(encoding="utf-8")

class PortfolioParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.fragments = []
        self.local_assets = []
        self.images_without_alt = []
        self.project_cards = []
        self.filter_values = []
        self.count_values = []
        self.project_buttons = []
        self.terminal_buttons = []
        self.method_steps = []
        self.lens_buttons = []
        self._card_stack = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.append(attrs["id"])
        if tag == "a" and attrs.get("href", "").startswith("#"):
            self.fragments.append(attrs["href"][1:])
        for attr in ("src", "href"):
            value = attrs.get(attr, "")
            if value and not value.startswith(("#", "https://", "http://", "mailto:", "tel:", "data:")):
                self.local_assets.append(value.split("?", 1)[0])
        if tag == "img" and "alt" not in attrs:
            self.images_without_alt.append(attrs)
        if tag == "article" and "project-card" in attrs.get("class", "").split():
            self.project_cards.append({
                "category": attrs.get("data-category"),
                "key": attrs.get("data-project-card"),
                "has_detail": False,
            })
            self._card_stack.append(len(self.project_cards) - 1)
        if tag == "button":
            if "data-filter" in attrs:
                self.filter_values.append(attrs["data-filter"])
            if "data-project" in attrs:
                self.project_buttons.append(attrs["data-project"])
                if self._card_stack:
                    self.project_cards[self._card_stack[-1]]["has_detail"] = True
            if "data-terminal-command" in attrs:
                self.terminal_buttons.append(attrs["data-terminal-command"])
            if "data-lens" in attrs:
                self.lens_buttons.append(attrs["data-lens"])
        if "data-method-step" in attrs:
            self.method_steps.append(attrs["data-method-step"])

    def handle_endtag(self, tag):
        if tag == "article" and self._card_stack:
            self._card_stack.pop()

parser = PortfolioParser()
parser.feed(html)

def require(condition, message):
    if not condition:
        raise SystemExit("FAIL: " + message)

require(parser.ids, "no element IDs were found")
require(len(parser.ids) == len(set(parser.ids)), "duplicate element IDs found")
require(not parser.images_without_alt, f"images missing alt attributes: {parser.images_without_alt}")
missing_fragments = sorted(set(parser.fragments) - set(parser.ids))
require(not missing_fragments, f"broken in-page anchors: {missing_fragments}")

missing_assets = []
for item in parser.local_assets:
    target = (ROOT / item.lstrip("/")).resolve()
    if not target.exists():
        missing_assets.append(item)
require(not missing_assets, f"missing local assets: {missing_assets}")

cards = parser.project_cards
require(len(cards) == 11, f"expected 11 project cards, found {len(cards)}")
require(all(card["key"] for card in cards), "a project card has no stable project key")
require(all(card["has_detail"] for card in cards), "a project card has no working detail trigger")
card_keys = [card["key"] for card in cards]
require(len(card_keys) == len(set(card_keys)), "duplicate project card keys")
require(set(card_keys) == set(parser.project_buttons), "project detail buttons do not match the project cards")

expected_categories = {"security", "infrastructure", "software", "research"}
actual_categories = {card["category"] for card in cards}
require(actual_categories == expected_categories, f"unexpected project categories: {actual_categories}")
require(set(parser.filter_values) == expected_categories | {"all"}, "filter controls do not cover every category")

for category, count in Counter(card["category"] for card in cards).items():
    marker = f'data-count-for="{category}">{count}</span>'
    require(marker in html, f"static project count for {category} should be {count}")
require('data-count-for="all">11</span>' in html, "All work count must match all project cards")

expected_terminal_shortcuts = {"help", "ls ~/projects", "cat /etc/os-release", "free -h"}
require(set(parser.terminal_buttons) == expected_terminal_shortcuts, "Linux terminal shortcuts are incomplete")
require(set(parser.method_steps) == {"0", "1", "2", "3", "4"}, "interactive method map must contain five stages")
terminal_js = (ROOT / "assets/js/interactive-terminal.js").read_text(encoding="utf-8")
method_js = (ROOT / "assets/js/tactile-method.js").read_text(encoding="utf-8")
require(all(token in terminal_js for token in ("commandHistory", "resolvePath", "terminal-reset", "Shell operators, pipes and command substitution are disabled")), "interactive safe terminal controller is incomplete")
require("result.textContent = output" in terminal_js, "terminal output must use text-only rendering")
require(all(token in method_js for token in ("pointerenter", "pointerdown", "ArrowRight", 'event.key === "Enter"', 'event.key === " "')), "tactile process-map interactions are incomplete")
require(set(parser.lens_buttons) == {"security", "infrastructure", "software", "research"}, "studio focus controls are incomplete")

for element_id in (
    "project-dialog", "project-dialog-title", "project-dialog-summary",
    "project-dialog-state", "project-dialog-focus", "project-dialog-evidence",
    "project-dialog-boundaries", "project-dialog-primary", "project-dialog-secondary",
    "linux-terminal-form", "terminal-input", "terminal-history", "terminal-cwd", "terminal-reset",
    "method-diagram", "method-active-number", "method-active-position", "method-active-verb",
    "method-active-title", "method-active-copy", "method-progress-fill",
):
    require(f'id="{element_id}"' in html, f"missing required interactive element: {element_id}")

for key in card_keys:
    require(re.search(rf'(?m)^\s*(?:"{re.escape(key)}"|{re.escape(key)})\s*:\s*\{{', js), f"project brief missing from interaction controller: {key}")

require("founder-monogram" not in html, "old founder monogram is still present")
require("linux-console" in html, "Linux founder panel is missing")
require("linux-terminal-form" in html and "INTERACTIVE DEMO" in html, "typed Linux terminal is missing")
require("method-diagram" in html and "Touch, hover" in html, "tactile engineering process map is missing")
require("showModal()" in js and 'addEventListener("close"' in js, "project brief dialog is missing open/close handling")

# Theme-shift and motion contracts: these interactions must remain present in future edits.
palettes = {"cobalt", "aurora", "violet", "ember"}
require('data-palette="cobalt"' in html, "default palette is missing")
require("class=" + chr(34) + "palette-toggle" in html, "palette shift control is missing")
require(all(f'key: "{key}"' in js for key in palettes), "palette controller is missing a palette")
require('localStorage.setItem("cs-palette"' in js, "palette preference is not persisted")
require(all(f'html[data-palette="{key}"]' in css for key in palettes), "a palette stylesheet is missing")
require("@property --blue" in css, "accent colour is not registered for smooth interpolation")
require(html.count("data-reveal") >= 20, "not enough elements are marked for scroll reveal")
require("IntersectionObserver" in js and '"motion-ready"' in js, "scroll reveal observer is missing")
require("prefers-reduced-motion: reduce" in css and "prefers-reduced-motion" in js, "reduced-motion support is missing")
require("is-revealed" in css and "is-revealed" in js, "scroll reveal state styles are missing")
for animation in ("hero-glow-drift", "orbit-drift", "route-flow", "node-breathe", "core-pulse", "project-enter", "studio-orb-breathe"):
    require(f"@keyframes {animation}" in css, f"expected motion sequence is missing: {animation}")

# Navigation and portfolio showcase interactions.
require('id="scroll-progress-bar"' in html and ".scroll-progress" in css, "reading progress indicator is missing")
require("updateReadingProgress" in js and 'addEventListener("scroll"' in js, "reading progress controller is missing")
require('aria-current", "location"' in js and "is-current" in css, "active section navigation is missing")
require("is-pointer-active" in js and "is-tilting" in js and ".project-card.is-tilting" in css, "pointer-aware project interaction is missing")
require('data-reveal="card"' in html, "project cards are not marked for scroll reveal")
require(".hero {\n  isolation: isolate;" in css and ".system-visual::before" in css, "cinematic systems hero is missing")

syntax = subprocess.run(["node", "--check", str(JS_PATH)], capture_output=True, text=True)
require(syntax.returncode == 0, syntax.stderr.strip() or "portfolio JavaScript syntax check failed")

reference_css = (ROOT / "assets/css/tactile-upgrade.css").read_text(encoding="utf-8")
project_images = re.findall(r'<img class="project-preview-image" src="([^"]+)" alt="([^"]+)"', html)
expected_project_images = {"assets/project-previews/papino.jpg", "assets/project-previews/chap.jpg", "assets/project-previews/zesco-load-track.jpg", "assets/project-previews/industrial-research.jpg"}
require({src for src, _ in project_images} == expected_project_images, "exactly four selected project screenshot previews must be present")
require(all(alt.strip() for _, alt in project_images), "project screenshots need alternative text")
require(all((ROOT / src).is_file() and (ROOT / src).stat().st_size > 2500 for src, _ in project_images), "a project screenshot is missing or unexpectedly small")
require(".method-step:hover" in reference_css and ".method-step.is-active" in reference_css, "tactile method-stage styling is missing")
require(".linux-terminal-form:focus-within" in reference_css and ".terminal-command-entry" in reference_css, "interactive terminal styling is missing")
require("filter:blur(4px)" in reference_css and "prefers-reduced-motion:reduce" in reference_css, "pop-up motion or reduced-motion fallback is missing")

# Public governance page: verify local assets, transparent claims and publication boundary.
governance_path = ROOT / "governance/index.html"
governance_css_path = ROOT / "governance/governance.css"
require(governance_path.is_file(), "public governance page is missing")
require(governance_css_path.is_file(), "public governance stylesheet is missing")
governance_html = governance_path.read_text(encoding="utf-8")
governance_css = governance_css_path.read_text(encoding="utf-8")
governance_ids = re.findall(r'\bid="([^"]+)"', governance_html)
require(len(governance_ids) == len(set(governance_ids)), "governance page contains duplicate IDs")
governance_anchors = re.findall(r'href="#([^"]+)"', governance_html)
require(all(anchor in governance_ids for anchor in governance_anchors), "governance page contains a broken in-page link")
require('rel="canonical"' in governance_html and '/governance/' in governance_html, "governance canonical URL is missing")
require('../assets/css/site.css' in governance_html and 'governance.css' in governance_html, "governance page must use local studio styles")
require('href="governance/"' in html, "studio homepage must link to public governance")
require('Evidence over claims' in governance_html and 'not a certification' in governance_html.lower(), "public governance accuracy language is missing")
require('written authorisation' in governance_html.lower(), "public security authorisation commitment is missing")
require('financial controls' in governance_html.lower() and 'maintained separately' in governance_html.lower(), "internal policy boundary is missing")
require(not re.search(r'<script\b|<form\b|https?://(?!josephchitalu2\.github\.io)', governance_html, re.I), "governance page must not add scripts, forms or remote dependencies")
require('.governance-hero' in governance_css and '@media(prefers-reduced-motion:reduce)' in governance_css, "governance responsive/reduced-motion styles are missing")

print("PASS: anchors, assets, selected project previews, typed Linux terminal, tactile method map, governance page, project briefs, palettes, motion and JavaScript syntax")
